// Uji kamus bahan. Jalankan: node halal/test.mjs
import assert from 'node:assert/strict';
import { periksa } from './bahan.js';

const UJI = {
  haram: [
    '原材料名：小麦粉、豚肉、塩 本品は卵を含む製品と共通の設備で製造しています。',
    '（一部に小麦・豚肉・大豆を含む）●本品は卵を含む製品と同じ工場で製造しています。',   // catatan pabrik tidak boleh meringankan babi yang nyata
    '砂糖、ラード、食塩', 'しょうゆ、みりん、砂糖', '洋酒、砂糖、卵', '食塩、発醉酵周味料', 'ハム、卵', 'アルコール分5%',
    '背脂、食塩', '米、味淋、食塩', '小麦粉、ウヰスキー、砂糖', '砂糖、ウオツカ', 'ヘム鉄、砂糖', 'イノシシ、食塩', 'スペアリブ、食塩', '砂糖、マッコリ',
  ],
  daging: ['鶏肉、塩', '砂糖、ゼラチン、香料', 'チキンエキス、食塩', '動物性油脂、砂糖', 'ささみ、食塩', 'トリガラ、食塩', '白湯スープ、食塩', 'ドミグラスソース、砂糖'],
  ragu: [
    '小麦粉、乳化剤', '小麦粉、乳化劑、食塩', '植物油、乳化、酢酸a', '砂糖、ゼラチ、水', '小麦粉、マガリン、卵', 'ショートニング、砂糖',
    '砂糖、小麦粉 本製品工場では豚肉、ゼラチンを含む製品を製造しています。',
    'マシュマロ、砂糖', 'XO醤、食塩', '小麦粉、カツ、食塩', 'つくね、食塩', 'ヒアルロン酸、砂糖', '軟骨、食塩',
    // Bir, sake, shochu, dan wine: daftar bahannya tidak memuat kata alkohol sama sekali
    '麦芽（外国製造又は国内製造（5%未満））、ホップ、米、コーン、スターチ', '米（国産）、米こうじ（国産米）', 'さつま芋（鹿児島県産）米麹（鹿児島県産米）', 'ぶどう（チリ産）／酸化防止剤（亜硫酸塩）',
  ],
  aman: [
    'じゃがいも、植物油、食塩', '砂糖、乳化剤（大豆由来）、植物性ショートニング', '牛乳、鶏卵、魚肉、食塩', 'ビート、砂糖、みかん、ラー油',
    '食塩、発酵風味料、砂糖', 'セルロース、スクロース、シフォンケーキ粉、砂糖',
    'カツオ、食塩', 'まぐろの角煮、食塩', 'サメ軟骨、砂糖', '非ヘム鉄、砂糖、乳糖', '砂糖、食塩 1日3粒を水または白湯でお召し上がりください', '小麦粉、砂糖 パティシエ監修',
    '小麦粉、砂糖、パン酵母、食塩、ホップ', '大豆、米、食塩', '米こうじ、食塩', '玄米、麦芽、食塩',
    '原材料名：じゃがいも、食塩 内容量60g 製造者 カルビー株式会社 お酒のおつまみに', '原材料名：砂糖、食塩 製造者 伊藤ハム株式会社',
  ],
  tidak: ['', 'pork, gelatin'],
};
for (const [hasil, daftar] of Object.entries(UJI)) for (const teks of daftar) {
  const h = periksa(teks);
  assert.equal(h.hasil, hasil, `"${teks}": ${JSON.stringify(h.temuan)}`);
  assert.deepEqual(periksa(teks), h, `panggilan kedua berbeda: "${teks}"`);   // regex 'g' pernah menyisakan posisi sehingga 豚 terlewat
  for (const t of h.temuan) assert.equal(h.teks.slice(t.a, t.b), t.kata);
}
assert.equal(periksa('砂糖、食塩', true).hasil, 'tidak', 'foto tanpa 原材料 tidak boleh hijau');
assert.equal(periksa('原材料名：砂糖、食塩', true).hasil, 'aman');
console.log('Semua uji lolos.');
