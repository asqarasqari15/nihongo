"""Pangkas PP-OCRv6 small untuk label Jepang: buang karakter non-Jepang, simpan bobot sebagai float16.
Pakai: python pangkas.py <det.onnx> <rec.onnx> <dictionary.json> <folder keluaran>"""
import json, sys, unicodedata
import numpy as np, onnx
from onnx import helper, numpy_helper, TensorProto

det, rec, kamus, keluar = sys.argv[1:5]

def jepang(c):
    if c in '·•㎖αβγμ': return True
    try: c.encode('cp932')
    except UnicodeEncodeError: return False
    return not unicodedata.name(c, '').startswith(('CYRILLIC', 'GREEK', 'BOX DRAWINGS'))

def ke_fp16(m):
    g, cast = m.graph, []
    for t in list(g.initializer):
        a = numpy_helper.to_array(t)
        if a.dtype != np.float32 or a.size < 256: continue
        if np.abs(a).max() > 65000: continue
        g.initializer.remove(t)
        g.initializer.append(numpy_helper.from_array(a.astype(np.float16), t.name + '_f16'))
        cast.append(helper.make_node('Cast', [t.name + '_f16'], [t.name], to=TensorProto.FLOAT))
    for n in reversed(cast): g.node.insert(0, n)
    return m

d = json.load(open(kamus, encoding='utf-8'))
simpan = [i for i, c in enumerate(d) if jepang(c)]
kolom = [0] + [i + 1 for i in simpan] + [len(d) + 1]          # kelas = kosong CTC + kamus + spasi
r = onnx.load(rec)
for t in list(r.graph.initializer):
    a = numpy_helper.to_array(t)
    if a.shape and a.shape[-1] == len(d) + 2:
        t.CopyFrom(numpy_helper.from_array(a[..., kolom].copy(), t.name))
del r.graph.value_info[:]
r.graph.output[0].type.tensor_type.shape.dim[2].dim_value = len(kolom)
onnx.save(ke_fp16(r), keluar + '/rec.onnx')
onnx.save(ke_fp16(onnx.load(det)), keluar + '/det.onnx')
json.dump([d[i] for i in simpan], open(keluar + '/kamus.json', 'w', encoding='utf-8'), ensure_ascii=False)
print('karakter', len(d), '->', len(simpan))
