// Web Worker pembaca foto. Semua berjalan di HP, foto tidak dikirim ke mana pun.
import * as ort from './mesin/ort.mjs';
import { PaddleOcrService } from './mesin/paddleocr.mjs';
import { baca } from './baca.js';

// Mesin ONNX meminta jatah memori 4 GB sekaligus dan iPhone menolaknya. Turunkan batasnya sampai diterima.
const Memori = WebAssembly.Memory;
WebAssembly.Memory = function (o) {
  for (let maximum = o.maximum; ; maximum /= 2)
    try { return new Memori({ ...o, maximum }); } catch (e) { if (!(maximum > 8192)) throw e; }
};
WebAssembly.Memory.prototype = Memori.prototype;

const BERKAS = ['ort.wasm.gz', 'det.onnx', 'rec.onnx', 'kamus.json'];
async function unduh() {
  const jawab = await Promise.all(BERKAS.map(f => fetch('./mesin/' + f)));
  const gagal = jawab.find(r => !r.ok);
  if (gagal) throw new Error(`${gagal.url}: ${gagal.status}`);
  const total = jawab.reduce((n, r) => n + +r.headers.get('content-length'), 0);
  let masuk = 0;
  return Promise.all(jawab.map(async r => {
    const potong = [];
    for (const alur = r.body.getReader(); ;) {
      const { done, value } = await alur.read();
      if (done) return new Blob(potong);
      potong.push(value); masuk += value.length;
      postMessage({ tahap: 'unduh', nilai: total ? Math.min(1, masuk / total) : 0 });
    }
  }));
}

let mesin;
async function siapkan() {
  const [wasm, det, rec, kamus] = await unduh();
  const terkompres = new Uint8Array(await wasm.slice(0, 2).arrayBuffer())[0] === 0x1f;   // sebagian server sudah membuka gzip-nya sendiri
  ort.env.wasm.wasmBinary = await (terkompres ? new Response(wasm.stream().pipeThrough(new DecompressionStream('gzip'))) : wasm).arrayBuffer();
  ort.env.wasm.numThreads = 1;   // GitHub Pages tidak memberi header yang dibutuhkan multi-thread
  return PaddleOcrService.createInstance({
    ort, modelPreset: 'PP-OCRv6_small',
    detection: { modelBuffer: await det.arrayBuffer() },
    recognition: { modelBuffer: await rec.arrayBuffer(), charactersDictionary: JSON.parse(await kamus.text()) },
  });
}

onmessage = async ({ data: foto }) => {   // null = siapkan saja
  try {
    mesin ||= siapkan().catch(e => { mesin = null; throw e; });
    const ocr = await mesin;
    if (!foto) return postMessage({ tahap: 'siap' });
    postMessage({ tahap: 'baca', nilai: 0 });
    postMessage({ tahap: 'selesai', ...await baca(ocr, foto, nilai => postMessage({ tahap: 'baca', nilai })) });
  } catch (e) { postMessage({ tahap: 'galat', pesan: String(e?.message || e) }); }
};
