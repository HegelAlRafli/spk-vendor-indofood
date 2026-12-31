import {createInterface} from 'node:readline/promises'
import {writeFile} from 'node:fs/promises'
import {stdin,stdout} from 'node:process'
import {bacaCloud} from '../src/data.js'
import {cocok} from './acuan.js'
import {URL_SUPABASE} from '../supabase.js'
import assert from 'node:assert/strict'
import lokal from '../data/masukan_chitato.json' with {type:'json'}

const simpan=process.argv.includes('--simpan')
try {
  let url=URL_SUPABASE
  if (simpan) {
    const rl=createInterface({input:stdin,output:stdout})
    try {url=(await rl.question('Tempel URL publik masukan_chitato.json lalu tekan Enter > ')).trim()}
    finally {rl.close()}
  }
  if(!url) throw Error('URL kosong. Jalankan npm run hubungkan setelah unggah JSON.')
  const {data}=await bacaCloud(url)
  cocok(data)
  assert.deepEqual(data,lokal,'Berkas cloud berbeda dari dataset awal. Unggah JSON asli paket ini.')
  if(simpan) {
    await writeFile(new URL('../supabase.js',import.meta.url),'export const URL_SUPABASE = '+JSON.stringify(url)+'\n')
    console.log('URL tersimpan di supabase.js. Jalankan npm run dev atau npm run build.')
  } else console.log('Data Supabase cocok dengan dataset awal.')
} catch(e) {
  console.error('Koneksi belum terverifikasi. '+e.message)
  process.exitCode=1
}
