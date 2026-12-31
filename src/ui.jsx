import React, { createContext, useContext, useState } from 'react'
import { ChartColumn, Grid2X2, Waypoints, Layers, ChevronRight, ChevronDown, Info } from 'lucide-react'
export const Ctx = createContext(null)
export const useSPK = () => useContext(Ctx)
export const f = (x, n = 8) => x.toLocaleString('id-ID', { maximumFractionDigits: n })
export const pct = (x) => f(x * 100, 2) + '%'
export const skor = (x) =>
  x.toLocaleString('id-ID', { minimumFractionDigits: 8, maximumFractionDigits: 8 })
export function formatSatuan(nilai, satuan) {
  const angka = f(nilai)
  if (satuan === 'Rp') return 'Rp' + angka
  if (satuan.startsWith('Rp/')) return 'Rp' + angka + satuan.slice(2)
  if (satuan === 'skor 1–5') return angka + ' dari 5'
  return angka + ' ' + satuan
}
export const urut = (m) => m.rank.map((_, j) => j).sort((a, b) => m.rank[a] - m.rank[b])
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
  const batas = Math.ceil(Math.max(...langsung, ...ahp.bobot) * 10) / 10 || 1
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
          <span>{vendor[m.juara].nama}</span>
          <b>{skor(m.skor[m.juara])}</b>
          <ChevronRight size={16} />
        </button>
      ))}
      <div className="fine pad">Pilih metode untuk melihat perhitungannya.</div>
    </Panel>
  )
}
