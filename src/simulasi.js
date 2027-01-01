import { hitung } from './metode.js'
export const KUNCI = 'spk:chitato:simulasi:v1'
export function angka(input) {
  if (typeof input === 'number') return input
  const s = String(input).trim()
  return /^\d+([.,]\d+)?$/.test(s) ? Number(s.replace(',', '.')) : NaN
}
export function baru(daftar, awalan) {
  return (
    awalan +
    String(
      1 + Math.max(awalan === 'C' ? 6 : 15, ...daftar.map((v) => Number(v.kode.slice(1)))),
    ).padStart(2, '0')
  )
}
export function cekSimulasi(data) {
  const { vendor, kriteria } = data
  if (!Array.isArray(vendor) || vendor.length < 15)
    throw Error('Tugas ini memerlukan minimal 15 vendor. Tambahkan vendor pengganti dahulu.')
  if (!Array.isArray(kriteria) || kriteria.length < 3 || kriteria.length > 15)
    throw Error('Gunakan 3–15 kriteria sesuai rentang RI yang tersedia.')
  for (const [list, pola] of [
    [vendor, /^A[0-9]{2,9}$/],
    [kriteria, /^C[0-9]{2,9}$/],
  ]) {
    if (
      list.some(
        (v) =>
          typeof v.kode !== 'string' ||
          !pola.test(v.kode) ||
          typeof v.nama !== 'string' ||
          !v.nama.trim() ||
          v.nama.length > 60,
      )
    )
      throw Error('Isi nama (maksimal 60 karakter) dan periksa kode.')
    for (const key of ['nama', 'kode'])
      if (
        new Set(list.map((v) => v[key].trim().replace(/\s+/g, ' ').toLowerCase())).size !== list.length
      )
        throw Error('Nama atau kode sudah digunakan.')
  }
  const positif = (x) => Number.isFinite(x) && x > 0 && x <= Number.MAX_SAFE_INTEGER
  for (const [i, k] of kriteria.entries()) {
    if (!positif(k.poin)) throw Error('Poin ' + k.nama + ' harus positif.')
    if (
      !['Benefit', 'Cost'].includes(k.atribut) ||
      typeof k.satuan !== 'string' ||
      !k.satuan.trim() ||
      k.satuan.length > 35
    )
      throw Error('Isi jenis dan satuan ' + k.nama + '.')
    for (const v of vendor) {
      const x = v.x?.[i]
      if (!Array.isArray(v.x) || v.x.length !== kriteria.length || !positif(x))
        throw Error(
          v.nama + ' · ' + k.nama + ' harus berupa angka positif. Gunakan angka tanpa pemisah ribuan.',
        )
      if (['C01', 'C02', 'C04', 'C05'].includes(k.kode) && !Number.isSafeInteger(x))
        throw Error(v.nama + ' · ' + k.nama + ' harus bilangan bulat.')
      if (k.kode === 'C06' && (x < 1 || x > 5))
        throw Error('Skor dukungan ' + v.nama + ' harus antara 1 dan 5.')
    }
  }
  if (vendor.every((v) => v.x.every((x, i) => x === vendor[0].x[i])))
    throw Error('Semua penawaran identik. TOPSIS tidak dapat membedakan alternatif.')
  const hasil = hitung(data)
  if (!Number.isFinite(hasil.ahp.cr) || hasil.ahp.cr > 0.1)
    throw Error('CR melebihi 0,10. Sesuaikan perbandingan AHP sebelum menyimpan.')
  return { data, hasil }
}
// Perubahan dilakukan pada salinan. Identitas baris mengikuti kode, bukan urutan tampilan.
export function terapkan(awal, aksi) {
  const d = structuredClone(awal)
  const { tipe, kode, isi } = aksi
  const i = d.kriteria.findIndex((k) => k.kode === kode)
  const j = d.vendor.findIndex((v) => v.kode === kode)
  if (tipe === 'vendor') {
    const v = { kode: kode || baru(d.vendor, 'A'), nama: isi.nama.trim(), x: isi.x.map(angka) }
    if (!kode) d.vendor.push(v)
    else if (j >= 0) d.vendor[j] = v
    else throw Error('Vendor tidak ditemukan.')
  } else if (tipe === 'hapusVendor' && j >= 0) d.vendor.splice(j, 1)
  else if (tipe === 'kriteria') {
    const k = {
      kode: kode || baru(d.kriteria, 'C'),
      nama: isi.nama.trim(),
      atribut: isi.atribut,
      satuan: isi.satuan.trim(),
      poin: angka(isi.poin),
    }
    if (kode && i < 0) throw Error('Kriteria tidak ditemukan.')
    const kolom = kode ? i : d.kriteria.length
    d.kriteria[kolom] = k
    for (const v of d.vendor) v.x[kolom] = angka(isi.nilai[v.kode])
    if (!kode) d.ahp.push(...isi.pasangan)
  } else if (tipe === 'hapusKriteria' && i >= 0) {
    d.kriteria.splice(i, 1)
    for (const v of d.vendor) v.x.splice(i, 1)
    d.ahp = d.ahp.filter((p) => p.kiri !== kode && p.kanan !== kode)
  } else if (tipe === 'bobot') d.kriteria.forEach((k) => (k.poin = angka(isi[k.kode])))
  else if (tipe === 'ahp') d.ahp = structuredClone(isi)
  else throw Error('Operasi tidak tersedia.')
  return cekSimulasi(d)
}
export function bacaSimulasi(asli) {
  try {
    const raw = window.localStorage.getItem(KUNCI)
    if (raw === null) return asli
    const { versi, data } = JSON.parse(raw)
    if (versi !== 1 || data.kasus !== asli.data.kasus || data.simulasi !== true) throw Error()
    return { ...cekSimulasi(data), sumber: 'Simulasi lokal', lokal: true }
  } catch {
    return { ...asli, rusak: true }
  }
}
export function tulisSimulasi(data) {
  try {
    if (!data) window.localStorage.removeItem(KUNCI)
    else window.localStorage.setItem(KUNCI, JSON.stringify({ versi: 1, data }))
  } catch {
    throw Error('Penyimpanan browser tidak tersedia atau penuh. Perubahan belum disimpan.')
  }
}
