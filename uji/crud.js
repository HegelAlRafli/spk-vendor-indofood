import assert from 'node:assert/strict'
import { cocok } from './acuan.js'
import { terapkan, cekSimulasi, tulisSimulasi, bacaSimulasi, KUNCI } from '../src/simulasi.js'
import { periksa } from '../src/data.js'
import d from '../data/masukan_chitato.json' with { type: 'json' }
const salinan = structuredClone(d)
const p = { nama: 'Vendor P', x: [450000000, 5000, '0,8', 48, 15000000, 5] }
const model = periksa(d)
const tambah = terapkan(d, { tipe: 'vendor', isi: p })
assert.equal(tambah.data.vendor.at(-1).kode, 'A16')
assert.throws(() => periksa(tambah.data))
assert.ok(tambah.hasil.awal.every((m) => m.juara === 15 && m.rank.length === 16))
assert.throws(() => terapkan(d, { tipe: 'hapusVendor', kode: 'A15' }))
assert.throws(() => terapkan(tambah.data, { tipe: 'vendor', isi: p }))
for (const nilai of [0, '', -1, 6, 'abc', Infinity])
  assert.throws(() => terapkan(d, { tipe: 'vendor', isi: { ...p, x: [...p.x.slice(0, -1), nilai] } }))
const edit = terapkan(tambah.data, {
  tipe: 'vendor',
  kode: 'A16',
  isi: { nama: 'P baru', x: [800000000, 3200, 2, 12, 49000000, 2] },
})
assert.equal(edit.data.vendor[15].nama, 'P baru')
assert.ok(edit.hasil.awal.every((m) => m.juara !== 15))
const seri = terapkan(d, { tipe: 'vendor', isi: { ...p, x: d.vendor[14].x } })
assert.ok(seri.hasil.awal.every((m) => m.terbaik.length === 2))
const kurang = terapkan(tambah.data, { tipe: 'hapusVendor', kode: 'A02' })
assert.equal(kurang.data.vendor[1].kode, 'A03')
assert.equal(kurang.data.vendor.at(-1).kode, 'A16')
assert.deepEqual(terapkan(edit.data, { tipe: 'hapusVendor', kode: 'A16' }).data, d)
const bobot = terapkan(d, {
  tipe: 'bobot',
  isi: Object.fromEntries(d.kriteria.map((k, i) => [k.kode, i + 1])),
})
assert.deepEqual(bobot.hasil.awal[3], model.hasil.awal[3])
assert.notDeepEqual(bobot.hasil.awal[0], model.hasil.awal[0])
const rata = d.ahp.map((p) => ({ ...p, pembilang: 1, penyebut: 1 }))
const pasangan = terapkan(d, { tipe: 'ahp', isi: rata })
assert.ok(pasangan.hasil.ahp.cr < 1e-8)
assert.deepEqual(pasangan.hasil.awal.slice(0, 3), model.hasil.awal.slice(0, 3))
assert.notDeepEqual(pasangan.hasil.awal[3], model.hasil.awal[3])
assert.throws(() => terapkan(d, { tipe: 'ahp', isi: rata.slice(1) }))
assert.throws(
  () =>
    terapkan(d, {
      tipe: 'ahp',
      isi: d.ahp.map((p, i) => (i === 0 ? { ...p, pembilang: 9, penyebut: 1 } : p)),
    }),
  /CR/,
)
const isi = {
  nama: 'Waktu respons',
  satuan: 'jam',
  atribut: 'Cost',
  poin: 10,
  nilai: Object.fromEntries(d.vendor.map((v, i) => [v.kode, i + 1])),
  pasangan: d.kriteria.map((k) => ({ kiri: k.kode, kanan: 'C07', pembilang: 1, penyebut: 1 })),
}
const tujuh = terapkan(d, { tipe: 'kriteria', isi })
assert.equal(tujuh.data.ahp.length, 21)
assert.equal(tujuh.hasil.ahp.ri, 1.32)
assert.equal(tujuh.hasil.pilihan.length, 9)
assert.ok(tujuh.hasil.skenario.flat().every((m) => m.w.length === 7 && m.skor.every(Number.isFinite)))
assert.throws(() => terapkan(d, { tipe: 'kriteria', isi: { ...isi, nilai: {} } }))
const ubah = terapkan(tujuh.data, {
  tipe: 'kriteria',
  kode: 'C07',
  isi: { ...isi, atribut: 'Benefit' },
})
assert.notDeepEqual(ubah.hasil.awal, tujuh.hasil.awal)
assert.deepEqual(terapkan(ubah.data, { tipe: 'hapusKriteria', kode: 'C07' }).data, d)
let kecil = d
for (const kode of ['C01', 'C02', 'C03']) kecil = terapkan(kecil, { tipe: 'hapusKriteria', kode }).data
assert.deepEqual(kecil.vendor[1].x, d.vendor[1].x.slice(3))
assert.equal(cekSimulasi(kecil).hasil.ahp.ri, 0.58)
assert.throws(() => terapkan(kecil, { tipe: 'hapusKriteria', kode: 'C05' }))
assert.deepEqual(d, salinan)
const map = new Map()
globalThis.window = {
  localStorage: {
    setItem: (k, v) => map.set(k, v),
    getItem: (k) => map.get(k) ?? null,
    removeItem: (k) => map.delete(k),
  },
}
tulisSimulasi(tujuh.data)
assert.deepEqual(bacaSimulasi(model).data, tujuh.data)
map.set(KUNCI, '{')
assert.ok(bacaSimulasi(model).rusak)
map.set('lain', 'tetap')
tulisSimulasi(null)
assert.equal(map.get('lain'), 'tetap')
cocok(bacaSimulasi(model).data)
console.log(
  'Lulus CRUD, integritas kolom dan pasangan, peringkat seri, pemisahan bobot, penyimpanan dan pemulihan.',
)
const tanpaEnam = terapkan(d, { tipe: 'hapusKriteria', kode: 'C06' }).data
const pengganti = terapkan(tanpaEnam, {
  tipe: 'kriteria',
  isi: { ...isi, pasangan: isi.pasangan.slice(0, 5) },
})
assert.equal(pengganti.data.kriteria.at(-1).kode, 'C07')
assert.equal(pengganti.hasil.standar, false)
assert.equal(pengganti.hasil.pilihan.length, 8)
assert.throws(() => terapkan(d, { tipe: 'bobot', isi: {} }))
const berat = terapkan(d, { tipe: 'bobot', isi: { C01: 9999, C02: 1, C03: 1, C04: 1, C05: 1, C06: 1 } })
assert.ok(berat.hasil.skenario.flat().every((m) => m.w.every((x) => x > 0)))
let besar = pasangan.data
for (let n = 7; n <= 15; n++) {
  const kanan = 'C' + String(n).padStart(2, '0')
  besar = terapkan(besar, {
    tipe: 'kriteria',
    isi: {
      ...isi,
      nama: 'Uji ' + n,
      pasangan: besar.kriteria.map((k) => ({ kiri: k.kode, kanan, pembilang: 1, penyebut: 1 })),
    },
  }).data
}
assert.equal(besar.ahp.length, 105)
assert.equal(cekSimulasi(besar).hasil.ahp.ri, 1.59)
console.log('Lulus batas kriteria, kode pengganti dan skenario ekstrem.')
