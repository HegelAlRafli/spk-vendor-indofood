import lokal from '../data/masukan_chitato.json' with { type: 'json' }
import { URL_SUPABASE } from '../supabase.js'
import { hitung } from './metode.js'

export function periksa(data) {
  const valid =
    data.simulasi === true && data.kasus === lokal.kasus &&
    data.kriteria?.length === 6 && data.ahp?.length === 15 && data.vendor?.length === 15 &&
    data.vendor.every((v,i) => v.kode === lokal.vendor[i].kode &&
      v.nama === lokal.vendor[i].nama && v.x.length === 6 &&
      v.x.every(x => Number.isFinite(x) && x > 0)) &&
    data.kriteria.every((k,j) => ['kode','nama','atribut','satuan'].every(p => k[p] === lokal.kriteria[j][p]) &&
      Number.isFinite(k.poin) && k.poin > 0) &&
    data.ahp.every(p => Number.isFinite(p.pembilang) && p.pembilang > 0 &&
      Number.isFinite(p.penyebut) && p.penyebut > 0 &&
      lokal.ahp.some(q => q.kiri === p.kiri && q.kanan === p.kanan)) &&
    new Set(data.ahp.map(p => p.kiri + p.kanan)).size === 15
  if (!valid) throw Error('Periksa dataset Chitato, 15 vendor, 6 kriteria dan 15 pasangan AHP.')
  const hasil = hitung(data)
  if (hasil.skenario.some(ms => ms.some(m => m.skor.some(x => !Number.isFinite(x)))))
    throw Error('Nilai preferensi tidak valid.')
  return { data, hasil }
}

export async function bacaCloud(url, ambil = fetch) {
  const u = new URL(url)
  if (u.protocol !== 'https:' || !u.hostname.endsWith('.supabase.co') ||
      !u.pathname.startsWith('/storage/v1/object/public/') || !u.pathname.endsWith('.json') ||
      u.username || u.password || u.search || u.hash)
    throw Error('Gunakan URL publik file JSON Supabase Storage tanpa token atau parameter.')
  const r = await ambil(u.href,{signal:AbortSignal.timeout(5000), cache:'no-store'})
  if (!r.ok) throw Error('HTTP '+r.status+'. Periksa bucket publik dan nama berkas.')
  return {...periksa(await r.json()), sumber:'Supabase'}
}
export async function muat(url=URL_SUPABASE, ambil=fetch) {
  if (!url) return {...periksa(lokal), sumber:'Data lokal'}
  try {
    return await bacaCloud(url,ambil)
  } catch (error) {
    console.warn('Gagal membaca Supabase.', error.message)
    return {...periksa(lokal), sumber:'Data cadangan'}
  }
}
