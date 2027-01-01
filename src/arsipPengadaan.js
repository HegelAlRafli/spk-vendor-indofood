import dasar from '../data/masukan_chitato.json' with { type: 'json' }
import { angka, cekSimulasi, terapkan } from './simulasi.js'

// Satu entri per pengadaan. Kunci simulasi Chitato tetap dikelola modul lama.
export const AWALAN = 'spk:pengadaan:v1:'
export const PILIHAN = 'spk:aktif:v1'
export const KOLOM = [
  'Nama vendor',
  'Harga mesin (Rp)',
  'Kapasitas (kemasan/jam)',
  'Energi (kWh/1.000 kemasan)',
  'Garansi (bulan)',
  'Perawatan (Rp/tahun)',
  'Dukungan (1–5)',
]
export const kosong = () => KOLOM.map(() => '')
const bersih = (s) =>
  String(s ?? '')
    .trim()
    .replace(/\s+/g, ' ')
const normal = (s) => bersih(s).toLowerCase()
const idValid = (id) => typeof id === 'string' && /^[a-z0-9-]{5,64}$/.test(id)
const cek = (ok, pesan) => {
  if (!ok) throw new Error(pesan)
}
const namaUtama = 'Mesin Pengemasan Chitato'
// Seluruh angka dan nama penawaran pada contoh ini fiktif untuk latihan.
const contoh = [
  [820, 8400, 1.4, 24, 34, 4.2],
  [765, 7600, 1.35, 18, 30, 4.0],
  [905, 9200, 1.55, 30, 42, 4.5],
  [850, 8900, 1.2, 24, 31, 4.6],
  [720, 7300, 1.33, 18, 29, 3.9],
  [980, 9800, 1.45, 36, 38, 4.8],
  [880, 9250, 1.28, 30, 33, 4.4],
  [800, 8200, 1.5, 24, 32, 4.1],
  [930, 9500, 1.25, 24, 37, 4.7],
  [760, 7900, 1.18, 18, 27, 4.0],
  [870, 9050, 1.3, 30, 32, 4.5],
  [795, 8450, 1.38, 24, 30, 4.3],
  [910, 9650, 1.22, 36, 33, 4.7],
  [750, 7850, 1.48, 18, 28, 4.1],
  [835, 8650, 1.32, 30, 35, 4.4],
]
export function buatDraf(misal = false, id = crypto.randomUUID()) {
  return {
    id,
    revisi: 0,
    nama: misal ? 'Mesin Pengemas Mi Instan' : '',
    produk: misal ? 'Mi instan' : '',
    setara: false,
    contoh: misal,
    baris: misal
      ? contoh.map(([h, k, e, g, b, d], i) =>
          ['Mitra ' + String.fromCharCode(65 + i), h * 1e6, k, e, g, b * 1e6, d].map(String),
        )
      : Array.from({ length: 15 }, kosong),
  }
}
export function salinTabel(teks) {
  const tabel = teks
    .replace(/\r/g, '')
    .replace(/\n+$/, '')
    .split('\n')
    .map((r) => r.split('\t').map((c) => c.trim()))
  if (normal(tabel[0][0]) === 'nama vendor') tabel.shift()
  cek(
    tabel.length && tabel.every((r) => r.length === 7),
    'Salin tujuh kolom mulai dari nama vendor sampai dukungan teknis.',
  )
  return tabel
}
export function terisi(r) {
  return r.some((x) => bersih(x) !== '')
}
export function masalah(r) {
  if (!bersih(r[0]) || bersih(r[0]).length > 60) return 'Isi nama vendor dengan 1–60 karakter.'
  for (let i = 1; i < 7; i++) {
    const x = angka(r[i])
    if (!Number.isFinite(x) || x <= 0 || x > Number.MAX_SAFE_INTEGER)
      return KOLOM[i] + ' harus berupa angka positif tanpa pemisah ribuan.'
    if ([1, 2, 4, 5].includes(i) && !Number.isSafeInteger(x))
      return KOLOM[i] + ' harus berupa bilangan bulat.'
    if (i === 6 && (x < 1 || x > 5)) return 'Dukungan teknis harus antara 1 dan 5.'
  }
  return ''
}
export function evaluasiBaris(baris) {
  const petaNama = new Map()
  return baris.map((r, idx) => {
    if (!terisi(r)) {
      return { index: idx, status: 'kosong', kolomSalah: -1, pesan: '', kolomError: {} }
    }
    const kolomError = {}
    let status = 'lengkap'
    let kolomSalah = -1
    let pesan = ''
    const catat = (kol, jenis, msg) => {
      kolomError[kol] = msg
      if (kolomSalah < 0) {
        kolomSalah = kol
        pesan = msg
        status = jenis
      } else if (status === 'lengkap') {
        status = jenis
      }
    }
    const namaTrim = bersih(r[0])
    if (!namaTrim) {
      catat(0, 'parsial', 'Nama vendor wajib diisi (1–60 karakter).')
    } else if (namaTrim.length > 60) {
      catat(0, 'invalid', 'Isi nama vendor dengan 1–60 karakter.')
    } else {
      const kunci = normal(namaTrim)
      if (petaNama.has(kunci)) {
        const asal = petaNama.get(kunci)
        catat(0, 'duplikat', `Nama vendor sudah digunakan pada baris ${asal + 1}.`)
      } else {
        petaNama.set(kunci, idx)
      }
    }
    for (let j = 1; j < 7; j++) {
      const raw = bersih(r[j])
      if (!raw) {
        catat(j, 'parsial', KOLOM[j] + ' wajib diisi.')
        continue
      }
      const x = angka(r[j])
      if (!Number.isFinite(x) || x <= 0 || x > Number.MAX_SAFE_INTEGER) {
        catat(j, 'invalid', KOLOM[j] + ' harus berupa angka positif tanpa pemisah ribuan.')
      } else if ([1, 2, 4, 5].includes(j) && !Number.isSafeInteger(x)) {
        catat(j, 'invalid', KOLOM[j] + ' harus berupa bilangan bulat.')
      } else if (j === 6 && (x < 1 || x > 5)) {
        catat(j, 'invalid', 'Dukungan teknis harus antara 1 dan 5.')
      }
    }
    return { index: idx, status, kolomSalah, pesan, kolomError }
  })
}
function identitas(p) {
  cek(idValid(p.id), 'ID pengadaan tidak valid.')
  cek(
    typeof p.nama === 'string' && bersih(p.nama) && bersih(p.nama).length <= 60,
    'Isi nama pengadaan dengan 1–60 karakter.',
  )
  cek(
    typeof p.produk === 'string' && bersih(p.produk) && bersih(p.produk).length <= 40,
    'Isi produk dengan 1–40 karakter.',
  )
  cek(
    ![namaUtama, dasar.kasus, 'Chitato'].map(normal).includes(normal(p.nama)),
    'Pilih nama yang berbeda dari studi kasus utama.',
  )
  cek(
    typeof p.contoh === 'boolean' && Number.isSafeInteger(p.revisi) && p.revisi >= 0,
    'Format pengadaan tidak sesuai.',
  )
}
function periksaDraf(p) {
  identitas(p)
  cek(
    typeof p.setara === 'boolean' &&
      Array.isArray(p.baris) &&
      p.baris.length >= 15 &&
      p.baris.every((r) => Array.isArray(r) && r.length === 7 && r.every((c) => typeof c === 'string')),
    'Format draf tidak sesuai.',
  )
}
export function susunData(p) {
  periksaDraf(p)
  const vendor = []
  const nama = new Set()
  p.baris.forEach((r, i) => {
    if (!terisi(r)) return
    const salah = masalah(r)
    cek(!salah, 'Baris ' + (i + 1) + ' · ' + salah)
    cek(!nama.has(normal(r[0])), 'Nama vendor pada baris ' + (i + 1) + ' sudah digunakan.')
    nama.add(normal(r[0]))
    vendor.push({
      kode: 'A' + String(vendor.length + 1).padStart(2, '0'),
      nama: bersih(r[0]),
      x: r.slice(1).map(angka),
    })
  })
  cek(vendor.length >= 15, 'Lengkapi minimal 15 vendor sebelum menghitung. Draf dapat disimpan dahulu.')
  const ahp = structuredClone(dasar.ahp)
  if (p.setara) for (const pair of ahp) pair.pembilang = pair.penyebut = 1
  return cekSimulasi({
    kasus: bersih(p.nama),
    pengadaanId: p.id,
    simulasi: true,
    kriteria: structuredClone(dasar.kriteria),
    ahp,
    vendor,
  }).data
}
export function modelLokal(p) {
  cek(
    p.status === 'siap' &&
      p.data?.pengadaanId === p.id &&
      p.data?.kasus === p.nama &&
      p.data.simulasi === true,
    'Pengadaan tidak cocok.',
  )
  return { ...cekSimulasi(p.data), sumber: 'Pengadaan lokal', lokal: true }
}
function periksa(p) {
  identitas(p)
  cek(p.versi === 1 && p.revisi > 0, 'Versi pengadaan tidak didukung.')
  if (p.status === 'draf') periksaDraf(p)
  else {
    modelLokal(p)
    cek(
      p.awal?.pengadaanId === p.id && p.awal?.kasus === p.nama && p.awal.simulasi === true,
      'Data awal tidak sesuai.',
    )
    cekSimulasi(p.awal)
  }
  return p
}
// Menulis satu kali sesudah validasi. Revisi mencegah penggantian data tab lain yang sudah tersimpan.
export function penyimpanan(storage) {
  const lokal = () => storage ?? window.localStorage
  function daftar() {
    const semua = [],
      rusak = []
    const db = lokal()
    for (let i = 0; i < db.length; i++) {
      const k = db.key(i)
      if (!k?.startsWith(AWALAN)) continue
      const raw = db.getItem(k)
      try {
        const p = periksa(JSON.parse(raw))
        cek(k === AWALAN + p.id, 'Kunci tidak cocok.')
        semua.push(p)
      } catch {
        rusak.push(k)
      }
    }
    return { semua, rusak }
  }
  function cekRevisi(p) {
    cek(idValid(p.id), 'ID tidak valid.')
    const raw = lokal().getItem(AWALAN + p.id)
    const lama = raw === null ? null : periksa(JSON.parse(raw))
    cek(
      lama ? lama.id === p.id && lama.revisi === p.revisi : p.revisi === 0,
      'Pengadaan telah berubah atau dihapus. Muat ulang halaman.',
    )
    return lama
  }
  function tulis(p) {
    const lama = cekRevisi(p)
    cek(lama?.status !== 'siap' || p.status === 'siap', 'Pengadaan aktif tidak dapat ditimpa draf.')
    const simpan = periksa({
      ...p,
      versi: 1,
      revisi: p.revisi + 1,
      nama: bersih(p.nama),
      produk: bersih(p.produk),
    })
    cek(
      !daftar().semua.some((x) => x.id !== p.id && normal(x.nama) === normal(p.nama)),
      'Nama pengadaan sudah digunakan.',
    )
    try {
      lokal().setItem(AWALAN + p.id, JSON.stringify(simpan))
    } catch {
      throw Error('Penyimpanan browser penuh atau tidak tersedia. Perubahan belum disimpan.')
    }
    return simpan
  }
  return {
    daftar,
    draf(p) {
      periksaDraf(p)
      return tulis({ ...p, status: 'draf' })
    },
    aktifkan(p) {
      const data = susunData(p)
      return tulis({
        id: p.id,
        revisi: p.revisi,
        nama: data.kasus,
        produk: p.produk,
        contoh: p.contoh,
        status: 'siap',
        awal: structuredClone(data),
        data,
      })
    },
    ubah(p, aksi) {
      const data = aksi.tipe === 'reset' ? structuredClone(p.awal) : terapkan(p.data, aksi).data
      return tulis({ ...p, data })
    },
    gantiNama(p, nama, produk) {
      const next = { ...p, nama: bersih(nama), produk: bersih(produk) }
      if (p.status === 'siap') {
        next.awal = { ...p.awal, kasus: next.nama }
        next.data = { ...p.data, kasus: next.nama }
      }
      return tulis(next)
    },
    hapus(p) {
      cek(cekRevisi(p), 'Pengadaan tidak ditemukan.')
      lokal().removeItem(AWALAN + p.id)
    },
  }
}
