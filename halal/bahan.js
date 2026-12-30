// Kamus bahan label makanan Jepang dan pemeriksanya. Dipakai index.html dan test.mjs.
// Tingkat: haram = babi, khamr, darah. daging = daging dan turunannya tanpa keterangan halal. ragu = asalnya tidak jelas.
// catatan = info saja, tidak mengubah hasil. '' = penangkal salah deteksi.
// Rujukan status: Groovy Japan "Ingredient List for Muslims in Japan", Kyushu University "About Halal Food",
// LPPOM MUI (titik kritis), Fatwa MUI 10/2018 (alkohol) dan 33/2011 (karmin).

const NABATI = '(?:植物|大豆|だいず|パーム|菜種|なたね|ひまわり|とうもろこし|コーン|ココナッツ|やし|ヤシ|綿実|米|小麦|乳|卵黄|卵|魚介|魚|さけ)';
const LAUT = '(?:かに|カニ|蟹|えび|エビ|海老|いか|イカ|たこ|タコ|まぐろ|マグロ|鮪|かつお|カツオ|鰹|さけ|サケ|鮭|たら|タラ|鱈|さば|サバ|鯖|いわし|さめ|サメ|鮫|ほたて|ホタテ|帆立|あさり|貝|くじら|クジラ|鯨|魚)';
const BAGIAN = '(?:肉|脂肪?|油|骨|皮|もも|むね|ばら|バラ|ロース|ヒレ|すじ|たん|レバー|ホルモン|もつ|モツ|ひき|挽き?|ミンチ|ガラ|がら|スープ|エキス|オイル|パウダー|ブイヨン|コンソメ|調味料|コラーゲン|ゼラチン|由来)*';
const LEMAK = '(?:(?:食用|加工|粉末|精製|混合|調整|乳化|調合)*油脂(?:加工(?:食)?品)?)';
const PROTEIN = '(?:(?:たん(?:ぱく|パク|白)|タンパク|タンバク|蛋白)(?:質)?)';
const DARI_HEWAN = 'Di Jepang umumnya tidak disembelih secara Islam. Hindari kecuali ada logo halal.';

// Urutan penting: aturan di atas menang atas aturan di bawahnya.
const DAFTAR = [
  // Harus sebelum penangkal, karena memuat kata yang ditangkal
  ['daging', '動植物(?:性)?油脂', 'campuran lemak hewan dan nabati', DARI_HEWAN],
  ['haram', '(?:アルコール分?|ALC\\.?|Alc\\.?)[:約]?(?:0\\.[5-9]\\d*|[1-9]\\d*(?:\\.\\d+)?)(?:%|度)|純アルコール量?', 'kadar alkohol', 'Minuman beralkohol 0,5% ke atas tergolong khamr (Fatwa MUI 10/2018).'],

  // Penangkal salah deteksi
  ['', '河豚|海豚|水?牛乳|乳牛|牛蒡|牛[久込窓島津]|鶏卵|鶏頭|鴨[川居]|ビーフン|グラハム|酒造|酒[井田匂]|酒々井|お?酒(?:に(?:よく)?合う|の(?:おとも|お供|おつまみ|つまみ|肴|あて))|肉料理|非ヘム鉄'],
  ['', '(?:伊藤|日本|信州|プリマ|丸大|鎌倉)ハム|(?:ハム|ビール|麦酒|ワイン|ミート)(?=(?:米久)?(?:プラント)?(?:株式会社|有限会社|\\((?:株|有)\\)))|(?:アサヒ|サッポロ|キリン|サントリー|オリオン)ビール|カルビー'],
  ['', `大豆(?:の)?(?:ミート|肉)|ソイミート|植物(?:性)?(?:ミート|肉)|代替肉|魚肉(?:ソーセージ|ハンバーグ|ハム|団子)?|フィッシュソーセージ|${LAUT}[の鼻]?(?:肉|軟骨|角煮|カツ|ナゲット|ジャーキー|つくね)|(?:果|梅|葉)肉|肉(?:桂|厚)`],
  ['', '(?:食用)?植物(?:性)?油脂?(?:加工食?品)?|(?:^|[、,・(/:])糖アルコール|油脂分|(?:成長|女性|男性|環境)ホルモン|ホルモンバランス'],
  ['catatan', '(?:とんかつ|トンカツ|豚カツ|ハンバーグ|ステーキ)ソース|焼き?肉の?(?:たれ|タレ)', 'nama saus untuk daging', 'Sausnya belum tentu mengandung daging. Lihat bahan di dalam sausnya.'],
  ['catatan', `(?:乳化剤|レシチン|ショートニング|マーガリン|ファットスプレッド|グリセリン|コラーゲン(?:ペプチド)?|ゼラチン|${PROTEIN}加水分解物|${LEMAK})\\((?:レシチン:?)?${NABATI}(?:(?:[・、,]|と|や)${NABATI})*(?:(?:由来|性|油|レシチン)\\)?|\\))`, 'dari tumbuhan, susu, telur, atau ikan', 'Label menuliskan sumbernya, dan sumber itu bukan daging.'],
  ['catatan', `(?:植物|大豆|ひまわり|卵黄)(?:性|由来の?)?(?:レシチン|乳化剤|ショートニング|マーガリン|グリセリン|${PROTEIN}加水分解物)|(?:魚|海洋性|マリン|フィッシュ)(?:由来の?)?(?:コラーゲン(?:ペプチド)?|ゼラチン)`, 'dari tumbuhan, telur, atau ikan', 'Label menuliskan sumbernya, dan sumber itu bukan daging.'],
  ['catatan', '(?:ワイン|シェリー)ビネガー|ワイン酢|ぶどう酢|バルサミコ酢?', 'cuka dari anggur', 'Cuka yang berasal dari khamr halal menurut Fatwa MUI 10/2018.'],
  ['catatan', 'ノンアルコール|アルコールフリー|アルコール分?[:約]?0(?:\\.0\\d*)?%', 'tertulis tanpa alkohol', 'Klaim dari produsen, bukan sertifikasi halal.'],

  ['ragu', '(?:ビーフ|チキン|ミート|牛肉?|鶏肉?|肉)風味', 'rasa daging', 'Bisa memakai ekstrak daging, bisa hanya perisa.'],

  // Babi
  ['haram', '豚脂肪?|ラード|背[脂油]', 'lemak babi', 'Babi dan turunannya haram.'],
  ['haram', '豚骨|とんこつ|トンコツ', 'tulang babi', 'Kaldu tulang babi, umum di ramen.'],
  ['haram', `(?:豚|ぶた肉|ブタ肉|ポーク|とん汁|トン汁|とんかつ|トンカツ|イベリコ)${BAGIAN}`, 'babi', 'Babi dan turunannya haram.'],
  ['haram', 'チャーシュー|焼豚|叉焼|ラフテー|ソーキ|スペアリブ|サムギョプサル', 'masakan babi', 'Umumnya dibuat dari babi.'],
  ['haram', `(?:生ハム|ロースハム|ハム|ベーコン|パンチェッタ|プロシュート|サラミ|ペパロニ|チョリソー?|スパム|モルタデッラ|グアンチャーレ)${BAGIAN}`, 'olahan daging babi', 'Di Jepang umumnya dibuat dari babi.'],
  ['haram', 'ソーセージ|ウ[イィ]ンナー?|フランクフルト', 'sosis', 'Di Jepang umumnya dibuat dari babi.'],
  ['haram', '猪肉|いのしし|イノシシ', 'babi hutan', 'Babi dan turunannya haram.'],

  // Alkohol yang masih mungkin boleh: harus sebelum khamr
  ['ragu', 'みりん(?:風|タイプ)(?:の)?(?:調味料)?', 'bumbu mirip mirin', 'Kadar alkoholnya rendah atau nol, tergantung merek.'],
  ['ragu', '甘酒', 'amazake, minuman beras manis', 'Yang dari koji tanpa alkohol, yang dari ampas sake bisa beralkohol.'],
  ['ragu', '酒種', 'biang roti dari koji atau sake', 'Bisa mengandung alkohol dari fermentasi.'],
  ['ragu', 'ビール酵母', 'ragi bir', 'Bisa berupa sisa pembuatan bir.'],
  ['ragu', '酒石酸(?:水素カリウム|K)?', 'asam tartarat', 'Bisa berasal dari endapan pembuatan wine.'],
  ['ragu', '(?:エチル)?アルコール|酒精|エタノール', 'alkohol (etanol), biasanya pengawet', 'MUI membolehkan bila bukan dari industri khamr (Fatwa 10/2018). Asalnya jarang ditulis di label.'],

  // Khamr
  ['haram', '(?:本)?みりん(?:干し?)?|味[醂淋]|味りん|ミリン', 'mirin, arak beras manis', 'Mirin tergolong khamr menurut MUI.'],
  ['haram', '酒粕|酒かす|粕漬け?|奈良漬け?', 'ampas sake', 'Sisa pembuatan sake, masih mengandung alkohol.'],
  ['haram', '(?:加塩)?(?:発酵|醗酵|はっ酵|醸造)調味[料液]|発[^風、]?酵[^風、]味[料液]', 'bumbu fermentasi beralkohol', 'Sejenis sake atau mirin masak yang diberi garam.'],
  ['haram', '洋酒', 'minuman keras Barat (rum, brendi, dan sejenisnya)', 'Sering dipakai di kue dan cokelat. Makanan yang ditambah khamr haram.'],
  ['haram', '(?:赤|白|スパークリング)?ワイン|ブランデ[ーィ]|ウ[イィヰ]スキー|リキュール|シャンパン|シャンペン|シャンパーニュ|ウ[ォオ][ッツ]カ|テキーラ|キルシュ|コアントロー|マルサラ|ホワイトリカー|チューハイ|酎ハイ|ハイボール|ビール|ラムレーズン|焼酎|泡盛|スピリッツ|キュラソー|グランマルニエ|アマレット|マッコリ|サングリア|シードル(?!ビネガー)|シェリー|ベルモット|カルーア|カル[ヴバ]ァ?ドス|コニャック|アルマニャック|バーボン(?!バニラ)|グラッパ', 'minuman keras', 'Makanan yang ditambah khamr haram (Fatwa MUI 10/2018).'],
  ['haram', '(?:料理|清|日本|純米|ラム|果実|紹興|梅|発泡|老|お|飲|米|加塩)?酒類?', 'sake atau minuman keras', 'Makanan yang ditambah khamr haram (Fatwa MUI 10/2018).'],

  // Daging dan turunannya
  ['daging', `(?:鶏|チキン|とり(?=肉|がら|ガラ|皮|もも|むね)|トリ(?=肉|がら|ガラ|皮|モモ|ムネ)|鳥(?=肉|がら|ガラ)|ターキー|七面鳥)${BAGIAN}|焼き?(?:とり|鳥)|やきとり|とり天|チー[ユ油]|ささみ|ササミ|手羽[先元中]?|砂肝`, 'ayam atau unggas', DARI_HEWAN],
  ['daging', `(?:牛|ビーフ|コンビーフ|ローストビーフ)${BAGIAN}|ヘット|カルビ|フォン・?ド・?[ボヴ][ーォ]+|ヴォー`, 'sapi', DARI_HEWAN],
  ['daging', `(?:羊[肉腸]|[子仔]羊|ラム肉|マトン|ジンギスカン|合?鴨|あひる|アヒル|ダック|馬[肉刺油]|鹿肉)${BAGIAN}`, 'daging hewan lain', DARI_HEWAN],
  ['', '[ァ-ヴー](?:ラム|ロース|フォン)|(?:ラム|ロース|フォン)[ァ-ヴー]'],
  ['haram', 'ラム', 'rum atau daging domba', 'Kata ini bisa berarti minuman keras rum atau daging domba.'],
  ['daging', 'レバー|フォアグラ|ホルモン|モツ|もつ[鍋煮]', 'jeroan', DARI_HEWAN],
  ['daging', `動物(?:性)?(?:油脂?|脂肪?|エキス|原料|${PROTEIN})|獣脂`, 'lemak atau bahan hewani', 'Jenis hewannya tidak disebut. ' + DARI_HEWAN],
  ['daging', '(?:豚|牛)?ゼラチン', 'gelatin', 'Di Jepang umumnya dari babi atau sapi tanpa sembelih halal. Aman hanya bila tertulis dari ikan (魚) atau berlogo halal.'],
  ['daging', 'ブイヨン|コンソメ|[デド]ミ(?:グラス|ソース)|グレ[ーイ]ビー|(?:ガラ|がら)(?:スープ|エキス)|上湯|白湯(?![でにをとなや]|\\(さゆ)|ボーンブロス|ブロード|フォン', 'kaldu daging', 'Biasanya dari sapi, ayam, atau babi. ' + DARI_HEWAN],
  ['haram', 'プラセンタ|胎盤', 'ekstrak plasenta', 'Umumnya dari babi atau kuda.'],
  ['haram', '血漿|血しょう', 'darah', 'Darah haram dikonsumsi.'],
  ['haram', 'ヘム鉄', 'zat besi dari darah', 'Dibuat dari darah hewan, di Jepang sering dari babi.'],
  ['daging', '(?:畜|食|ひき|挽き?|焼き?|鳥)*肉(?:類|エキス|団子|まん|みそ|味噌|パウダー)*|ミート(?:ソース|ボール|エキス|パウダー)*|ロース', 'daging, jenisnya tidak disebut', DARI_HEWAN],

  // Asal tidak jelas
  ['ragu', '乳化剤|レシチン|(?:グリセリン|ポリグリセリン|ショ糖|蔗糖|ソルビタン|プロピレングリコール)(?:脂肪酸)?エステル|ポリソルベート|ステアロイル乳酸(?:ナトリウム|カルシウム|Na|Ca)?|モノグリセ(?:リド|ライド)', 'pengemulsi', 'Bisa dari kedelai, bisa dari lemak hewan. Aman bila tertulis 大豆由来 (dari kedelai).'],
  ['ragu', 'ショートニング', 'shortening, lemak padat', 'Bisa nabati, bisa bercampur lemak hewan. Aman bila tertulis 植物性 (nabati).'],
  ['ragu', 'マーガリン|ファットスプレッド', 'margarin', 'Bisa bercampur lemak hewan. Aman bila tertulis 植物性 (nabati).'],
  ['ragu', LEMAK, 'minyak atau lemak olahan', 'Sumbernya tidak ditulis, bisa nabati atau hewani.'],
  ['ragu', '香味油|調味油', 'minyak berbumbu', 'Bisa memakai lemak babi atau ayam.'],
  ['ragu', 'グリセリン|グリセロール', 'gliserin', 'Bisa dari minyak nabati atau lemak hewan.'],
  ['ragu', 'ステアリン酸(?:カルシウム|マグネシウム|Ca|Mg)?', 'asam stearat', 'Bisa dari minyak nabati atau lemak hewan.'],
  ['ragu', 'コラーゲン(?:ペプチド)?|エラスチン|コンドロイチン|軟骨|なんこつ', 'kolagen atau tulang rawan', 'Bisa dari babi, sapi, ayam, atau ikan. Aman bila tertulis dari ikan (魚).'],
  ['ragu', 'ヒアルロン酸(?:ナトリウム|Na)?', 'asam hialuronat', 'Bisa dari jengger ayam, bisa dari fermentasi mikroba.'],
  ['ragu', 'マシュマロ', 'marshmallow', 'Umumnya memakai gelatin.'],
  ['ragu', 'XO醤', 'saus XO', 'Resepnya sering memakai ham babi.'],
  ['ragu', `${PROTEIN}加水分解物|加水分解${PROTEIN}`, 'protein terhidrolisis', 'Bisa dari kedelai, bisa dari daging atau gelatin.'],
  ['ragu', '(?:ナチュラル|プロセス|クリーム|シュレッド|粉)?チーズ(?:パウダー|フード)?|ゴーダ|チェダー|モ[ッツザ]+[ァア]?レラ|パルメザン|パルミジャーノ(?:・?レッ?ジャーノ)?|カマンベール|マスカルポーネ|リコッタ|エメンタール|ゴルゴンゾーラ|ミモレット|レンネット', 'keju', 'Enzim penggumpalnya (rennet) bisa dari lambung anak sapi.'],
  ['ragu', 'L?-?(?:システイン|シスチン)(?:塩酸塩)?', 'L-sistein', 'Bisa dari bulu hewan, rambut, atau mikroba.'],
  ['ragu', 'コチニール(?:色素)?|カルミン酸?(?:色素)?', 'karmin, pewarna merah dari serangga', 'MUI membolehkan (Fatwa 33/2011), LBM PWNU Jawa Timur mengharamkan (2023).'],
  ['ragu', 'ハンバーグ|ハンバーガー|パティ(?![シス])|メンチカツ|カツ(?!オ)|コロッケ|ナゲット|つくね|ミンチ|ジャーキー|ホットドッグ|アメリカンドッグ|(?:唐|から|カラ)(?:揚げ?|あげ)(?!粉)|ナポリタン|カルボナーラ|ボロネーゼ|餃子|ギョーザ|シュウマイ|焼売|ワンタン|春巻き?|小籠包|中華まん|角煮|ケバブ|ユッケ|プルコギ|サムゲタン', 'makanan yang biasanya berisi daging', 'Lihat bahan isinya.'],
  ['ragu', '調味エキス|動物性', 'ekstrak, sumbernya tidak disebut', 'Bisa dari daging, ikan, atau sayur.'],
  ['ragu', '麦芽[^。]{0,60}?ホップ|(?:米|麦|芋|いも|藷|黒糖|そば)(?:\\([^)]*\\))?[、,・]?(?:米|麦)(?:こうじ|麹|糀)|ぶどう(?:\\([^)]*\\))?[/、]酸化防止剤\\(亜硫酸塩', 'susunan bahan minuman beralkohol', 'Bir, sake, shochu, dan wine tidak menulis alkohol di daftar bahannya. Haram bila di kemasan ada tulisan お酒 atau アルコール分.'],

  // Info saja, tidak mengubah hasil
  ['catatan', '香料|バニラ(?:エキス|エッセンス)', 'perisa', 'Pelarutnya bisa alkohol. MUI membolehkan bila bukan dari khamr (Fatwa 10/2018).'],
  ['catatan', '乳糖|ホエイ(?:パウダー)?|ホエー(?:パウダー)?|乳清', 'laktosa atau whey', 'Hasil samping keju. LPPOM MUI menyebutnya titik kritis karena enzimnya.'],
  ['catatan', '酵素', 'enzim', 'Bisa dari mikroba, tumbuhan, atau hewan.'],
  ['catatan', '酵母エキス(?:パウダー)?', 'ekstrak ragi', 'Sebagian dibuat dari ragi sisa pembuatan bir.'],
];

const TANPA = '(?:由来)?の?(?:原材料|原料|成分|エキス|等|類)*[はをも]?(?:一切)?(?:不使用|無添加|使用して(?:い|お(?:り)?)ません|使用せず|含まない|含みません|含んで(?:い|お(?:り)?)ません)';
const berbahaya = DAFTAR.filter(r => r[0] && r[0] !== 'catatan').map(r => r[1]).join('|');
const ATURAN = [['catatan', `(?:${berbahaya})${TANPA}`, 'tertulis tidak dipakai', 'Klaim dari produsen, bukan sertifikasi halal.'], ...DAFTAR]
  .map(([tingkat, pola, arti, alasan]) => ({ tingkat, pola: new RegExp(pola, 'g'), arti, alasan }));

// "Pabrik/alat ini juga mengolah produk yang mengandung ..." bukan daftar bahan.
const ISI = '[^。●■※◆:]{1,80}?を(?:含む|含んだ|使用した|使った|原料とする)';
const SAMA = '(?:(?:他の)?(?:製品|商品|食品)と(?:共通の?|同じ|同一の?)[^。]{0,6})?(?:工場|ライン|設備)';
const PABRIK = new RegExp(`(?:工場|ライン|設備)(?:内)?(?:では?|でも|にて|には)、?${ISI}[^。]{0,8}(?:を|も)(?:製造|生産|使用)して|(?:(?:本|この)(?:製品|品|商品)は|[。●■※◆])、?${ISI}${SAMA}`, 'g');

// Bahan umum yang tidak bermasalah, untuk menilai apakah teksnya benar-benar terbaca sebagai daftar bahan.
const UMUM = /糖|塩|麦|オーツ|米|でん粉|でんぷん|デンプン|澱粉|スターチ|デキストリン|大豆|豆|おから|きな粉|卵|玉子|たまご|乳|ミルク|カゼイン|バター|クリーム|クリーミング|マヨネーズ|ヨーグルト|水あめ|水飴|はちみつ|蜂蜜|シロップ|カラメル|キャラメル|油|オイル|ごま|ゴマ|胡麻|ナッツ|アーモンド|ピーナッツ|カシュー|くるみ|落花生|カカオ|ココア|チョコ|コーヒー|茶|酢|しょうゆ|醤油|みそ|味噌|ソース|ケチャップ|ドレッシング|たれ|つゆ|スープ|かやく|酵母|イースト|発酵種|パン|めん|麺|そば|うどん|パスタ|スパゲ|マカロニ|粉|ご飯|ごはん|魚|鰹|かつお|カツオ|さば|サバ|鯖|さけ|サケ|鮭|まぐろ|マグロ|鮪|いわし|イワシ|煮干|にぼし|いりこ|あじ|いか|イカ|えび|エビ|海老|かに|カニ|たこ|タコ|たら|タラ|鱈|サメ|あさり|アサリ|かき|ほたて|ホタテ|貝|かまぼこ|昆布|こんぶ|コンブ|わかめ|ひじき|あおさ|青さ|のり|海苔|寒天|こんにゃく|野菜|玉ねぎ|たまねぎ|玉葱|タマネギ|オニオン|ねぎ|ネギ|にんにく|ニンニク|ガーリック|しょうが|生姜|ジンジャー|にんじん|人参|じゃがいも|ばれいしょ|馬鈴薯|ポテト|いも|芋|トマト|ビー[トツ]|キャベツ|レタス|セロリ|ほうれん|ブロッコリー|ピーマン|パプリカ|もやし|大根|だいこん|白菜|はくさい|ごぼう|たけのこ|れんこん|なす|ケール|菜|きのこ|しいたけ|椎茸|きくらげ|マッシュルーム|かぼちゃ|コーン|とうもろこし|りんご|リンゴ|ぶどう|レモン|みかん|ゆず|オレンジ|いちご|苺|ベリー|もも|バナナ|マンゴー|パイ|キウイ|梅|うめ|果汁|果実|果肉|果物|レーズン|あん|餡|香辛料|唐辛子|唐がらし|こしょう|胡椒|コショウ|ペッパー|スパイス|ハーブ|シナモン|クミン|ターメリック|コリアンダー|カルダモン|バジル|パセリ|オレガノ|ローズマリー|ローレル|マスタード|花椒|カレー|わさび|からし|だし|調味料|風味|アミノ酸|アラニン|アルギニン|ロイシン|バリン|酸味料|甘味料|甘草|カンゾウ|着色料|色素|クチナシ|カロ[チテ]|紅麹|紅花|ウコン|アナトー|アントシアニン|フラボノイド|発色剤|漂白剤|保存料|酸化防止剤|光沢剤|消泡剤|増粘|ガム|糊料|ゲル化剤|安定剤|膨[張脹]剤|ベーキング|凝固剤|軟化剤|酸化剤|調整剤|ビタミン|葉酸|ナイアシン|カルシウム|クエン酸|乳酸|酢酸|炭酸|リン酸|ソルビン酸|安息香酸|アルギン酸|亜硝酸|有機酸|核酸|ケイ素|グリシン|トレハロース|キシロース|マルトース|ステビア|スクラロース|アセスルファム|アスパルテーム|フェニルアラニン|チトール|リトール|ソルビ[ット]|キサンタン|ペクチン|カラギ|グァー|セルロース|イヌリン|食物繊維|オリゴ|重曹|かんすい|にがり|焼成|カフェイン|くん液|抽出物|たん(?:白|ぱく)|水|V\.?[A-E]|pH|製造|輸入|流通管理|遺伝子|(?:国内?|道|県|米国|アメリカ|中国|タイ|カナダ|ブラジル|ベトナム|イタリア|オーストラリア)産|北海道|日本|中国|アメリカ|を含む|その他|未満|以上|名称/i;
const AKHIR = /内容[量総]|賞味期限|消費期限|保存方法|製造者|販売者|栄養成分/;
const HURUF_JEPANG = /[\u3040-\u30ff\u3400-\u9fff]/g;

// Kata yang tidak dikenal tetapi nyaris sama dengan bahan bermasalah, misalnya 乳化 atau 発醉酵周味料, dianggap salah baca.
const KRITIS = ['乳化剤', 'ゼラチン', 'ショートニング', 'マーガリン', 'ファットスプレッド', '発酵調味料', '醸造調味料', 'チキンエキス', 'ポークエキス', 'ビーフエキス', 'チキン', 'ポーク', 'ビーフ', 'ラード', 'ベーコン', 'ソーセージ', 'みりん', 'アルコール', 'リキュール', 'ブランデー', 'ワイン', 'グリセリン', 'たん白加水分解物', '加工油脂', '食用油脂', '粉末油脂', 'チーズ', 'コンソメ', 'ブイヨン', 'コラーゲン', 'レシチン'];
function jarak(a, b) {   // Levenshtein
  let p = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) {
    const q = [i];
    for (let j = 1; j <= b.length; j++) q[j] = Math.min(q[j - 1] + 1, p[j] + 1, p[j - 1] + (a[i - 1] !== b[j - 1]));
    p = q;
  }
  return p[b.length];
}
const BEDA = /^(?:ビー[トツ]|みかん|(?:ハーブ|レモン|オニオン)エキス|パイン|ヤーコン|ラー油|食用油|発酵風味[料液]|[軟消酸]化剤)$/;   // mirip tetapi memang bahan lain
const mirip = k => !BEDA.test(k) && KRITIS.find(w => jarak(k, w) <= Math.floor(w.length / 3));

// Rapikan salah baca OCR yang khas. Semua penggantian satu banding satu supaya posisi huruf tidak bergeser.
const KEMBAR = { '力': 'カ', '口': 'ロ', '工': 'エ', '二': 'ニ', '八': 'ハ', '夕': 'タ', '卜': 'ト', 'へ': 'ヘ', 'べ': 'ベ', 'ぺ': 'ペ', 'り': 'リ' };
const KATA = '[ァ-ヴー]';
function rapikan(s) {
  return s
    .replace(/[〔\[{【「『]/g, '(').replace(/[〕\]}】」』]/g, ')').replace(/[·•･]/g, '・').replace(/，/g, '、').replace(/[劑剂]/g, '剤').replace(/[鷄雞]/g, '鶏')
    .replace(new RegExp(`(${KATA})[-一―‐‑–−|ｰ~〜](?![一-龥ぁ-ん])`, 'g'), '$1ー')
    .replace(/工(?=キス)/g, 'エ')
    .replace(new RegExp(`(${KATA})([力口工二八夕卜へべぺり])(?=${KATA})`, 'g'), (_, a, b) => a + KEMBAR[b])
    .replace(new RegExp(`([力口二八夕卜へべぺ])(?=${KATA}{2})`, 'g'), b => KEMBAR[b]);
}

/** Periksa teks bahan. `foto`: teks hasil baca foto, jadi hasil hijau baru diberikan bila tulisan 原材料 ikut terbaca.
 *  hasil: 'haram' | 'daging' | 'ragu' | 'aman' (tidak ditemukan bahan bermasalah) | 'tidak' (tidak bisa dinilai).
 *  teks: masukan tanpa spasi. awal/akhir: letak daftar bahan di `teks`. asing[]: kata yang tidak ada di kamus.
 *  temuan[]: a/b = letak di `teks`, luar = di luar daftar bahan. */
export function periksa(masukan, foto = false) {
  const teks = rapikan((masukan || '').normalize('NFKC').replace(/[\s_]+/g, ''));   // _ = penanda alergen Open Food Facts
  const pabrik = [...teks.matchAll(PABRIK)].map(m => [m.index, m.index + m[0].length]);
  const terpakai = new Uint8Array(teks.length), temuan = [];
  for (const { tingkat, pola, arti, alasan } of ATURAN) for (const m of teks.matchAll(pola)) {
    const a = m.index, b = a + m[0].length;
    if (!m[0] || terpakai.subarray(a, b).some(Boolean)) continue;
    terpakai.fill(1, a, b);
    if (!tingkat) continue;
    const bersama = tingkat !== 'catatan' && pabrik.some(([x, y]) => a >= x && b <= y);
    if (bersama && tingkat === 'ragu') continue;
    temuan.push(bersama ? { tingkat: 'ragu', kata: m[0], arti: `pabrik yang sama mengolah ${arti}`, alasan: 'Bukan bahan produk ini, tetapi alatnya bisa dipakai bersama.', a, b } : { tingkat, kata: m[0], arti, alasan, a, b });
  }

  const nama = teks.search(/原材料/), awal = Math.max(nama, 0), selesai = nama < 0 ? -1 : teks.slice(awal).search(AKHIR);
  const akhir = selesai < 0 ? teks.length : awal + selesai;
  const kata = new Map();
  for (const m of teks.slice(awal, akhir).matchAll(/[^、,。/:;()<>●■○◆*※|・]+/g))
    if ((m[0].match(HURUF_JEPANG) || []).length >= 2 && !/^原材料名?$/.test(m[0])) kata.set(m[0], awal + m.index);
  const asing = [];
  for (const [k, a] of kata) {
    if (ATURAN.some(r => k.search(r.pola) >= 0)) continue;   // search, bukan test: test() pada regex 'g' menyisakan posisi untuk panggilan berikutnya
    const w = mirip(k);
    if (!w) { if (!UMUM.test(k)) asing.push(k); continue; }
    const r = ATURAN.find(r => r.tingkat && w.search(r.pola) >= 0);
    temuan.push({ tingkat: 'ragu', kata: k, arti: r.arti + '?', alasan: `Mungkin ${w} yang salah terbaca. Cocokkan dengan kemasan.`, a, b: a + k.length });
  }
  temuan.sort((x, y) => x.a - y.a);
  for (const t of temuan) t.luar = nama >= 0 && (t.b <= awal || t.a >= akhir);

  const terbaca = (nama >= 0 || !foto) && kata.size > 0 && asing.length / kata.size <= .4;
  return { hasil: ['haram', 'daging', 'ragu'].find(h => temuan.some(t => t.tingkat === h)) || (terbaca ? 'aman' : 'tidak'), teks, temuan, asing, awal, akhir, adaDaftar: nama >= 0 };
}
