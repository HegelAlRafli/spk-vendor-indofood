import { readFileSync } from 'node:fs'
import { hitung } from '../src/metode.js'
import assert from 'node:assert/strict'
const baca = (s) => JSON.parse(readFileSync(new URL(s, import.meta.url), 'utf8'))
const ref = baca('acuan_excel.json')
export function cocok(data) {
const { ahp, awal, bertahan, skenario } = hitung(data)
const cek = (x, y, label) => assert.ok(Math.abs(x - y) <= 1e-8, label)
assert.deepEqual(
  data.kriteria.map((k) => k.kode),
  ref.urutan_x,
)
assert.deepEqual(
  awal.map((m) => m.nama),
  ref.urutan_metode,
)
assert.equal(ahp.iterasi, ref.iterasi)
cek(ahp.cr, ref.cr, 'CR')
ahp.bobot.forEach((w, k) => cek(w, ref.bobot_ahp[k], 'Bobot AHP'))
assert.equal(data.vendor.length, 15)
assert.equal(new Set(data.vendor.map((v) => v.kode)).size, 15)
for (const [i, v] of data.vendor.entries()) {
  const r = ref.vendor.find((a) => a.kode === v.kode)
  assert.equal(v.x.length, 6)
  v.x.forEach((x, k) => cek(x, r.x[k], v.kode + ' nilai'))
  awal.forEach((m, j) => {
    cek(m.skor[i], r.skor[j], v.kode + ' skor ' + m.nama)
    assert.equal(m.rank[i], r.peringkat[j])
  })
}
assert.deepEqual(bertahan, ref.stabilitas['S1 sampai S9 (9 uji)'])
for (const ms of skenario)
  for (const m of ms)
    cek(
      m.w.reduce((a, b) => a + b, 0),
      1,
      'Jumlah bobot',
    )
console.log(
  'Lulus. 90 nilai, 60 skor, 60 peringkat, bobot AHP, CR, iterasi dan frekuensi pemenang S1–S9 sesuai Excel.',
)

}
