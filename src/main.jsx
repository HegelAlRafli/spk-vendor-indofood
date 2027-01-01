import React, { useState, useEffect, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import {
  LayoutDashboard,
  SlidersHorizontal,
  Factory,
  Scale,
  ChartColumn,
  Waypoints,
  Layers,
  GitCompareArrows,
  ClipboardCheck,
  BookOpen,
  Menu,
  X,
  Database,
  ChevronRight,
  Boxes,
  Grid2X2,
} from 'lucide-react'
import './style.css'
import { muat } from './data.js'
import { Dashboard, Compare, Conclusion } from './Ringkasan'
import { AHP, Method } from './Perhitungan'
import { Ctx, Sumber, warnaSumber } from './ui'
import { useSimulasi, InfoSimulasi, DataSimulasi, EditAHP } from './Kelola'
import { RuangPengadaan } from './Pengadaan.jsx'

const daftar = [
  ['Dashboard', LayoutDashboard, 'dashboard'],
  ['Data Kriteria', SlidersHorizontal, 'kriteria'],
  ['Data Alternatif', Factory, 'alternatif'],
  ['Pembobotan AHP', Scale, 'ahp'],
  ['Perhitungan SAW', ChartColumn, 'saw'],
  ['Perhitungan WP', Grid2X2, 'wp'],
  ['Perhitungan TOPSIS', Waypoints, 'topsis'],
  ['Perhitungan AHP-TOPSIS', Layers, 'ahp-topsis'],
  ['Perbandingan Hasil', GitCompareArrows, 'perbandingan'],
  ['Kesimpulan', ClipboardCheck, 'kesimpulan'],
]
const group = { 0: 'Utama', 3: 'Perhitungan', 8: 'Analisis' }
function Logo() {
  return (
    <div className="logo">
      <div className="mark">
        <Boxes size={25} />
      </div>
      <div>
        SPK Vendor Mesin<strong>INDOFOOD</strong>
      </div>
    </div>
  )
}
function Navigasi({ page, go, close, sumber }) {
  return (
    <>
      <div className="row">
        <Logo />
        {close && (
          <button className="icon" onClick={close} aria-label="Tutup menu">
            <X />
          </button>
        )}
      </div>
      <nav aria-label="Menu utama">
        {daftar.map(([n, I], i) => (
          <React.Fragment key={n}>
            {group[i] && <h4>{group[i]}</h4>}
            <button aria-current={i === page ? 'page' : undefined} onClick={() => go(i)} data-menu={i}>
              <I size={18} />
              {n}
            </button>
          </React.Fragment>
        ))}
      </nav>
      <footer className={warnaSumber(sumber)}>
        <Database size={17} />
        <div>
          <b>{sumber}</b>
          <small>Simulasi akademik</small>
        </div>
      </footer>
    </>
  )
}
const bacaHalaman = () =>
  Math.max(
    0,
    daftar.findIndex((x) => x[2] === location.hash.slice(1)),
  )
function App({ model: asli }) {
  const utama = useSimulasi(asli)
  return <RuangPengadaan utama={utama} Tampilan={Tampilan} />
}
function Tampilan({ model, simpan, pesan, tutupPesan, aktif, pemilih, info }) {
  const [page, setPage] = useState(bacaHalaman)
  const drawer = useRef(),
    help = useRef(),
    title = useRef()
  const close = () => drawer.current?.close()
  const go = (i) => {
    close()
    help.current?.close()
    location.hash = daftar[i][2]
    setPage(i)
    window.scrollTo(0, 0)
  }
  useEffect(() => {
    const sync = () => {
      setPage(bacaHalaman())
      close()
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])
  useEffect(() => {
    document.title = daftar[page][0] + ' · ' + model.data.kasus + ' · SPK Vendor Mesin INDOFOOD'
    title.current.focus({ preventScroll: true })
  }, [page, model.data.kasus])
  const props = { page, go, sumber: model.sumber }
  return (
    <Ctx.Provider value={{ ...model, ...model.data, ...model.hasil, go, simpan, pesan, tutupPesan }}>
      <aside>
        <Navigasi {...props} />
      </aside>
      <dialog
        className="drawer"
        ref={drawer}
        onClick={(e) => {
          if (e.target === drawer.current) close()
        }}
      >
        <div>
          <Navigasi {...props} close={close} />
        </div>
      </dialog>
      <dialog ref={help} className="guide">
        <div className="row">
          <h2>Panduan singkat</h2>
          <button className="icon" aria-label="Tutup panduan" onClick={() => help.current.close()}>
            <X />
          </button>
        </div>
        <p>
          Gunakan tombol <b>Pengadaan</b> di bagian atas untuk membuka kasus lain, membuat draf pengadaan
          baru, atau mencoba contoh mi instan.
        </p>
        <p>
          Pilih vendor untuk <b>{model.data.kasus}</b> dari {model.data.vendor.length} penawaran dan{' '}
          {model.data.kriteria.length} kriteria simulasi.
        </p>
        {[
          [2, 'Periksa data vendor', 'Tambah, ubah, atau hapus penawaran pada Data Alternatif.'],
          [1, 'Kelola kriteria', 'Sesuaikan poin bobot langsung dan nilai tiap vendor.'],
          [3, 'Atur bobot AHP', 'Ubah penilaian berpasangan dan periksa konsistensi.'],
          [4, 'Telusuri perhitungan', 'Pilih vendor dan buka rumus di setiap tahap.'],
          [8, 'Uji prioritas lain', 'Pilih skenario dan lihat apakah pemenang berubah.'],
        ].map(([i, n, d], j) => (
          <button className="helpitem" key={i} onClick={() => go(i)}>
            <b>{j + 1}</b>
            <div>
              <strong>{n}</strong>
              <small>{d}</small>
            </div>
            <ChevronRight size={18} />
          </button>
        ))}
        <p className="fine">Kelompok 2 · Industri Manufaktur · {model.sumber}</p>
      </dialog>
      <div className="body">
        <header>
          <div className="flex headbrand">
            <button
              className="hamb icon"
              onClick={() => drawer.current.showModal()}
              aria-label="Buka menu"
            >
              <Menu />
            </button>
            {pemilih}
          </div>
          <div className="flex headact">
            <Sumber sumber={model.sumber} cls="head-source" />
            <button className="help" onClick={() => help.current.showModal()} aria-label="Panduan">
              <BookOpen size={18} />
              <span>Panduan</span>
            </button>
          </div>
        </header>
        <main>
          {info}
          {!aktif && <InfoSimulasi />}
          <div className="row heading">
            <div>
              <h1 ref={title} tabIndex={-1}>
                {daftar[page][0]}
              </h1>
              {page === 0 && (
                <div className="stats">
                  <span>
                    <Factory />
                    {model.data.vendor.length} vendor
                  </span>
                  <span>
                    <SlidersHorizontal />
                    {model.data.kriteria.length} kriteria
                  </span>
                  <span>
                    <Layers />4 metode
                  </span>
                </div>
              )}
            </div>
            {page === 0 && (
              <button className="btn" onClick={() => go(8)}>
                <GitCompareArrows />
                Bandingkan hasil
              </button>
            )}
          </div>
          {page === 0 ? (
            <Dashboard />
          ) : page < 3 ? (
            <DataSimulasi key={page} k={page === 1} />
          ) : page === 3 ? (
            <>
              <EditAHP />
              <AHP />
            </>
          ) : page < 8 ? (
            <Method key={page + '-' + model.data.vendor.length + '-' + Boolean(model.lokal)} m={page - 4} />
          ) : page === 8 ? (
            <Compare key={model.hasil.skenario.length + '-' + Boolean(model.lokal)} />
          ) : (
            <Conclusion />
          )}
        </main>
      </div>
    </Ctx.Provider>
  )
}
const root = createRoot(document.getElementById('root'))
root.render(<p className="loading">Menyiapkan penilaian vendor…</p>)
muat()
  .then((model) => root.render(<App model={model} />))
  .catch(() =>
    root.render(
      <div className="loading">
        Data tidak dapat dibaca. Periksa berkas masukan Chitato.{' '}
        <button onClick={() => location.reload()}>Coba lagi</button>
      </div>,
    ),
  )
