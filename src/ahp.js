// Prioritas AHP sesuai Excel Tahap 6, khusus enam kriteria.
export function hitungAHP({ kriteria, ahp }) {
  const kode = kriteria.map((k) => k.kode)
  const A = kode.map((i) => kode.map((j) => (i === j ? 1 : 0)))
  for (const p of ahp) {
    const i = kode.indexOf(p.kiri),
      j = kode.indexOf(p.kanan)
    A[i][j] = p.pembilang / p.penyebut
    A[j][i] = 1 / A[i][j]
  }
  const jumlah = (a) => a.reduce((s, x) => s + x, 0)
  let M = A,
    sebelumnya
  const langkah = []
  for (let iterasi = 1; iterasi <= 6; iterasi++) {
    // Perkalian matriks M × M, bukan kuadrat per elemen.
    M = M.map((baris) => kode.map((_, j) => jumlah(baris.map((x, k) => x * M[k][j]))))
    const total = M.map(jumlah)
    const bobot = total.map((x) => x / jumlah(total))
    const delta = sebelumnya ? Math.max(...bobot.map((x, i) => Math.abs(x - sebelumnya[i]))) : null
    langkah.push({ M, total, bobot, delta })
    if (delta !== null && delta < 0.0001) {
      const rasio = A.map((baris, i) => jumlah(baris.map((x, j) => x * bobot[j])) / bobot[i])
      const lambda = jumlah(rasio) / 6
      const ci = (lambda - 6) / 5,
        ri = 1.24
      return { A, langkah, bobot, iterasi, lambda, ci, ri, cr: ci / ri }
    }
    sebelumnya = bobot
  }
  throw Error('AHP belum konvergen. Periksa pasangan kriteria.')
}
