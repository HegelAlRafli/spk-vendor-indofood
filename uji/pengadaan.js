import assert from 'node:assert/strict'
import {
  AWALAN,
  KOLOM,
  buatDraf,
  modelLokal,
  penyimpanan,
  salinTabel,
  susunData,
  kosong,
} from '../src/arsipPengadaan.js'
import { KUNCI, cekSimulasi } from '../src/simulasi.js'
import dasar from '../data/masukan_chitato.json' with { type: 'json' }
const asli = structuredClone(dasar)
const map = new Map([
  [KUNCI, 'simulasi lama'],
  ['lain', 'tetap'],
])
const db = {
  get length() {
    return map.size
  },
  key: (i) => [...map.keys()][i],
  getItem: (k) => map.get(k) ?? null,
  setItem: (k, v) => map.set(k, v),
  removeItem: (k) => map.delete(k),
}
const s = penyimpanan(db)
const mi = buatDraf(true, 'contoh-mi')
const biskuit = { ...buatDraf(false, 'biskuit01'), nama: 'Mesin Biskuit', produk: 'Biskuit' }
biskuit.baris[0] = mi.baris[0].slice()
assert.throws(() => s.aktifkan(biskuit), /15 vendor/)
const d = s.draf(biskuit)
assert.equal(s.daftar().semua[0].status, 'draf')
assert.equal(d.data, undefined)
assert.throws(() => modelLokal(d))
assert.throws(
  () => s.draf({ ...d, id: 'duplikat', nama: '  mesin   BISKUIT  ', revisi: 0 }),
  /digunakan/,
)
assert.throws(() => s.draf({ ...d, nama: 'Mesin Pengemasan Chitato' }))
assert.throws(() => s.draf({ ...d, produk: ' ' }))
assert.throws(() => s.aktifkan({ ...mi, baris: [...mi.baris.slice(0, 14), kosong()] }), /15 vendor/)
for (const [kol, nilai] of [
  [0, 'Mitra B'],
  [1, ''],
  [1, '-4'],
  [2, '0'],
  [3, 'NaN'],
  [4, '5,5'],
  [5, '0.1'],
  [6, '6'],
]) {
  const x = structuredClone(mi)
  x.baris[0][kol] = nilai
  assert.throws(() => susunData(x))
}
assert.equal(map.size, 3)
const teks = [KOLOM, ...mi.baris].map((x) => x.join('\t')).join('\r\n')
assert.deepEqual(salinTabel(teks + '\r\n'), mi.baris)
assert.throws(() => salinTabel('Cuma\tdua'))
const a = s.aktifkan(mi)
const b = s.aktifkan({ ...d, baris: salinTabel(teks.replace('1.4\t', '1,4\t')), setara: true })
assert.deepEqual(a.data.vendor, b.data.vendor)
assert.equal(s.daftar().semua.length, 2)
const h = modelLokal(a).hasil
assert.ok(h.awal.every((x) => x.juara === 12 && x.rank.length === 15))
assert.deepEqual(
  h.awal.map((x) => x.skor[x.juara].toFixed(8)),
  ['0.90893627', '0.07013128', '0.63003524', '0.65342875'],
)
assert.deepEqual(h.bertahan, [7, 7, 5, 6])
assert.equal(h.pilihan.length, 8)
assert.equal(h.ahp.cr.toFixed(8), '0.01351071')
assert.equal(modelLokal(b).hasil.ahp.cr, 0)
assert.deepEqual(modelLokal(b).hasil.awal.slice(0, 3), h.awal.slice(0, 3))
assert.notDeepEqual(modelLokal(b).hasil.awal[3].skor, h.awal[3].skor)
const bRaw = db.getItem(AWALAN + b.id)
const tambah = s.ubah(a, {
  tipe: 'vendor',
  isi: { nama: 'Mitra P', x: [650000000, 10300, '1,2', 36, 25000000, 5] },
})
assert.equal(tambah.data.vendor.length, 16)
assert.throws(() => s.ubah(a, { tipe: 'reset' }), /berubah/)
assert.throws(() => s.hapus(a), /berubah/)
const baru = s.ubah(tambah, {
  tipe: 'kriteria',
  isi: {
    nama: 'Waktu tunggu',
    atribut: 'Cost',
    satuan: 'hari',
    poin: 10,
    nilai: Object.fromEntries(tambah.data.vendor.map((v, i) => [v.kode, i + 1])),
    pasangan: tambah.data.kriteria.map((k) => ({
      kiri: k.kode,
      kanan: 'C07',
      pembilang: 1,
      penyebut: 1,
    })),
  },
})
assert.equal(baru.data.ahp.length, 21)
assert.equal(baru.data.vendor.flatMap((v) => v.x).length, 112)
const ubah = s.ubah(baru, {
  tipe: 'bobot',
  isi: Object.fromEntries(baru.data.kriteria.map((k) => [k.kode, k.kode === 'C01' ? 40 : k.poin])),
})
assert.deepEqual(modelLokal(baru).hasil.awal[3], modelLokal(ubah).hasil.awal[3])
assert.notDeepEqual(modelLokal(baru).hasil.awal[0], modelLokal(ubah).hasil.awal[0])
const reset = s.ubah(ubah, { tipe: 'reset' })
assert.deepEqual(reset.data, a.data)
assert.equal(reset.awal.vendor.length, 15)
assert.equal(db.getItem(AWALAN + b.id), bRaw)
assert.throws(
  () =>
    s.ubah(reset, {
      tipe: 'ahp',
      isi: reset.data.ahp.map((p, i) => (i ? p : { ...p, pembilang: 9, penyebut: 1 })),
    }),
  /CR/,
)
assert.throws(() => s.ubah(reset, { tipe: 'hapusVendor', kode: 'A01' }))
const versi = db.getItem(AWALAN + reset.id)
assert.throws(
  () =>
    penyimpanan({
      ...db,
      setItem: () => {
        throw Error('QuotaExceededError')
      },
    }).ubah(reset, { tipe: 'reset' }),
  /belum disimpan/,
)
assert.equal(db.getItem(AWALAN + reset.id), versi)
const nama = s.gantiNama(reset, 'Mi instan 2', 'Mi')
assert.equal(nama.data.kasus, nama.awal.kasus)
assert.equal(nama.id, reset.id)
assert.equal(nama.data.kasus, 'Mi instan 2')
map.set(AWALAN + 'rusak', '{')
assert.equal(s.daftar().rusak.length, 1)
assert.equal(s.daftar().semua.length, 2)
s.hapus(nama)
assert.equal(s.daftar().semua.length, 1)
assert.equal(db.getItem(AWALAN + b.id), bRaw)
assert.equal(db.getItem(KUNCI), 'simulasi lama')
assert.equal(db.getItem('lain'), 'tetap')
assert.ok(!/"(skenario|juara|skor|hasil|rank)":/.test(bRaw))
assert.deepEqual(dasar, asli)
assert.equal(cekSimulasi(dasar).hasil.pilihan.length, 10)
console.log(
  'Lulus pengadaan. Draf, tempel tabel, 15 vendor, empat skor, sensitivitas, AHP, CRUD, reset, isolasi, data rusak dan kegagalan simpan.',
)
