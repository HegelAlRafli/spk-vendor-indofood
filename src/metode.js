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

// S0 adalah bobot awal. S1–S6 menaikkan satu bobot sebesar 5 poin persentase.
function ubah(w, s) {
  if (s === 0) return w
  if (s === 7) return w.map(() => 1 / 6)
  if (s === 8) return [0.4, 0.2, 0.1, 0.05, 0.2, 0.05]
  if (s === 9) return [0.15, 0.45, 0.15, 0.05, 0.1, 0.1]
  return w.map((x, j) => (j === s - 1 ? x + 0.05 : x * (1 - 0.05 / (1 - w[s - 1]))))
}

export function hitung(data) {
  const ahp = hitungAHP(data)
  const poin = data.kriteria.map((k) => k.poin)
  const langsung = poin.map((x) => x / jumlah(poin))
  const benefit = data.kriteria.map((k) => k.atribut === 'Benefit')
  const X = data.vendor.map((v) => v.x)
  const nama = ['SAW', 'WP', 'TOPSIS', 'AHP-TOPSIS']
  const skenario = Array.from({ length: 10 }, (_, s) =>
    [saw, wp, topsis, topsis].map((fn, m) => {
      const w = ubah(m === 3 ? ahp.bobot : langsung, s)
      const hasil = fn(X, w, benefit)
      const rank = peringkat(hasil.skor)
      return { ...hasil, nama: nama[m], w, rank, juara: rank.indexOf(1) }
    }),
  )
  const awal = skenario[0]
  const bertahan = awal.map(
    (metode, m) => skenario.slice(1).filter((uji) => uji[m].rank[metode.juara] === 1).length,
  )
  return { ahp, langsung, awal, skenario, bertahan }
}
