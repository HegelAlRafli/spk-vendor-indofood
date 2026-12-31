import { cocok } from './acuan.js'
import { muat, bacaCloud } from '../src/data.js'
import lokal from '../data/masukan_chitato.json' with {type:'json'}
import assert from 'node:assert/strict'

cocok(lokal)
const url = 'https://contoh.supabase.co/storage/v1/object/public/spk-vendor/masukan_chitato.json'
const berhasil = async () => Response.json(lokal)
const hasil = await muat(url, berhasil)
assert.equal(hasil.sumber, 'Supabase')
cocok(hasil.data)
assert.equal((await muat('')).sumber, 'Data lokal')
const mod = structuredClone(lokal)
mod.vendor[0].x[0] *= 1.1
const baru = await muat(url, async () => Response.json(mod))
assert.notEqual(baru.hasil.awal[0].skor[0], hasil.hasil.awal[0].skor[0])
assert.throws(()=>cocok(baru.data))
const rusak = structuredClone(lokal)
rusak.ahp[0]=rusak.ahp[1]
const warn=console.warn
console.warn=()=>{}
try {
 for (const ambil of [async()=>new Response('',{status:404}), async()=>{throw Error('offline')},
    async()=>{throw new DOMException('timeout','TimeoutError')},async()=>new Response('abc'),
    async()=>Response.json(rusak),async()=>Response.json({...lokal,vendor:[]})]){
   const model=await muat(url,ambil)
   assert.equal(model.sumber,'Data cadangan')
   assert.deepEqual(model.data,lokal)
   await assert.rejects(bacaCloud(url,ambil))
 }
} finally {console.warn=warn}
console.log('Lulus uji simulasi sumber cloud, perubahan input dan 6 kondisi gagal.')
