// Membaca teks Jepang dari foto label. Dipakai ocr.js di HP, dan bisa dijalankan di node untuk mengukur ketepatan.
// Diukur pada 120 foto label asli. Ambang piksel .4 (bawaan .2): baris di label Jepang rapat, dengan ambang bawaan beberapa
// baris menyatu lalu hilang. Sisi 960 sama tepatnya dengan 1600 (92% kata penting terbaca), memorinya jauh lebih kecil.
const SETELAN = { detection: { limitType: 'max', maxSideLength: 960, textPixelThreshold: .4, boxScoreThreshold: .45 } };

function putar({ width: w, height: h, data }, derajat) {
  const asal = new Uint32Array(data.buffer, data.byteOffset, w * h), hasil = new Uint32Array(w * h);
  const [W, H] = derajat === 180 ? [w, h] : [h, w];
  for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++)
    hasil[i] = asal[derajat === 90 ? (h - 1 - x) * w + y : derajat === 270 ? x * w + (w - 1 - y) : w * h - 1 - i];
  return { width: W, height: H, data: new Uint8Array(hasil.buffer) };
}

const jumlah = (r, f) => r.reduce((n, x) => n + f(x) * x.text.length, 0);
const yakin = r => jumlah(r, x => x.confidence) / (jumlah(r, () => 1) || 1);
const terbaca = r => jumlah(r, x => x.confidence > .5 ? x.confidence : 0);

// Judul 原材料名 sering dicetak di tengah tinggi daftarnya, jadi baris bahan yang lebih tinggi terbaca sebelum judul dan
// disangka di luar daftar. Naik baris demi baris di kolom kanan judul, lalu pindahkan semuanya ke belakang judul.
function urutkan(r) {
  const judul = r.find(x => /^.{0,2}原材料名?.{0,2}$/.test(x.text.replace(/\s/g, '')));
  if (!judul) return r;
  const j = judul.box, tengah = b => b.y + b.height / 2;
  const sebaris = (a, b) => Math.abs(tengah(a) - tengah(b)) < Math.min(a.height, b.height) / 2;
  const kolom = r.filter(x => x.box.x > j.x + j.width * .7), pindah = new Set();
  let kini = kolom.filter(x => tengah(x.box) > j.y && tengah(x.box) < j.y + j.height).sort((p, q) => p.box.x - q.box.x)[0];
  for (const x0 = kini?.box.x; kini;) {
    const b = kini.box, h = b.height, baris = [];   // satu baris bisa terbaca sebagai beberapa potong
    for (let k = kini; k; k = kolom.find(({ box: a }) => sebaris(a, k.box) && a.x > k.box.x && a.x < k.box.x + k.box.width + h * 1.5)) baris.push(k);
    const judulLain = r.some(({ box: l }) => l !== j && sebaris(l, b) && l.x + l.width > j.x && l.x + l.width < b.x + h);
    if (judulLain || baris.some(x => /名称|品名|内容|期限/.test(x.text))) break;
    baris.forEach(x => pindah.add(x));
    kini = kolom.filter(({ box: a }) => tengah(a) < tengah(b) && !sebaris(a, b) && a.y + a.height > b.y - h * .7 && Math.abs(a.x - x0) < h * 1.5)
      .sort((p, q) => tengah(q.box) - tengah(p.box))[0];
  }
  const i = r.indexOf(judul), sebelum = r.slice(0, i);
  return [...sebelum.filter(x => !pindah.has(x)), judul, ...sebelum.filter(x => pindah.has(x)), ...r.slice(i + 1)];
}

/** img: { width, height, data RGBA }. Foto miring atau terbalik diputar sendiri. */
export async function baca(ocr, img, kabar = () => {}) {
  const jalan = g => ocr.recognize(g, { ...SETELAN, onProgress: e => e.type === 'rec' && kabar(e.progress.current / e.progress.total) });
  let r = await jalan(img);
  const rebah = r.filter(x => x.box.height > x.box.width * 1.5).length > r.length / 2;
  for (const d of rebah ? [90, 270] : r.length && yakin(r) < .6 ? [180] : []) {
    const lain = await jalan(putar(img, d));
    if (terbaca(lain) > terbaca(r)) r = lain;
  }
  r = urutkan(r);
  return { teks: ocr.processRecognition(r).text, yakin: yakin(r), baris: r };
}
