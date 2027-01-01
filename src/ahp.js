// RI menurut ukuran matriks, tabel A4 https://rosap.ntl.bts.gov/view/dot/23402/dot_23402_DS1.pdf#page=81
export const RI = [0, 0, 0, 0.58, 0.9, 1.12, 1.24, 1.32, 1.41, 1.45, 1.49, 1.51, 1.48, 1.56, 1.57, 1.59]
export function hitungAHP({ kriteria, ahp }) {
  const kode = kriteria.map((k) => k.kode),
    n = kode.length
  if (!RI[n] || new Set(kode).size !== n) throw Error('Gunakan 3–15 kriteria dengan kode unik.')
  const A = kode.map((i) => kode.map((j) => (i === j ? 1 : 0)))
  for (const p of ahp) {
    const i = kode.indexOf(p.kiri),
      j = kode.indexOf(p.kanan)
    const a = p.pembilang,
      b = p.penyebut
    if (
      i < 0 ||
      j < 0 ||
      A[i][j] ||
      ![a, b].every((v) => Number.isInteger(v) && v >= 1 && v <= 9) ||
      Math.min(a, b) !== 1
    )
      throw Error('Periksa pasangan AHP dan gunakan skala 1/9 sampai 9.')
    A[i][j] = a / b
    A[j][i] = 1 / A[i][j]
  }
  if (ahp.length !== (n * (n - 1)) / 2) throw Error('Lengkapi semua pasangan AHP.')
  const jumlah = (a) => a.reduce((x, y) => x + y, 0)
  let M = A,
    sebelumnya
  const langkah = []
  for (let iterasi = 1; iterasi <= 6; iterasi++) {
    M = M.map((baris) => kode.map((_, j) => jumlah(baris.map((x, k) => x * M[k][j]))))
    const total = M.map(jumlah)
    const bobot = total.map((x) => x / jumlah(total))
    const delta = sebelumnya ? Math.max(...bobot.map((x, i) => Math.abs(x - sebelumnya[i]))) : null
    langkah.push({ M, total, bobot, delta })
    if (delta !== null && delta < 0.0001) {
      const rasio = A.map((baris, i) => jumlah(baris.map((x, j) => x * bobot[j])) / bobot[i])
      const lambda = jumlah(rasio) / n
      const ci = Math.max(0, (lambda - n) / (n - 1)),
        ri = RI[n]
      return { A, langkah, bobot, iterasi, lambda, ci, ri, cr: ci / ri }
    }
    sebelumnya = bobot
  }
  throw Error('AHP belum konvergen. Periksa pasangan kriteria.')
}
