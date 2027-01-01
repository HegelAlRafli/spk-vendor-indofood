import React, { useEffect, useRef, useState } from 'react'
import {
  Package,
  ChevronDown,
  X,
  Plus,
  Pencil,
  Trash2,
  Factory,
  FileText,
  Check,
  ArrowRight,
  RotateCcw,
  ClipboardList,
  ClipboardPaste,
} from 'lucide-react'
import {
  buatDraf,
  penyimpanan,
  PILIHAN,
  kosong,
  modelLokal,
  KOLOM,
  masalah,
  evaluasiBaris,
  salinTabel,
  terisi,
} from './arsipPengadaan.js'
import { angka } from './simulasi.js'
import { Sumber } from './ui'
import './pengadaan.css'

const utamaLabel = 'Mesin Pengemasan Chitato'
const gudang = penyimpanan()

const KOLOM_LABEL = [
  ['Nama vendor', '1–60 karakter'],
  ['Harga mesin', '(Rp)'],
  ['Kapasitas', '(kemasan/jam)'],
  ['Energi', '(kWh/1.000 kemasan)'],
  ['Garansi', '(bulan)'],
  ['Perawatan', '(Rp/tahun)'],
  ['Dukungan', '(1–5)'],
]

function labelPemilihRingkas(aktif) {
  if (!aktif) return 'Chitato'
  const nama = aktif.nama.trim()
  const ringkas = nama
    .replace(/^(pengadaan\s+)?(mesin\s+)?(pengemas(an)?|pengepak(an)?)\s+/i, '')
    .trim()
  const kandidat = ringkas || aktif.produk.trim() || nama
  if (kandidat.length <= 24) return kandidat
  return kandidat.slice(0, 11).trim() + '…' + kandidat.slice(-11).trim()
}

function formatPratinjauRp(raw, perTahun = false) {
  const teks = String(raw ?? '').trim()
  if (!teks) return 'Tanpa titik ribuan'
  const n = angka(raw)
  if (Number.isSafeInteger(n) && n > 0) {
    return 'Rp' + n.toLocaleString('id-ID') + (perTahun ? '/tahun' : '')
  }
  return 'Angka bulat positif'
}

function ingat(id) {
  try {
    if (id) sessionStorage.setItem(PILIHAN, id)
    else sessionStorage.removeItem(PILIHAN)
  } catch {}
}

function baca() {
  try {
    const data = gudang.daftar()
    let id
    try {
      id = sessionStorage.getItem(PILIHAN)
    } catch {}
    const aktif = data.semua.find((p) => p.id === id && p.status === 'siap')
    return {
      ...data,
      aktif,
      peringatan: data.rusak.length
        ? 'Ada pengadaan lokal yang tidak terbaca. Data pengadaan lainnya tetap tersedia.'
        : '',
    }
  } catch {
    return {
      semua: [],
      peringatan: 'Daftar pengadaan tidak dapat dibaca. Periksa penyimpanan browser.',
    }
  }
}

function DialogResetPengadaan({ pengadaan, tutup, konfirmasi }) {
  const ref = useRef()
  const [error, setError] = useState('')
  useEffect(() => {
    ref.current?.showModal()
  }, [])
  function jalankan(e) {
    e.preventDefault()
    try {
      konfirmasi()
      tutup()
    } catch (err) {
      setError(err.message)
    }
  }
  return (
    <dialog
      className="sp-dialog sp-dialog-kecil"
      ref={ref}
      onCancel={tutup}
      aria-labelledby="pg-reset-judul"
    >
      <form onSubmit={jalankan}>
        <div className="sp-head">
          <div className="sp-baris">
            <h2 id="pg-reset-judul">Pulihkan pengadaan?</h2>
            <button type="button" className="icon" aria-label="Tutup dialog" onClick={tutup}>
              <X size={20} />
            </button>
          </div>
        </div>
        <div className="sp-isi">
          <p>
            Kembalikan <b>{pengadaan.nama}</b> ({pengadaan.produk}) ke data awal saat pengadaan ini
            pertama kali dihitung (<b>{pengadaan.awal.vendor.length} vendor</b> dan{' '}
            <b>{pengadaan.awal.kriteria.length} kriteria</b>)?
          </p>
          <p className="fine">
            Semua perubahan sesudahnya pada pengadaan ini akan hilang. Studi kasus utama Chitato dan
            pengadaan lokal lainnya tidak berubah.
          </p>
          {error && (
            <div className="sp-buruk" role="alert">
              {error}
            </div>
          )}
        </div>
        <div className="sp-foot sp-baris">
          <button type="button" className="outline" onClick={tutup}>
            Batal
          </button>
          <button type="submit" className="btn sp-hapus">
            Ya, pulihkan pengadaan
          </button>
        </div>
      </form>
    </dialog>
  )
}

export function RuangPengadaan({ utama, Tampilan }) {
  const [awal] = useState(baca)
  const [semua, setSemua] = useState(awal.semua)
  const [aktif, setAktif] = useState(awal.aktif)
  const [urutReset, resetHalaman] = useState(0)
  const [dialog, buka] = useState(false)
  const [tanyaReset, setTanyaReset] = useState(false)
  const [pesan, kabar] = useState('')
  const [error, gagal] = useState('')
  const ref = useRef()
  const resetBtnRef = useRef()
  const kasus = aktif?.nama || utamaLabel
  const labelRingkas = labelPemilihRingkas(aktif)
  const lokal = React.useMemo(() => (aktif ? modelLokal(aktif) : null), [aktif])

  function perbarui(p) {
    setSemua((a) => (a.some((x) => x.id === p.id) ? a.map((x) => (x.id === p.id ? p : x)) : [...a, p]))
    if (p.id === aktif?.id) setAktif(p)
  }

  function pilih(p, kabarBaru = '') {
    buka(false)
    if (p?.id === aktif?.id) return
    ingat(p?.id)
    location.hash = 'dashboard'
    setAktif(p)
    kabar(kabarBaru)
    gagal('')
    window.scrollTo(0, 0)
  }

  function hapus(p) {
    gudang.hapus(p)
    setSemua((a) => a.filter((x) => x.id !== p.id))
    if (aktif?.id === p.id) pilih(undefined)
  }

  function simpan(aksi, info) {
    const next = gudang.ubah(aktif, aksi)
    const hasilBaru = modelLokal(next)
    perbarui(next)
    if (aksi.tipe === 'reset') resetHalaman((n) => n + 1)
    gagal('')
    kabar(
      aksi.tipe === 'reset'
        ? `Data pengadaan ${next.nama} telah dipulihkan ke kondisi awal saat pertama dihitung.`
        : info || 'Perubahan tersimpan di browser ini. Hasil empat metode sudah diperbarui.',
    )
    return hasilBaru
  }

  useEffect(() => {
    if (pesan) {
      const t = setTimeout(() => kabar(''), 5500)
      return () => clearTimeout(t)
    }
  }, [pesan, aktif])

  function tutupDialogReset() {
    setTanyaReset(false)
    requestAnimationFrame(() => resetBtnRef.current?.focus())
  }

  const pemilih = (
    <button
      type="button"
      className="pg-switch"
      ref={ref}
      onClick={() => buka(true)}
      title={kasus}
      aria-label={'Pilih pengadaan · ' + kasus}
      aria-haspopup="dialog"
    >
      <span className="pg-box">
        <Package size={18} />
      </span>
      <span className="pg-case">
        <small>Pengadaan</small>
        <strong className="pg-case-full">{kasus}</strong>
        <strong className="pg-case-short" aria-hidden="true">
          {labelRingkas}
        </strong>
      </span>
      <ChevronDown size={16} />
    </button>
  )

  const info = (
    <>
      {awal.peringatan && (
        <div className="sp-info sp-info-rusak" role="alert">
          <span>{awal.peringatan}</span>
        </div>
      )}
      {aktif && (
        <div className="pg-info">
          <div className="pg-info-detail">
            <div className="pg-info-top">
              <strong className="pg-info-nama">{aktif.nama}</strong>
              <Sumber sumber="Pengadaan lokal" cls="sp-mobile-only" />
            </div>
            <span className="pg-info-sub">
              {aktif.produk} · {aktif.contoh ? 'Contoh simulasi' : 'Disimpan di browser ini'}
            </span>
          </div>
          <button
            ref={resetBtnRef}
            type="button"
            className="sp-reset-btn"
            onClick={() => setTanyaReset(true)}
          >
            <RotateCcw size={14} />
            Pulihkan pengadaan
          </button>
        </div>
      )}
      {aktif && pesan && (
        <div role="status" aria-live="polite" className="sp-kabar">
          <span>{pesan}</span>
          <button
            type="button"
            className="icon sp-kabar-x"
            aria-label="Tutup pemberitahuan"
            onClick={() => kabar('')}
          >
            <X size={16} />
          </button>
        </div>
      )}
      {aktif && error && (
        <div className="sp-buruk" role="alert">
          {error}
        </div>
      )}
      {aktif && tanyaReset && (
        <DialogResetPengadaan
          pengadaan={aktif}
          tutup={tutupDialogReset}
          konfirmasi={() => simpan({ tipe: 'reset' })}
        />
      )}
    </>
  )

  return (
    <>
      <Tampilan
        key={aktif ? aktif.id + '-' + urutReset : 'chitato'}
        {...(aktif ? { model: lokal, simpan, pesan, tutupPesan: () => kabar('') } : utama)}
        aktif={aktif}
        pemilih={pemilih}
        info={info}
      />
      {dialog && (
        <Daftar
          semua={semua}
          aktif={aktif}
          utama={utama.model}
          pilih={pilih}
          hapus={hapus}
          simpan={perbarui}
          tutup={() => {
            buka(false)
            requestAnimationFrame(() => ref.current?.focus())
          }}
        />
      )}
    </>
  )
}

function Identitas({ draf, ubah }) {
  return (
    <div className="pg-fields">
      <label>
        Nama pengadaan
        <input
          placeholder="Mis. Mesin Pengemas Biskuit Lini 1"
          maxLength={60}
          value={draf.nama}
          onChange={(e) => ubah({ nama: e.target.value })}
        />
      </label>
      <label>
        Produk
        <input
          list="pg-jenis"
          placeholder="Pilih atau ketik produk"
          maxLength={40}
          value={draf.produk}
          onChange={(e) => ubah({ produk: e.target.value })}
        />
        <datalist id="pg-jenis">
          {['Mi instan', 'Makanan ringan', 'Biskuit', 'Minuman', 'Tepung'].map((x) => (
            <option key={x} value={x} />
          ))}
        </datalist>
      </label>
    </div>
  )
}

function IsianVendor({
  draf,
  ubah,
  peringatan,
  mintaKonfirmasi,
  evaluasi,
  cekVendor,
  targetKosong,
  bersihTargetKosong,
}) {
  const baris = draf.baris
  const [bukaTempel, setBukaTempel] = useState(false)
  const [teksTempel, setTeksTempel] = useState('')
  const [fokusSel, setFokusSel] = useState('')
  const [infoTempel, setInfoTempel] = useState('')

  const nLengkap = evaluasi.filter((e) => e.status === 'lengkap').length
  const nParsial = evaluasi.filter((e) => e.status === 'parsial').length
  const nDuplikat = evaluasi.filter((e) => e.status === 'duplikat').length
  const nInvalid = evaluasi.filter((e) => e.status === 'invalid').length
  const nMasalah = nParsial + nDuplikat + nInvalid

  const teksProgres =
    nLengkap < 15
      ? `${nLengkap} dari 15 vendor lengkap · Kurang ${15 - nLengkap}`
      : nMasalah > 0
        ? `${nLengkap} vendor lengkap · Perbaiki ${nMasalah} baris bermasalah`
        : nLengkap === 15
          ? '15 dari 15 vendor lengkap · Minimum terpenuhi'
          : `${nLengkap} vendor lengkap · Minimum terpenuhi`

  function terapkanBarisTempel(teks, indeksMulai) {
    const baru = salinTabel(teks)
    const jalankanTimpa = () => {
      const next = baris.slice()
      next.splice(indeksMulai, baru.length, ...baru)
      while (next.length < 15) next.push(kosong())
      ubah({ baris: next })
      bersihTargetKosong()
      setTeksTempel('')
      setBukaTempel(false)
      setInfoTempel(`${baru.length} baris diterapkan. Periksa data sebelum menghitung.`)
    }
    if (baris.slice(indeksMulai, indeksMulai + baru.length).some(terisi)) {
      mintaKonfirmasi({
        pesan: 'Timpa nilai pada baris yang sudah terisi dengan data tabel yang ditempel?',
        labelYa: 'Ya, timpa baris',
        aksi: jalankanTimpa,
      })
      return
    }
    jalankanTimpa()
  }

  function tempel(e, i) {
    const teks = e.clipboardData?.getData('text/plain') || ''
    if (!teks.includes('\t')) return
    e.preventDefault()
    e.stopPropagation()
    try {
      terapkanBarisTempel(teks, i)
    } catch (err) {
      setInfoTempel('')
      peringatan(err.message)
    }
  }

  function prosesKotakTempel() {
    if (!teksTempel.trim()) {
      setInfoTempel('')
      peringatan('Tempel tujuh kolom berpemisah tab terlebih dahulu.')
      return
    }
    try {
      terapkanBarisTempel(teksTempel, 0)
    } catch (err) {
      setInfoTempel('')
      peringatan(err.message)
    }
  }

  const labelStatusBaris = {
    parsial: 'Sebagian',
    duplikat: 'Duplikat',
    invalid: 'Periksa',
  }

  return (
    <>
      <div className="pg-progress-head">
        <div className="pg-progress-wrap">
          <div className={'pg-progress ' + (nMasalah > 0 ? 'pg-progress-warn' : '')}>
            <b>{teksProgres}</b>
            <progress
              aria-label="Progres vendor lengkap"
              max="15"
              value={Math.min(15, nLengkap)}
            />
          </div>
          {nMasalah > 0 && (
            <div className="pg-stat-list" aria-live="polite">
              {nParsial > 0 && <span className="pg-stat-pill warn">{nParsial} sebagian terisi</span>}
              {nDuplikat > 0 && <span className="pg-stat-pill err">{nDuplikat} nama duplikat</span>}
              {nInvalid > 0 && <span className="pg-stat-pill err">{nInvalid} nilai tidak valid</span>}
            </div>
          )}
        </div>
        <button
          type="button"
          className="outline pg-paste-toggle"
          aria-expanded={bukaTempel}
          onClick={() => {
            setBukaTempel((v) => !v)
            peringatan('')
          }}
        >
          <ClipboardPaste size={15} />
          {bukaTempel ? 'Tutup kotak tempel' : 'Tempel dari Excel / TSV'}
        </button>
      </div>
      <p>
        Isi per baris, tekan Ctrl+V langsung pada kolom Nama vendor untuk menempel 7 kolom dari Excel,
        atau gunakan panel <b>Tempel dari Excel / TSV</b>. Masukkan angka tanpa titik ribuan; desimal
        boleh memakai koma atau titik.
      </p>
      {infoTempel && (
        <div role="status" aria-live="polite" className="sp-kabar">
          <span>{infoTempel}</span>
          <button
            type="button"
            className="icon sp-kabar-x"
            aria-label="Tutup info tempel"
            onClick={() => setInfoTempel('')}
          >
            <X size={16} />
          </button>
        </div>
      )}
      {bukaTempel && (
        <div className="pg-paste-box">
          <label htmlFor="pg-tsv-input">
            Tempel 7 kolom berpemisah tab: Nama vendor, Harga mesin (Rp), Kapasitas (kemasan/jam),
            Energi (kWh/1.000 kemasan), Garansi (bulan), Perawatan (Rp/tahun), Dukungan (1–5)
          </label>
          <textarea
            id="pg-tsv-input"
            rows={5}
            value={teksTempel}
            onChange={(e) => {
              setTeksTempel(e.target.value)
              peringatan('')
            }}
            placeholder={'Mitra A\t820000000\t8400\t1,4\t24\t34000000\t4,2'}
          />
          <div className="sp-aksi">
            <button type="button" className="btn" onClick={prosesKotakTempel}>
              Terapkan ke tabel
            </button>
            {teksTempel && (
              <button type="button" className="outline" onClick={() => setTeksTempel('')}>
                Bersihkan teks
              </button>
            )}
          </div>
        </div>
      )}
      <div className="pg-matrix">
        <div className="pg-grid pg-columns">
          <span>#</span>
          {KOLOM_LABEL.map(([utama, sub]) => (
            <span key={utama}>
              <b>{utama}</b>
              <small>{sub}</small>
            </span>
          ))}
          <span />
        </div>
        {baris.map((r, i) => {
          const ev = evaluasi[i]
          const isTargetKosong = targetKosong === i && ev.status === 'kosong'
          const barisBermasalah =
            isTargetKosong || (cekVendor && ['parsial', 'duplikat', 'invalid'].includes(ev.status))
          const badgeBaris =
            ev.status !== 'kosong' && ev.status !== 'lengkap' ? labelStatusBaris[ev.status] : ''
          return (
            <div
              key={i}
              className={'pg-grid pg-inputs ' + (barisBermasalah ? 'pg-row-err' : '')}
            >
              <b className="pg-rownum">
                <span>
                  <span className="pg-rowword">Vendor </span>
                  {i + 1}
                </span>
                {badgeBaris && <small className="pg-rowtag">{badgeBaris}</small>}
              </b>
              {r.map((x, j) => {
                const cellKey = i + '-' + j
                const isRp = j === 1 || j === 5
                const errPesan =
                  isTargetKosong && j === 0
                    ? `Isi vendor ke-${nLengkap + 1} (minimal 15 vendor).`
                    : cekVendor
                      ? ev.kolomError[j] || ''
                      : ''
                const errId = errPesan ? 'pg-err-' + cellKey : undefined
                const rpId = !errPesan && isRp && fokusSel === cellKey ? 'pg-rp-' + cellKey : undefined
                const descId = errId || rpId
                return (
                  <label key={j} className={errPesan ? 'pg-cell-invalid' : ''}>
                    <span className="pg-lbl">{KOLOM[j]}</span>
                    <input
                      data-cell={cellKey}
                      aria-label={'Baris ' + (i + 1) + ' ' + KOLOM[j]}
                      aria-invalid={Boolean(errPesan)}
                      aria-describedby={descId}
                      value={x}
                      inputMode={j ? 'decimal' : 'text'}
                      maxLength={j ? 24 : 60}
                      onFocus={() => setFokusSel(cellKey)}
                      onBlur={() => setFokusSel((prev) => (prev === cellKey ? '' : prev))}
                      onPaste={(e) => tempel(e, i)}
                      onChange={(e) => {
                        if (isTargetKosong) bersihTargetKosong()
                        setInfoTempel('')
                        ubah({
                          baris: baris.map((row, k) =>
                            i === k ? row.map((c, l) => (j === l ? e.target.value : c)) : row,
                          ),
                        })
                      }}
                    />
                    {errPesan ? (
                      <small id={errId} className="pg-cell-msg pg-cell-err">
                        {errPesan}
                      </small>
                    ) : isRp ? (
                      <small id={rpId} className="pg-cell-msg pg-rp-slot">
                        {fokusSel === cellKey ? formatPratinjauRp(x, j === 5) : '\u00A0'}
                      </small>
                    ) : (
                      <small className="pg-cell-msg pg-rp-slot pg-slot-desktop" aria-hidden="true">
                        {'\u00A0'}
                      </small>
                    )}
                  </label>
                )
              })}
              <button
                type="button"
                className="pg-red icon pg-clear-row"
                title={'Kosongkan baris ' + (i + 1)}
                aria-label={'Kosongkan baris ' + (i + 1)}
                onClick={() => {
                  const hapusBaris = () => {
                    bersihTargetKosong()
                    setInfoTempel('')
                    ubah({
                      baris:
                        baris.length > 15
                          ? baris.filter((_, k) => i !== k)
                          : baris.map((x, k) => (k === i ? kosong() : x)),
                    })
                  }
                  if (terisi(r)) {
                    mintaKonfirmasi({
                      pesan: `Kosongkan isian pada baris ${i + 1}?`,
                      labelYa: 'Ya, kosongkan',
                      aksi: hapusBaris,
                    })
                    return
                  }
                  hapusBaris()
                }}
              >
                <Trash2 size={15} />
              </button>
            </div>
          )
        })}
      </div>
      <button type="button" className="pg-link" onClick={() => ubah({ baris: [...baris, kosong()] })}>
        <Plus size={16} />
        Tambah baris
      </button>
    </>
  )
}

function Daftar({ semua, aktif, utama, pilih, simpan, hapus, tutup }) {
  const ref = useRef(),
    area = useRef()
  const [mode, setMode] = useState('daftar')
  const [draf, setDraf] = useState(null)
  const [dirty, setDirty] = useState(false)
  const [cekVendor, setCekVendor] = useState(false)
  const [targetKosong, setTargetKosong] = useState(-1)
  const [error, gagal] = useState('')
  const [pesan, kabar] = useState('')
  const [konfirm, setKonfirm] = useState(null)
  const form = ['atur', 'vendor'].includes(mode)
  const adaContoh = semua.some((x) => x.contoh)

  const evaluasi = React.useMemo(
    () => (draf?.baris ? evaluasiBaris(draf.baris) : []),
    [draf?.baris],
  )

  function pindah(halaman, p) {
    if (p) setDraf(structuredClone(p))
    setMode(halaman)
    setCekVendor(false)
    setTargetKosong(-1)
    setKonfirm(null)
    gagal('')
    kabar('')
  }

  function fokusKeSel(barisIdx, kolIdx) {
    requestAnimationFrame(() => {
      const el = area.current?.querySelector(`[data-cell="${barisIdx}-${kolIdx}"]`)
      if (el) {
        el.scrollIntoView({ block: 'center', behavior: 'smooth' })
        el.focus({ preventScroll: true })
      }
    })
  }

  function keluar() {
    if (dirty) {
      setKonfirm({
        pesan: 'Buang perubahan yang belum disimpan?',
        labelBatal: 'Lanjut mengedit',
        labelYa: 'Ya, buang perubahan',
        aksi: () => {
          setKonfirm(null)
          tutup()
        },
      })
      return
    }
    tutup()
  }

  useEffect(() => {
    ref.current.showModal()
  }, [])

  useEffect(() => {
    area.current.scrollTop = 0
    ref.current.querySelector('h2').focus({ preventScroll: true })
  }, [mode])

  function ubah(isi) {
    const nextDraf = { ...draf, ...isi }
    setDraf(nextDraf)
    setDirty(true)
    setKonfirm(null)
    if (mode === 'vendor' && cekVendor && isi.baris) {
      const evBaru = evaluasiBaris(isi.baris)
      const salah = evBaru.find((e) => ['parsial', 'duplikat', 'invalid'].includes(e.status))
      const lengkap = evBaru.filter((e) => e.status === 'lengkap').length
      if (salah) {
        gagal(`Baris ${salah.index + 1} · ${salah.pesan}`)
      } else if (lengkap < 15) {
        gagal(
          `Lengkapi minimal 15 vendor sebelum menghitung (saat ini ${lengkap} dari 15 vendor lengkap).`,
        )
      } else {
        gagal('')
      }
    } else {
      gagal('')
    }
  }

  function jalankan(fn) {
    try {
      fn()
    } catch (e) {
      gagal(e.message || 'Terjadi masalah saat menyimpan perubahan.')
    }
  }

  function kembali() {
    if (mode === 'vendor') {
      setMode('atur')
      setKonfirm(null)
      gagal('')
      return
    }
    if (dirty) {
      setKonfirm({
        pesan: 'Batalkan perubahan yang belum disimpan?',
        labelBatal: 'Lanjut mengedit',
        labelYa: 'Ya, buang perubahan',
        aksi: () => {
          setDirty(false)
          pindah('daftar')
        },
      })
      return
    }
    setDirty(false)
    pindah('daftar')
  }

  function buat(misal) {
    jalankan(() => {
      const p = buatDraf(misal)
      if (misal) {
        let n = 1
        const asal = p.nama
        const norm = (s) => s.trim().replace(/\s+/g, ' ').toLowerCase()
        while (semua.some((x) => norm(x.nama) === norm(p.nama)))
          p.nama = asal + ' (' + ++n + ')'
      }
      setDirty(false)
      pindah('atur', p)
    })
  }

  function kirim(aksi) {
    setKonfirm(null)
    if (aksi === 'aktif') {
      setCekVendor(true)
      const salah = evaluasi.find((e) => ['parsial', 'duplikat', 'invalid'].includes(e.status))
      if (salah) {
        setTargetKosong(-1)
        gagal(`Baris ${salah.index + 1} · ${salah.pesan}`)
        fokusKeSel(salah.index, salah.kolomSalah)
        return
      }
      const nLengkap = evaluasi.filter((e) => e.status === 'lengkap').length
      if (nLengkap < 15) {
        let idxKosong = evaluasi.findIndex((e) => e.status === 'kosong')
        if (idxKosong < 0) {
          idxKosong = draf.baris.length
          setDraf({ ...draf, baris: [...draf.baris, kosong()] })
        }
        setTargetKosong(idxKosong)
        gagal(
          `Lengkapi minimal 15 vendor sebelum menghitung (kurang ${15 - nLengkap} vendor). Isi penawaran berikutnya pada Baris ${idxKosong + 1}, atau simpan draf dahulu.`,
        )
        fokusKeSel(idxKosong, 0)
        return
      }
    }
    jalankan(() => {
      if (aksi === 'lanjut') {
        if (!draf.nama.trim() || !draf.produk.trim())
          throw Error('Isi nama pengadaan dan produk dahulu.')
        setMode('vendor')
        gagal('')
        return
      }
      if (aksi === 'hapus') hapus(draf)
      else {
        const p =
          aksi === 'ubah'
            ? gudang.gantiNama(draf, draf.nama, draf.produk)
            : aksi === 'draf'
              ? gudang.draf(draf)
              : gudang.aktifkan(draf)
        simpan(p)
        if (aksi === 'aktif') {
          setDirty(false)
          pilih(p, `Pengadaan ${p.nama} berhasil dihitung dan dibuka.`)
          return
        }
      }
      setDirty(false)
      pindah('daftar')
      kabar(
        aksi === 'hapus'
          ? 'Pengadaan dihapus dari browser ini.'
          : aksi === 'draf'
            ? 'Draf tersimpan di browser ini. Klik Lanjutkan untuk melengkapinya.'
            : 'Identitas pengadaan diperbarui.',
      )
    })
  }

  const judul = {
    daftar: 'Daftar pengadaan',
    atur: draf?.revisi ? 'Lanjutkan draf' : 'Pengadaan baru',
    vendor:
      draf?.nama?.trim() ? 'Penawaran vendor · ' + draf.nama.trim() : 'Penawaran vendor',
    hapus: 'Hapus pengadaan?',
    ubah: 'Ubah identitas',
  }

  const subJudul = form
    ? `Langkah ${mode === 'atur' ? '1' : '2'} dari 2` +
      (mode === 'vendor' && draf?.produk?.trim() ? ' · Produk: ' + draf.produk.trim() : '')
    : 'SPK Vendor Mesin INDOFOOD'

  function item(p) {
    const dipilih = aktif?.id === p?.id
    const parsial = p?.status === 'draf'
    const nama = p?.nama || utamaLabel
    const data = p ? p.data : utama.data
    const lengkapDraf = parsial ? p.baris.filter((r) => !masalah(r)).length : 0
    return (
      <div
        key={p?.id || 'utama'}
        className={'pg-item ' + (dipilih ? 'pg-active ' : '') + (parsial ? 'pg-is-draf' : '')}
      >
        <div className="pg-label">
          <span className="pg-box">{parsial ? <FileText size={19} /> : <Factory size={19} />}</span>
          <div>
            <div className="pg-title-row">
              <strong>{nama}</strong>
              {parsial && (
                <span className="pg-badge pg-badge-draf">Draf · {lengkapDraf}/15 vendor</span>
              )}
              {!parsial && p?.contoh && <span className="pg-badge pg-badge-contoh">Contoh</span>}
              {!p && <span className="pg-badge pg-badge-utama">Kasus utama</span>}
            </div>
            <small>
              {p
                ? `${p.produk} · Pengadaan lokal · ${
                    parsial
                      ? 'Belum dihitung'
                      : `${data.vendor.length} vendor · ${data.kriteria.length} kriteria`
                  }`
                : `Sumber: ${utama.sumber} · ${data.vendor.length} vendor · ${data.kriteria.length} kriteria`}
            </small>
          </div>
        </div>
        <div className="pg-actions">
          {p && (
            <span className="pg-sec-actions">
              <button
                type="button"
                className="pg-red icon"
                title={'Hapus ' + nama}
                aria-label={'Hapus ' + nama}
                onClick={() => {
                  setDirty(false)
                  pindah('hapus', p)
                }}
              >
                <Trash2 size={16} />
              </button>
              <button
                type="button"
                className="icon"
                title={'Ubah identitas ' + nama}
                aria-label={'Ubah identitas ' + nama}
                onClick={() => {
                  setDirty(false)
                  pindah('ubah', p)
                }}
              >
                <Pencil size={16} />
              </button>
            </span>
          )}
          <span className="pg-main-action">
            {dipilih ? (
              <b className="pg-ok">
                <Check size={15} />
                Aktif
              </b>
            ) : (
              <button
                type="button"
                aria-label={(parsial ? 'Lanjutkan ' : 'Buka ') + nama}
                className="pg-open-btn"
                onClick={() => {
                  setDirty(false)
                  if (parsial) pindah('atur', p)
                  else pilih(p)
                }}
              >
                {parsial ? 'Lanjutkan' : 'Buka'}
                <ArrowRight size={15} />
              </button>
            )}
          </span>
        </div>
      </div>
    )
  }

  return (
    <dialog
      ref={ref}
      className={'pg-modal ' + (mode === 'vendor' ? 'pg-wide' : '')}
      onCancel={(e) => {
        e.preventDefault()
        keluar()
      }}
      aria-labelledby="pg-judul"
    >
      <div className="pg-wrap">
        <div className="pg-heading">
          <div className="pg-heading-teks">
            <small>{subJudul}</small>
            <h2 id="pg-judul" tabIndex={-1}>
              {judul[mode]}
            </h2>
          </div>
          <button type="button" className="icon" aria-label="Tutup pengadaan" onClick={keluar}>
            <X size={20} />
          </button>
        </div>
        <div className="pg-content" ref={area}>
          {mode === 'daftar' && (
            <>
              <p>
                Pilih pengadaan mesin yang ingin dinilai. Penawaran vendor, kriteria, bobot langsung, dan
                perbandingan AHP setiap pengadaan tersimpan terpisah di browser ini.
              </p>
              {pesan && (
                <div role="status" className="sp-kabar">
                  <span>{pesan}</span>
                </div>
              )}
              <div className="pg-list">
                {item()}
                {semua.map(item)}
              </div>
              <div className="pg-example">
                <ClipboardList size={20} />
                <div>
                  <strong>
                    {adaContoh ? 'Contoh mi instan sudah ada di daftar' : 'Coba kasus mi instan'}
                  </strong>
                  <small>
                    {adaContoh
                      ? 'Gunakan tombol Buka pada kasus tersimpan, atau buat salinan baru tanpa menimpa contoh sebelumnya.'
                      : 'Mulai dengan 15 penawaran fiktif yang siap dihitung dan dapat diubah.'}
                  </small>
                </div>
                <button type="button" onClick={() => buat(true)} className="pg-link">
                  {adaContoh ? 'Buat contoh lain' : 'Gunakan contoh'} <ArrowRight size={15} />
                </button>
              </div>
            </>
          )}
          {(mode === 'atur' || mode === 'ubah') && <Identitas draf={draf} ubah={ubah} />}
          {mode === 'atur' && (
            <>
              <div className="pg-base">
                <b>Enam kriteria awal</b>
                <p>
                  Harga mesin 25%, kapasitas produksi 30%, konsumsi energi 15%, garansi 5%, biaya
                  perawatan 15%, dan dukungan teknis 10%.
                </p>
                <p>
                  Setelah dihitung pertama kali, Anda dapat menambah atau menghapus kriteria (3–15
                  kriteria), menyesuaikan poin bobot di Data Kriteria, serta mengubah penilaian
                  berpasangan di Pembobotan AHP.
                </p>
              </div>
              <label>
                Perbandingan AHP awal
                <select
                  value={draf.setara ? 'sama' : 'acuan'}
                  onChange={(e) => ubah({ setara: e.target.value === 'sama' })}
                >
                  <option value="acuan">Gunakan 15 perbandingan acuan Chitato</option>
                  <option value="sama">Semua kriteria setara</option>
                </select>
              </label>
              {draf.contoh && (
                <p>
                  Penawaran mi instan ini fiktif untuk latihan akademik. Periksa nilainya sebelum
                  menghitung.
                </p>
              )}
            </>
          )}
          {mode === 'vendor' && (
            <IsianVendor
              draf={draf}
              ubah={ubah}
              peringatan={gagal}
              mintaKonfirmasi={(k) => setKonfirm(k)}
              evaluasi={evaluasi}
              cekVendor={cekVendor}
              targetKosong={targetKosong}
              bersihTargetKosong={() => setTargetKosong(-1)}
            />
          )}
          {mode === 'hapus' && (
            <div className="sp-hapus-pesan">
              <p>
                Hapus pengadaan <strong>{draf.nama}</strong> ({draf.produk}) dari penyimpanan browser
                ini?
              </p>
              <p>
                Seluruh data lokal untuk pengadaan ini akan dihapus, termasuk penawaran vendor, kriteria,
                dan bobotnya. Kasus utama Chitato serta pengadaan lainnya tetap tersimpan utuh.
              </p>
            </div>
          )}
        </div>
        {konfirm && (
          <div className="sp-konfirm-inline pg-konfirm" role="region" aria-label="Konfirmasi tindakan">
            <span>{konfirm.pesan}</span>
            <div className="sp-aksi">
              <button type="button" className="outline" onClick={() => setKonfirm(null)}>
                {konfirm.labelBatal || 'Batal'}
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => {
                  const fn = konfirm.aksi
                  setKonfirm(null)
                  fn()
                }}
              >
                {konfirm.labelYa || 'Ya, lanjutkan'}
              </button>
            </div>
          </div>
        )}
        {error && (
          <div className="pg-error" role="alert">
            {error}
          </div>
        )}
        <div className="pg-foot">
          {mode === 'daftar' ? (
            <>
              <span>Simulasi akademik</span>
              <button type="button" className="btn" onClick={() => buat(false)}>
                <Plus size={18} />
                Pengadaan baru
              </button>
            </>
          ) : (
            <>
              <button type="button" className="pg-link" onClick={kembali}>
                {mode === 'vendor' ? 'Kembali' : 'Batal'}
              </button>
              {form && (
                <button type="button" className="outline" onClick={() => kirim('draf')}>
                  Simpan draf
                </button>
              )}
              {mode === 'hapus' ? (
                <button type="button" className="btn sp-hapus" onClick={() => kirim('hapus')}>
                  Ya, hapus
                </button>
              ) : (
                <button
                  type="button"
                  className="btn"
                  onClick={() =>
                    kirim(mode === 'atur' ? 'lanjut' : mode === 'vendor' ? 'aktif' : 'ubah')
                  }
                >
                  {mode === 'atur' ? 'Lanjut' : mode === 'vendor' ? 'Hitung & buka' : 'Simpan'}
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </dialog>
  )
}
