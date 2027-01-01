import React, { createContext, useContext, useState } from 'react'
import { ChartColumn, Grid2X2, Waypoints, Layers, ChevronRight, ChevronDown, Info } from 'lucide-react'
export const Ctx = createContext(null)
export const useSPK = () => useContext(Ctx)
export const f = (x, n = 8) => x.toLocaleString('id-ID', { maximumFractionDigits: n })
export const pct = (x) => f(x * 100, 2) + '%'
export const skor = (x) =>
  x.toLocaleString('id-ID', { minimumFractionDigits: 8, maximumFractionDigits: 8 })
export function formatSatuan(nilai, satuan, kode) {
  const angka = f(nilai)
  if (kode ? kode === 'C01' : satuan === 'Rp') return 'Rp' + angka
  if (kode ? kode === 'C05' : satuan.startsWith('Rp/')) return 'Rp' + angka + '/tahun'
  if (kode ? kode === 'C06' : satuan === 'skor 1–5') return angka + ' dari 5'
  return angka + ' ' + satuan
}
export const urut = (m) => m.rank.map((_, j) => j).sort((a, b) => m.rank[a] - m.rank[b])
export const warnaSumber = (sumber) =>
  sumber === 'Supabase'
    ? 'cloud'
    : sumber === 'Simulasi lokal'
      ? 'simulasi'
      : sumber === 'Data cadangan'
        ? 'backup'
        : 'local'
export function Sumber({ sumber, cls = '' }) {
  return (
    <span className={('source ' + warnaSumber(sumber) + ' ' + cls).trim()} title={'Sumber data: ' + sumber}>
      <i aria-hidden="true" />
      <span>{sumber}</span>
    </span>
  )
}
export function gabungDaftar(item) {
  if (item.length <= 1) return item[0] || ''
  if (item.length === 2) return item[0] + ' dan ' + item[1]
  return item.slice(0, -1).join(', ') + ', dan ' + item.at(-1)
}
export function ringkasKeputusan(ms, vendor) {
  const adaSeri = ms.some((m) => m.terbaik.length > 1)
  const sepakat = !adaSeri && ms.every((m) => m.juara === ms[0].juara)
  const seriSepakat = adaSeri && ms.every((m) => m.terbaik.join(',') === ms[0].terbaik.join(','))
  const peta = new Map()
  for (const m of ms) {
    const kunci = m.terbaik.join(',')
    if (!peta.has(kunci)) {
      peta.set(kunci, { kunci, indeks: m.terbaik, seri: m.terbaik.length > 1, metode: [] })
    }
    peta.get(kunci).metode.push(m.nama)
  }
  const kelompok = [...peta.values()].map((g) => {
    const namaVendor = gabungDaftar(g.indeks.map((idx) => `${vendor[idx].nama} (${vendor[idx].kode})`))
    const namaMetode = gabungDaftar(g.metode)
    const labelVendor = g.seri ? 'Peringkat 1 bersama: ' + namaVendor : namaVendor
    return { ...g, namaVendor, namaMetode, labelVendor, teks: labelVendor + ' · ' + namaMetode }
  })
  const judul = sepakat
    ? vendor[ms[0].juara].nama
    : seriSepakat
      ? 'Peringkat 1 bersama'
      : 'Hasil berbeda'
  return { adaSeri, sepakat, seriSepakat, kelompok, judul }
}
export function Panel({ title, action, children, cls = '' }) {
  return (
    <section className={'panel ' + cls}>
      {title && (
        <div className="row title">
          <h2>{title}</h2>
          {action}
        </div>
      )}
      {children}
    </section>
  )
}
export function Note({ children }) {
  return (
    <div className="note">
      <Info size={18} />
      <div>{children}</div>
    </div>
  )
}
export function MethodName({ m }) {
  const { awal } = useSPK(),
    I = [ChartColumn, Grid2X2, Waypoints, Layers][m]
  return (
    <span className="methodname">
      <i className={'ic c' + m}>
        <I size={18} />
      </i>
      {awal[m].nama}
    </span>
  )
}
export function Vendor({ j }) {
  const v = useSPK().vendor[j]
  return (
    <span className="vendor">
      {v.nama}
      <small>{v.kode}</small>
    </span>
  )
}
export function Tabel({ head, rows, active = -1, mobile = false, label = 'Tabel perhitungan' }) {
  return (
    <div
      className={'scroll ' + (head.length >= 5 ? 'wide ' : '') + (mobile ? 'cards' : '')}
      tabIndex={0}
      role="region"
      aria-label={label}
    >
      <table>
        <thead>
          <tr>
            {head.map((h, i) => (
              <th key={i} scope="col">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, j) => (
            <tr key={j} className={active === j ? 'active' : ''}>
              {r.map((v, k) => (
                <td key={k} data-key={head[k]}>
                  {typeof v === 'number' ? f(v) : v}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
export function Step({ n, title, children, open = false }) {
  const [terbuka, setTerbuka] = useState(open)
  return (
    <details open={terbuka} onToggle={(e) => setTerbuka(e.currentTarget.open)}>
      <summary>
        <i>{n}</i>
        {title}
        <ChevronDown size={18} />
      </summary>
      <div className="step">{children}</div>
    </details>
  )
}
export function Weight({ initial = false }) {
  const { kriteria, langsung, ahp } = useSPK()
  const [useA, set] = useState(initial)
  const w = useA ? ahp.bobot : langsung
  const batas = Math.ceil(Math.max(0.4, ...langsung, ...ahp.bobot) * 10) / 10
  return (
    <Panel
      title="Bobot kriteria"
      cls="weights"
      action={
        <div className="switch">
          {['Langsung', 'AHP'].map((x, j) => (
            <button key={x} aria-pressed={Boolean(j) === useA} onClick={() => set(!!j)}>
              {x}
            </button>
          ))}
        </div>
      }
    >
      <div className="bars">
        {kriteria.map((k, i) => (
          <div key={k.kode}>
            <span>{k.nama}</span>
            <span className="track">
              <i style={{ width: (w[i] / batas) * 100 + '%' }} />
            </span>
            <b>{pct(w[i])}</b>
          </div>
        ))}
      </div>
      <div className="fine pad">
        {useA ? 'Digunakan oleh AHP-TOPSIS' : 'Digunakan oleh SAW, WP dan TOPSIS'}
      </div>
    </Panel>
  )
}
export function Results() {
  const { awal, go, vendor } = useSPK()
  return (
    <Panel
      title="Hasil per metode"
      cls="methods"
      action={
        <button className="link" onClick={() => go(8)}>
          Bandingkan <ChevronRight size={15} />
        </button>
      }
    >
      <div className="mrow th">
        <span>Metode</span>
        <span>Terbaik</span>
        <span>Skor</span>
        <span />
      </div>
      {awal.map((m, i) => (
        <button className="mrow" key={i} onClick={() => go(4 + i)}>
          <MethodName m={i} />
          <span>
            {m.terbaik.map((idx) => `${vendor[idx].nama} (${vendor[idx].kode})`).join(', ')}
            {m.terbaik.length > 1 && <small className="sp-seri-tag">Peringkat 1 bersama</small>}
          </span>
          <b>{skor(m.skor[m.juara])}</b>
          <ChevronRight size={16} />
        </button>
      ))}
      <div className="fine pad">Pilih metode untuk melihat perhitungannya.</div>
    </Panel>
  )
}
