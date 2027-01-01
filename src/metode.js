import dasar from '../data/masukan_chitato.json' with { type: 'json' }
import { hitungAHP } from './ahp.js'

const jumlah = (a) => a.reduce((s, x) => s + x, 0)
const kolom = (X) => X[0].map((_, j) => X.map((baris) => baris[j]))
const kalikan = (R, w) => R.map((baris) => baris.map((x, j) => x * w[j]))
const ideal = (X, b) => kolom(X).map((c, j) => (b[j] ? Math.max(...c) : Math.min(...c)))
const peringkat = (skor) => skor.map((x) => 1 + skor.filter((y) => y > x).length)

function saw(X, w, benefit) {
  const acuan = ideal(X, benefit)
  const R = X.map((baris) => baris.map((x, j) => (benefit[j] ? x / acuan[j] : acuan[j] / x)))
  const Y = kalikan(R, w)
  return { acuan, R, Y, skor: Y.map(jumlah) }
}

function wp(X, w, benefit) {
  const pangkat = w.map((v, j) => (benefit[j] ? v : -v))
  const faktor = X.map((baris) => baris.map((x, j) => x ** pangkat[j]))
  const S = faktor.map((baris) => baris.reduce((p, x) => p * x, 1))
  return { pangkat, faktor, S, skor: S.map((x) => x / jumlah(S)) }
}

function topsis(X, w, benefit) {
  const pembagi = kolom(X).map((c) => Math.hypot(...c))
  const R = X.map((baris) => baris.map((x, j) => x / pembagi[j]))
  const Y = kalikan(R, w)
  const plus = ideal(Y, benefit),
    minus = ideal(
      Y,
      benefit.map((b) => !b),
    )
  const jarak = (titik) => Y.map((baris) => Math.hypot(...baris.map((x, j) => x - titik[j])))
  const dp = jarak(plus),
    dm = jarak(minus)
  const skor = dm.map((d, i) => d / (dp[i] + d))
  return { pembagi, R, Y, plus, minus, dp, dm, skor }
}

// Pertahankan dua skenario khusus Chitato ketika dimensi dan arti kolom sama.
function skema(kriteria, langsung, bobot, khusus = true) {
  const opsi = [{ nama: 'Bobot awal', ubah: (w) => w }]
  kriteria.forEach((k, i) => {
    if (Math.max(langsung[i], bobot[i]) >= 0.95) return
    opsi.push({
      nama: k.nama + ' +5 poin persentase',
      ubah: (w) => w.map((x, j) => (j === i ? x + 0.05 : x * (1 - 0.05 / (1 - w[i])))),
    })
  })
  opsi.push({ nama: 'Semua bobot sama', ubah: (w) => w.map(() => 1 / w.length) })
  const standar =
    khusus &&
    kriteria.length === dasar.kriteria.length &&
    kriteria.every((k, i) =>
      ['kode', 'nama', 'satuan', 'atribut'].every((key) => k[key] === dasar.kriteria[i][key]),
    )
  if (standar) {
    opsi.push({ nama: 'Prioritas harga', ubah: () => [0.4, 0.2, 0.1, 0.05, 0.2, 0.05] })
    opsi.push({ nama: 'Prioritas kapasitas', ubah: () => [0.15, 0.45, 0.15, 0.05, 0.1, 0.1] })
  }
  return { opsi, standar }
}
export function hitung(data) {
  const ahp = hitungAHP(data)
  const poin = data.kriteria.map((k) => k.poin)
  const langsung = poin.map((x) => x / jumlah(poin))
  const benefit = data.kriteria.map((k) => k.atribut === 'Benefit')
  const X = data.vendor.map((v) => v.x)
  const nama = ['SAW', 'WP', 'TOPSIS', 'AHP-TOPSIS']
  const { opsi, standar } = skema(data.kriteria, langsung, ahp.bobot, !data.pengadaanId)
  const skenario = opsi.map(({ ubah }) =>
    [saw, wp, topsis, topsis].map((fn, m) => {
      const w = ubah(m === 3 ? ahp.bobot : langsung)
      if (w.some((x) => !Number.isFinite(x) || x <= 0) || Math.abs(jumlah(w) - 1) > 1e-8)
        throw Error('Periksa bobot skenario.')
      const hasil = fn(X, w, benefit)
      if (hasil.skor.some((x) => !Number.isFinite(x)))
        throw Error('Skor tidak terdefinisi. Pastikan nilai vendor bervariasi dan dalam rentang wajar.')
      const rank = peringkat(hasil.skor)
      const terbaik = rank.flatMap((r, i) => (r === 1 ? [i] : []))
      return { ...hasil, nama: nama[m], w, rank, terbaik, juara: terbaik[0] }
    }),
  )
  const awal = skenario[0]
  const bertahan = awal.map(
    (m, i) => skenario.slice(1).filter((s) => m.terbaik.join() === s[i].terbaik.join()).length,
  )
  return { ahp, langsung, awal, skenario, bertahan, standar, pilihan: opsi.map((s) => s.nama) }
}
