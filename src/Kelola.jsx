import React, { useState, useRef, useEffect } from 'react'
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  X,
  RotateCcw,
  ArrowLeft,
  ArrowRight,
  Check,
  AlertCircle,
} from 'lucide-react'
import { Panel, Tabel, Weight, Sumber, useSPK, f, pct, skor } from './ui'
import { bacaSimulasi, tulisSimulasi, terapkan, angka, baru } from './simulasi.js'
import { hitungAHP } from './ahp.js'
import './kelola.css'

export function useSimulasi(asli) {
  const [model, set] = useState(() => {
    const awal = bacaSimulasi(asli)
    return { ...awal, sumberAwal: asli.sumber }
  })
  const [pesan, kabar] = useState('')
  function simpan(aksi, info) {
    if (aksi.tipe === 'reset') {
      tulisSimulasi(null)
      set({ ...asli, sumberAwal: asli.sumber })
      kabar('Simulasi lokal dihapus. Data awal (' + asli.sumber + ') telah dipulihkan.')
      return asli
    }
    const berikut = terapkan(model.data, aksi)
    tulisSimulasi(berikut.data)
    set({ ...berikut, lokal: true, sumber: 'Simulasi lokal', sumberAwal: asli.sumber })
    kabar(info || 'Tersimpan di browser ini. Hasil empat metode sudah diperbarui.')
    return berikut
  }
  useEffect(() => {
    if (!pesan) return
    const id = setTimeout(() => kabar(''), 5500)
    return () => clearTimeout(id)
  }, [pesan, model])
  return { model, simpan, pesan, tutupPesan: () => kabar('') }
}

function DialogReset({ sumberAwal, tutup, konfirmasi }) {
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
    <dialog className="sp-dialog sp-dialog-kecil" ref={ref} onCancel={tutup} aria-labelledby="sp-reset-judul">
      <form onSubmit={jalankan}>
        <div className="sp-head">
          <div className="sp-baris">
            <h2 id="sp-reset-judul">Pulihkan data awal?</h2>
            <button type="button" className="icon" aria-label="Tutup dialog" onClick={tutup}>
              <X size={20} />
            </button>
          </div>
        </div>
        <div className="sp-isi">
          <p>
            Seluruh perubahan simulasi yang tersimpan di browser ini (vendor, kriteria, bobot langsung,
            dan perbandingan AHP) akan hilang dan dikembalikan ke dataset awal (<b>{sumberAwal}</b>).
          </p>
          <p className="fine">
            Hanya kunci simulasi proyek ini yang dihapus. Penyimpanan lain di browser tidak berubah.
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
            Ya, pulihkan data awal
          </button>
        </div>
      </form>
    </dialog>
  )
}

export function InfoSimulasi() {
  const { data, lokal, rusak, pesan, simpan, sumberAwal, sumber, tutupPesan } = useSPK()
  const [tanyaReset, setTanyaReset] = useState(false)
  const pemicuRef = useRef(null)
  function tutupDialog() {
    setTanyaReset(false)
    requestAnimationFrame(() => pemicuRef.current?.focus())
  }
  return (
    <>
      {!lokal && !rusak && (
        <div className="sp-mobile-id">
          <strong>{data.kasus}</strong>
          <Sumber sumber={sumber} />
        </div>
      )}
      {(lokal || rusak) && (
        <div className={'sp-info ' + (rusak ? 'sp-info-rusak' : '')}>
          <div className="sp-info-teks">
            <div className="sp-info-head">
              <strong className="sp-info-kasus">{data.kasus}</strong>
              <Sumber sumber={sumber} cls="sp-mobile-only" />
            </div>
            <span>
              {rusak
                ? 'Penyimpanan lokal tidak terbaca. Data awal sedang digunakan.'
                : 'Simulasi tersimpan di browser ini.'}
            </span>
          </div>
          <button
            ref={pemicuRef}
            type="button"
            className="sp-reset-btn"
            onClick={() => setTanyaReset(true)}
          >
            <RotateCcw size={15} />
            Pulihkan data awal
          </button>
        </div>
      )}
      {pesan && (
        <div className="sp-kabar" role="status" aria-live="polite">
          <span>{pesan}</span>
          {tutupPesan && (
            <button type="button" className="icon sp-kabar-x" aria-label="Tutup pemberitahuan" onClick={tutupPesan}>
              <X size={16} />
            </button>
          )}
        </div>
      )}
      {tanyaReset && (
        <DialogReset
          sumberAwal={sumberAwal || sumber}
          tutup={tutupDialog}
          konfirmasi={() => simpan({ tipe: 'reset' })}
        />
      )}
    </>
  )
}

const tampak = (x) =>
  typeof x === 'number'
    ? x.toLocaleString('id-ID', {
        useGrouping: false,
        maximumSignificantDigits: Math.max(15, Number.isInteger(x) ? 16 : 15),
      })
    : x

function Isian({
  fieldId,
  label,
  sublabel,
  value,
  onChange,
  teks = false,
  batas = 60,
  kunci = false,
  placeholder,
  bantuan,
  error,
}) {
  const errId = fieldId ? fieldId + '-err' : undefined
  const hintId = fieldId && bantuan ? fieldId + '-hint' : undefined
  const desc = [errId && error ? errId : null, hintId].filter(Boolean).join(' ') || undefined
  return (
    <div className={'sp-field ' + (error ? 'sp-field-err' : '')}>
      <label htmlFor={fieldId}>
        <span className="sp-label-row">
          <span>{label}</span>
          {sublabel && <small className="sp-sublabel">{sublabel}</small>}
        </span>
      </label>
      <input
        id={fieldId}
        data-field={fieldId}
        type="text"
        maxLength={batas}
        value={tampak(value) ?? ''}
        readOnly={kunci}
        placeholder={placeholder}
        inputMode={teks ? 'text' : 'decimal'}
        aria-invalid={Boolean(error)}
        aria-describedby={desc}
        onChange={(e) => onChange(e.target.value)}
      />
      {bantuan && !error && (
        <small id={hintId} className="sp-hint">
          {bantuan}
        </small>
      )}
      {error && (
        <small id={errId} className="sp-err-teks" role="alert">
          {error}
        </small>
      )}
    </div>
  )
}

function infoInputKriteria(k, raw) {
  const isRp = k.kode === 'C01' || k.kode === 'C05' || k.satuan === 'Rp' || k.satuan?.startsWith('Rp/')
  const teks = String(raw ?? '').trim()
  if (isRp) {
    const contoh = k.kode === 'C05' ? '15000000' : '450000000'
    if (!teks) return { placeholder: 'Contoh: ' + contoh, bantuan: 'Masukkan angka rupiah penuh tanpa titik ribuan, contoh ' + contoh + '.' }
    const n = angka(raw)
    if (Number.isFinite(n) && n > 0) {
      const rp = 'Rp' + (Number.isInteger(n) ? n.toLocaleString('id-ID') : f(n))
      const ekor = k.kode === 'C05' ? ' per tahun' : k.satuan?.startsWith('Rp/') ? ' ' + k.satuan.slice(2) : ''
      return { placeholder: 'Contoh: ' + contoh, bantuan: 'Pratinjau: ' + rp + ekor }
    }
    return { placeholder: 'Contoh: ' + contoh, bantuan: 'Gunakan angka penuh tanpa titik ribuan, contoh ' + contoh + '.' }
  }
  if (k.kode === 'C02') return { placeholder: 'Contoh: 5000', bantuan: 'Bilangan bulat positif (kemasan/jam).' }
  if (k.kode === 'C03') return { placeholder: 'Contoh: 0,8', bantuan: 'Boleh memakai koma atau titik desimal.' }
  if (k.kode === 'C04') return { placeholder: 'Contoh: 48', bantuan: 'Bilangan bulat positif (bulan).' }
  if (k.kode === 'C06') return { placeholder: 'Contoh: 4,5', bantuan: 'Rentang skor 1 sampai 5 (boleh desimal).' }
  return { placeholder: 'Contoh: 10', bantuan: 'Angka positif dalam satuan ' + k.satuan + '.' }
}

function artiPasangan(p, namaKiri, namaKanan) {
  const a = p.pembilang,
    b = p.penyebut
  if (!a || !b) return 'Belum dipilih · Pilih salah satu intensitas kepentingan.'
  if (a === 1 && b === 1)
    return `${namaKiri} (${p.kiri}) sama penting dengan ${namaKanan} (${p.kanan}). Kebalikan ${p.kanan}:${p.kiri} = 1.`
  if (a > 1)
    return `${namaKiri} (${p.kiri}) ${a} kali lebih penting daripada ${namaKanan} (${p.kanan}). Kebalikan ${p.kanan}:${p.kiri} = 1/${a}.`
  return `${namaKanan} (${p.kanan}) ${b} kali lebih penting daripada ${namaKiri} (${p.kiri}). Kebalikan ${p.kanan}:${p.kiri} = ${b}.`
}

function Pasangan({ daftar, ubah, kriteria, errors = {}, clearFieldError }) {
  const nama = (id) => kriteria.find((k) => k.kode === id)?.nama || id
  const opsi = Array.from({ length: 17 }, (_, i) => (i < 8 ? [1, 9 - i] : [i - 7, 1]))
  return (
    <div className="sp-pasang">
      <p className="sp-ket">
        Pilih kriteria yang lebih penting beserta intensitasnya (skala Saaty 1/9 sampai 9). Contoh: nilai{' '}
        <b>1/2</b> pada C01 dibanding C02 berarti <b>C02 dua kali lebih penting daripada C01</b>. Nilai
        kebalikan matriks diisi otomatis.
      </p>
      {daftar.map((p, i) => {
        const nkiri = nama(p.kiri),
          nkanan = nama(p.kanan)
        const fId = 'ahp-' + p.kiri + '-' + p.kanan
        const err = errors[fId]
        return (
          <div key={p.kiri + p.kanan} className={'sp-pasang-item ' + (err ? 'sp-field-err' : '')}>
            <div className="sp-pasang-baris">
              <label htmlFor={fId} className="sp-pasang-judul">
                <span>
                  <b>{p.kiri}</b> · {nkiri}
                </span>
                <small>dibandingkan dengan</small>
                <span>
                  <b>{p.kanan}</b> · {nkanan}
                </span>
              </label>
              <select
                id={fId}
                data-field={fId}
                aria-label={p.kiri + ' ' + nkiri + ' dibanding ' + p.kanan + ' ' + nkanan}
                aria-invalid={Boolean(err)}
                value={p.pembilang ? p.pembilang + '/' + p.penyebut : ''}
                onChange={(e) => {
                  const [pembilang, penyebut] = e.target.value.split('/').map(Number)
                  ubah(daftar.map((x, j) => (i === j ? { ...x, pembilang, penyebut } : x)))
                  clearFieldError?.(fId)
                }}
              >
                <option disabled value="">
                  Pilih penilaian…
                </option>
                {opsi.map(([a, b]) => (
                  <option key={a + '/' + b} value={a + '/' + b}>
                    {a === b
                      ? '1 · Setara (' + p.kiri + ' = ' + p.kanan + ')'
                      : a > b
                        ? a + ' · ' + p.kiri + ' (' + nkiri + ') ' + a + '× lebih penting'
                        : '1/' + b + ' · ' + p.kanan + ' (' + nkanan + ') ' + b + '× lebih penting'}
                  </option>
                ))}
              </select>
            </div>
            <small className="sp-pasang-arti">{artiPasangan(p, nkiri, nkanan)}</small>
            {err && (
              <small className="sp-err-teks" role="alert">
                {err}
              </small>
            )}
          </div>
        )
      })}
    </div>
  )
}

function hitungStatusAHP(kriteria, ahp, pasanganAktif) {
  const daftarCek = pasanganAktif || ahp
  const terisi = daftarCek.filter((p) => p.pembilang && p.penyebut).length
  const total = daftarCek.length
  if (terisi < total) {
    return { status: 'belum', terisi, total }
  }
  try {
    const h = hitungAHP({ kriteria, ahp })
    return { status: h.cr <= 0.1 ? 'konsisten' : 'revisi', terisi, total, h }
  } catch (e) {
    return { status: 'gagal', terisi, total, pesan: e.message }
  }
}

function BarKonsistensiRingkas({ info }) {
  if (!info) return null
  if (info.status === 'belum') {
    return (
      <div className="sp-cr-bar sp-cr-tunggu" role="status" aria-live="polite">
        <b>Lengkapi pasangan</b>
        <span>
          {info.terisi} dari {info.total} pasangan terisi · Batas CR 0,10
        </span>
      </div>
    )
  }
  if (info.status === 'gagal') {
    return (
      <div className="sp-cr-bar sp-buruk" role="status" aria-live="polite">
        <b>Perlu revisi</b>
        <span>{info.pesan}</span>
      </div>
    )
  }
  const { h } = info
  const baik = info.status === 'konsisten'
  return (
    <div className={'sp-cr-bar ' + (baik ? 'sp-cr-baik' : 'sp-buruk')} role="status" aria-live="polite">
      <b>
        CR {skor(h.cr)} · {baik ? 'Konsisten' : 'Perlu revisi'}
      </b>
      <span>
        RI {f(h.ri)} · Batas CR 0,10
      </span>
    </div>
  )
}

function DetailKonsistensi({ kriteria, info }) {
  if (!info || info.status === 'belum') {
    return (
      <div className="sp-cr sp-cr-tunggu">
        <b>Status: Lengkapi pasangan ({info?.terisi ?? 0} dari {info?.total ?? 0} terisi)</b>
        <p>Pratinjau CR dan bobot AHP akan dihitung otomatis setelah seluruh pasangan dipilih.</p>
      </div>
    )
  }
  if (info.status === 'gagal') {
    return (
      <div className="sp-cr sp-buruk">
        <b>Perhitungan belum konvergen</b>
        <p>{info.pesan}</p>
      </div>
    )
  }
  const { h } = info
  const baik = info.status === 'konsisten'
  return (
    <div className={'sp-cr ' + (baik ? '' : 'sp-buruk')}>
      <b>
        CR {skor(h.cr)} · {baik ? 'Konsisten' : 'Perlu revisi'} (batas 0,10 · RI {f(h.ri)})
      </b>
      {!baik && (
        <p>
          Penilaian belum dapat disimpan karena CR melebihi 0,10. Sesuaikan perbandingan yang saling
          bertentangan pada daftar di bawah hingga CR ≤ 0,10.
        </p>
      )}
      <p>
        Bobot AHP pratinjau: {kriteria.map((k, i) => (k.kode || '') + ' ' + pct(h.bobot[i])).join(' · ')}
      </p>
    </div>
  )
}

function KontrolSetara({ daftar, ubah, labelTombol }) {
  const [tanya, setTanya] = useState(false)
  const [sebelumnya, setSebelumnya] = useState(null)
  const adaNonSetara = daftar.some((p) => p.pembilang && p.penyebut && (p.pembilang !== 1 || p.penyebut !== 1))
  const semuaSetara = daftar.length > 0 && daftar.every((p) => p.pembilang === 1 && p.penyebut === 1)

  function klikSetara() {
    if (adaNonSetara) {
      setTanya(true)
      return
    }
    setSebelumnya(structuredClone(daftar))
    ubah(daftar.map((p) => ({ ...p, pembilang: 1, penyebut: 1 })))
  }
  function setujuTimpa() {
    setSebelumnya(structuredClone(daftar))
    ubah(daftar.map((p) => ({ ...p, pembilang: 1, penyebut: 1 })))
    setTanya(false)
  }
  function urungkan() {
    if (!sebelumnya) return
    ubah(sebelumnya)
    setSebelumnya(null)
    setTanya(false)
  }
  return (
    <div className="sp-setara-box">
      {!tanya ? (
        <div className="sp-aksi">
          <button type="button" className="outline" disabled={semuaSetara} onClick={klikSetara}>
            {labelTombol}
          </button>
          {sebelumnya && (
            <button type="button" className="outline" onClick={urungkan}>
              <RotateCcw size={14} />
              Urungkan penyetaraan
            </button>
          )}
        </div>
      ) : (
        <div className="sp-konfirm-inline" role="region" aria-label="Konfirmasi penyetaraan pasangan">
          <span>Timpa penilaian yang sudah dipilih menjadi setara (1) semua?</span>
          <div className="sp-aksi">
            <button type="button" className="outline" onClick={() => setTanya(false)}>
              Batal
            </button>
            <button type="button" className="btn" onClick={setujuTimpa}>
              Ya, setarakan
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

const normNama = (s) => String(s ?? '').trim().replace(/\s+/g, ' ').toLowerCase()
const positifAman = (x) => Number.isFinite(x) && x > 0 && x <= Number.MAX_SAFE_INTEGER

function validasiFormVendor(isi, vendor, kriteria, kodeEdit) {
  const err = {}
  const id = kodeEdit || baru(vendor, 'A')
  const namaTrim = String(isi.nama ?? '').trim()
  const labelV = namaTrim ? `${namaTrim} (${id})` : `Vendor ${id}`
  if (!namaTrim || String(isi.nama ?? '').length > 60) {
    err['vendor-nama'] = `Nama untuk ${id} wajib diisi (maksimal 60 karakter).`
  } else if (
    vendor.some((v) => v.kode !== kodeEdit && normNama(v.nama) === normNama(namaTrim))
  ) {
    err['vendor-nama'] = `Nama "${namaTrim}" sudah digunakan oleh vendor lain.`
  }
  kriteria.forEach((k, i) => {
    const raw = String(isi.x[i] ?? '').trim()
    const val = angka(isi.x[i])
    const key = 'vendor-x-' + k.kode
    if (!raw) {
      err[key] = `${labelV} · ${k.nama} (${k.kode}) wajib diisi.`
    } else if (!positifAman(val)) {
      err[key] = `${labelV} · ${k.nama} (${k.kode}) harus berupa angka positif tanpa pemisah ribuan.`
    } else if (['C01', 'C02', 'C04', 'C05'].includes(k.kode) && !Number.isSafeInteger(val)) {
      err[key] = `${labelV} · ${k.nama} (${k.kode}) harus berupa bilangan bulat positif tanpa titik ribuan.`
    } else if (k.kode === 'C06' && (val < 1 || val > 5)) {
      err[key] = `${labelV} · Skor ${k.nama} (${k.kode}) harus berada di antara 1 dan 5.`
    }
  })
  return err
}

function validasiIdentitasKriteria(isi, kriteria, id, kodeEdit) {
  const err = {}
  const namaTrim = String(isi.nama ?? '').trim()
  const labelK = namaTrim ? `${namaTrim} (${id})` : `Kriteria ${id}`
  if (!namaTrim || String(isi.nama ?? '').length > 60) {
    err['krit-nama'] = `Nama untuk ${id} wajib diisi (maksimal 60 karakter).`
  } else if (
    kriteria.some((k) => k.kode !== kodeEdit && normNama(k.nama) === normNama(namaTrim))
  ) {
    err['krit-nama'] = `Nama kriteria "${namaTrim}" sudah digunakan.`
  }
  const satTrim = String(isi.satuan ?? '').trim()
  if (!satTrim || String(isi.satuan ?? '').length > 35) {
    err['krit-satuan'] = `Satuan untuk ${labelK} wajib diisi (maksimal 35 karakter).`
  }
  if (!['Benefit', 'Cost'].includes(isi.atribut)) {
    err['krit-atribut'] = `Pilih jenis atribut untuk ${labelK}.`
  }
  const rawPoin = String(isi.poin ?? '').trim()
  const valPoin = angka(isi.poin)
  if (!rawPoin) {
    err['krit-poin'] = `Poin bobot langsung untuk ${labelK} wajib diisi.`
  } else if (!positifAman(valPoin)) {
    err['krit-poin'] = `Poin bobot langsung untuk ${labelK} harus berupa angka positif.`
  }
  return err
}

function validasiNilaiVendorKriteria(isi, vendor, id) {
  const err = {}
  const namaK = String(isi.nama ?? '').trim() || id
  for (const v of vendor) {
    const raw = String(isi.nilai[v.kode] ?? '').trim()
    const val = angka(isi.nilai[v.kode])
    const key = 'nilai-' + v.kode
    if (!raw) {
      err[key] = `${v.nama} (${v.kode}) · Nilai ${namaK} wajib diisi.`
    } else if (!positifAman(val)) {
      err[key] = `${v.nama} (${v.kode}) · Nilai ${namaK} harus berupa angka positif tanpa pemisah ribuan.`
    } else if (['C01', 'C02', 'C04', 'C05'].includes(id) && !Number.isSafeInteger(val)) {
      err[key] = `${v.nama} (${v.kode}) · Nilai ${namaK} harus berupa bilangan bulat positif.`
    } else if (id === 'C06' && (val < 1 || val > 5)) {
      err[key] = `${v.nama} (${v.kode}) · Skor ${namaK} harus berada di antara 1 dan 5.`
    }
  }
  return err
}

function validasiPasanganList(daftar) {
  const err = {}
  for (const p of daftar) {
    if (!p.pembilang || !p.penyebut) {
      err['ahp-' + p.kiri + '-' + p.kanan] = `Pilih penilaian perbandingan antara ${p.kiri} dan ${p.kanan}.`
    }
  }
  return err
}

function validasiBobotLangsung(isi, kriteria) {
  const err = {}
  for (const k of kriteria) {
    const raw = String(isi[k.kode] ?? '').trim()
    const val = angka(isi[k.kode])
    const key = 'bobot-' + k.kode
    if (!raw) {
      err[key] = `Poin untuk ${k.nama} (${k.kode}) wajib diisi.`
    } else if (!positifAman(val)) {
      err[key] = `Poin untuk ${k.nama} (${k.kode}) harus berupa angka positif.`
    }
  }
  return err
}

function fokusFieldPertama(formEl, errObj) {
  const firstKey = Object.keys(errObj)[0]
  if (!firstKey || !formEl) return
  requestAnimationFrame(() => {
    const el = formEl.querySelector(`[data-field="${firstKey}"]`)
    if (el) {
      el.scrollIntoView({ block: 'center', behavior: 'smooth' })
      el.focus()
    }
  })
}

function Dialog({ aksi, tutup, selesai }) {
  const { tipe, kode } = aksi
  const { data, kriteria, vendor, simpan } = useSPK()
  const ref = useRef()
  const formRef = useRef()
  const isiRef = useRef()
  const j = kriteria.findIndex((k) => k.kode === kode)
  const v = vendor.find((v) => v.kode === kode)
  const k = kriteria[j]
  const tambah = !kode
  const idVendor = kode || baru(vendor, 'A')
  const idKrit = kode || baru(kriteria, 'C')
  const hapus = tipe.startsWith('hapus')
  const [step, setStep] = useState(0)
  const [error, gagal] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [isi, set] = useState(() => {
    if (tipe === 'vendor') return v ? structuredClone(v) : { nama: '', x: kriteria.map(() => '') }
    if (tipe === 'kriteria')
      return {
        ...(k ? structuredClone(k) : { nama: '', satuan: '', poin: '', atribut: 'Benefit' }),
        nilai: Object.fromEntries(vendor.map((x) => [x.kode, x.x[j] ?? ''])),
        pasangan: kriteria.map((x) => ({ kiri: x.kode, kanan: idKrit })),
      }
    if (tipe === 'bobot') return Object.fromEntries(kriteria.map((x) => [x.kode, x.poin]))
    if (tipe === 'ahp') return structuredClone(data.ahp)
    return {}
  })

  const langkahKriteria = tambah
    ? ['Identitas', 'Nilai vendor', 'Perbandingan AHP']
    : ['Identitas', 'Nilai vendor']

  const judul = {
    vendor: tambah ? 'Tambah vendor · ' + idVendor : 'Ubah vendor · ' + kode,
    kriteria: tambah ? 'Tambah kriteria · ' + idKrit : 'Ubah kriteria · ' + kode,
    ahp: 'Perbandingan berpasangan AHP',
    bobot: 'Pengaturan bobot langsung',
    hapusKriteria: 'Hapus kriteria?',
    hapusVendor: 'Hapus vendor?',
  }[tipe]

  useEffect(() => {
    ref.current?.showModal()
  }, [])

  function hapusErrorField(key) {
    gagal('')
    if (fieldErrors[key]) {
      const salin = { ...fieldErrors }
      delete salin[key]
      setFieldErrors(salin)
    }
  }

  function pindahLangkah(targetStep) {
    if (targetStep < step) {
      setFieldErrors({})
      gagal('')
      setStep(targetStep)
      requestAnimationFrame(() => isiRef.current?.scrollTo({ top: 0 }))
      return
    }
    if (step === 0) {
      const err1 = validasiIdentitasKriteria(isi, kriteria, idKrit, kode)
      if (Object.keys(err1).length) {
        setFieldErrors(err1)
        gagal('Periksa bagian Identitas kriteria yang ditandai di bawah.')
        fokusFieldPertama(formRef.current, err1)
        return
      }
    }
    if (step === 1 || (targetStep === 2 && step <= 1)) {
      const err1 = validasiIdentitasKriteria(isi, kriteria, idKrit, kode)
      if (Object.keys(err1).length) {
        setStep(0)
        setFieldErrors(err1)
        gagal('Periksa bagian Identitas kriteria yang ditandai.')
        fokusFieldPertama(formRef.current, err1)
        return
      }
      if (targetStep >= 2) {
        const err2 = validasiNilaiVendorKriteria(isi, vendor, idKrit)
        if (Object.keys(err2).length) {
          setStep(1)
          setFieldErrors(err2)
          gagal('Lengkapi nilai seluruh vendor dengan angka positif sebelum lanjut ke perbandingan AHP.')
          fokusFieldPertama(formRef.current, err2)
          return
        }
      }
    }
    setFieldErrors({})
    gagal('')
    setStep(targetStep)
    requestAnimationFrame(() => isiRef.current?.scrollTo({ top: 0 }))
  }

  function kirim(e) {
    e.preventDefault()
    // Pada Tambah kriteria langkah antara (0 atau 1), Enter hanya melangkah ke bagian berikutnya.
    if (tipe === 'kriteria' && tambah && step < 2) {
      pindahLangkah(step + 1)
      return
    }
    if (tipe === 'vendor') {
      const errV = validasiFormVendor(isi, vendor, kriteria, kode)
      if (Object.keys(errV).length) {
        setFieldErrors(errV)
        gagal(Object.values(errV)[0])
        fokusFieldPertama(formRef.current, errV)
        return
      }
    }
    if (tipe === 'kriteria') {
      const err1 = validasiIdentitasKriteria(isi, kriteria, idKrit, kode)
      if (Object.keys(err1).length) {
        setStep(0)
        setFieldErrors(err1)
        gagal(Object.values(err1)[0])
        fokusFieldPertama(formRef.current, err1)
        return
      }
      const err2 = validasiNilaiVendorKriteria(isi, vendor, idKrit)
      if (Object.keys(err2).length) {
        setStep(1)
        setFieldErrors(err2)
        gagal(Object.values(err2)[0])
        fokusFieldPertama(formRef.current, err2)
        return
      }
      if (tambah) {
        const err3 = validasiPasanganList(isi.pasangan)
        if (Object.keys(err3).length) {
          setStep(2)
          setFieldErrors(err3)
          gagal('Lengkapi seluruh pasangan perbandingan AHP untuk kriteria ' + idKrit + '.')
          fokusFieldPertama(formRef.current, err3)
          return
        }
      }
    }
    if (tipe === 'bobot') {
      const errB = validasiBobotLangsung(isi, kriteria)
      if (Object.keys(errB).length) {
        setFieldErrors(errB)
        gagal(Object.values(errB)[0])
        fokusFieldPertama(formRef.current, errB)
        return
      }
    }
    if (tipe === 'ahp') {
      const errA = validasiPasanganList(isi)
      if (Object.keys(errA).length) {
        setFieldErrors(errA)
        gagal('Lengkapi seluruh pasangan perbandingan AHP.')
        fokusFieldPertama(formRef.current, errA)
        return
      }
    }
    try {
      let pesanSukses = 'Tersimpan di browser ini. Hasil empat metode sudah diperbarui.'
      let kodeHasil = kode
      if (tipe === 'vendor') {
        kodeHasil = idVendor
        pesanSukses = tambah
          ? `${isi.nama.trim()} (${idVendor}) ditambahkan. Hasil empat metode sudah diperbarui.`
          : `${isi.nama.trim()} (${kode}) diperbarui. Hasil empat metode sudah diperbarui.`
      } else if (tipe === 'kriteria') {
        kodeHasil = idKrit
        pesanSukses = tambah
          ? `Kriteria ${isi.nama.trim()} (${idKrit}) ditambahkan. Hasil empat metode sudah diperbarui.`
          : `Kriteria ${isi.nama.trim()} (${kode}) diperbarui. Hasil empat metode sudah diperbarui.`
      } else if (tipe === 'hapusVendor' && v) {
        pesanSukses = `${v.nama} (${kode}) dihapus dari simulasi. Hasil empat metode sudah diperbarui.`
      } else if (tipe === 'hapusKriteria' && k) {
        pesanSukses = `Kriteria ${k.nama} (${kode}) dihapus dari simulasi. Hasil empat metode sudah diperbarui.`
      } else if (tipe === 'bobot') {
        pesanSukses = 'Bobot langsung diperbarui untuk SAW, WP, dan TOPSIS.'
      } else if (tipe === 'ahp') {
        pesanSukses = 'Perbandingan AHP diperbarui untuk AHP-TOPSIS.'
      }
      simpan({ ...aksi, isi }, pesanSukses)
      selesai?.(kodeHasil, tipe)
      tutup()
    } catch (err) {
      gagal(err.message)
    }
  }

  const ganti = (key, value) => set({ ...isi, [key]: value })

  // Perhitungan ringkasan bobot langsung yang aman dari NaN / Infinity
  const nilaiBobot =
    tipe === 'bobot'
      ? kriteria.map((x) => {
          const raw = String(isi[x.kode] ?? '').trim()
          const n = raw ? angka(isi[x.kode]) : NaN
          return { kode: x.kode, valid: positifAman(n), n: positifAman(n) ? n : 0 }
        })
      : []
  const semuaBobotValid = tipe === 'bobot' && nilaiBobot.every((b) => b.valid)
  const totalPoin = semuaBobotValid ? nilaiBobot.reduce((s, b) => s + b.n, 0) : 0
  const totalPresisi =
    semuaBobotValid && totalPoin > 0
      ? nilaiBobot.reduce((s, b) => s + b.n / totalPoin, 0)
      : 0
  const totalTampilan =
    semuaBobotValid && totalPoin > 0
      ? nilaiBobot.reduce((s, b) => s + Math.round((b.n / totalPoin) * 10000) / 100, 0)
      : 0
  const selisihPembulatan = semuaBobotValid && Math.abs(totalTampilan - 100) >= 0.005

  // Penghitung nilai vendor valid pada kriteria
  const vendorTerisiValid =
    tipe === 'kriteria'
      ? vendor.filter((x) => {
          const raw = String(isi.nilai?.[x.kode] ?? '').trim()
          if (!raw) return false
          const val = angka(raw)
          if (!positifAman(val)) return false
          if (['C01', 'C02', 'C04', 'C05'].includes(idKrit) && !Number.isSafeInteger(val)) return false
          if (idKrit === 'C06' && (val < 1 || val > 5)) return false
          return true
        }).length
      : 0

  // Status AHP live untuk modal AHP maupun langkah 3 Tambah Kriteria
  const kriteriaAHPAktif =
    tipe === 'kriteria' && tambah
      ? [...kriteria, { ...isi, kode: idKrit, nama: (isi.nama || '').trim() || idKrit }]
      : kriteria
  const infoAHP =
    tipe === 'ahp'
      ? hitungStatusAHP(kriteria, isi, isi)
      : tipe === 'kriteria' && tambah && step === 2
        ? hitungStatusAHP(kriteriaAHPAktif, [...data.ahp, ...isi.pasangan], isi.pasangan)
        : null

  const satuanBerubah =
    tipe === 'kriteria' &&
    !tambah &&
    k &&
    !/^C0[1-6]$/.test(idKrit) &&
    String(isi.satuan ?? '').trim() &&
    String(isi.satuan ?? '').trim() !== k.satuan

  return (
    <dialog
      className={'sp-dialog ' + (hapus ? 'sp-dialog-kecil' : '')}
      ref={ref}
      onCancel={tutup}
      aria-labelledby="sp-judul"
    >
      <form ref={formRef} noValidate onSubmit={kirim}>
        <div className="sp-head">
          <div className="sp-baris">
            <h2 id="sp-judul">{judul}</h2>
            <button type="button" className="icon" aria-label="Tutup dialog" onClick={tutup}>
              <X size={20} />
            </button>
          </div>
          {tipe === 'kriteria' && (
            <div className="sp-steps" role="tablist" aria-label="Tahapan pengisian kriteria">
              {langkahKriteria.map((namaLangkah, idx) => (
                <button
                  key={namaLangkah}
                  type="button"
                  role="tab"
                  aria-selected={step === idx}
                  className={'sp-step-btn ' + (step === idx ? 'aktif' : idx < step ? 'selesai' : '')}
                  onClick={() => pindahLangkah(idx)}
                >
                  <span className="sp-step-no">{idx < step ? <Check size={13} /> : idx + 1}</span>
                  <span>{namaLangkah}</span>
                </button>
              ))}
            </div>
          )}
          {(tipe === 'ahp' || (tipe === 'kriteria' && tambah && step === 2)) && (
            <BarKonsistensiRingkas info={infoAHP} />
          )}
        </div>

        <div className="sp-isi" ref={isiRef}>
          {tipe === 'vendor' && (
            <>
              <div className="sp-meta-bar">
                <span>
                  Kode vendor: <b>{idVendor}</b> {tambah ? '(otomatis)' : '(tetap)'}
                </span>
                <span>{kriteria.length} kriteria penilaian</span>
              </div>
              <Isian
                fieldId="vendor-nama"
                label="Nama vendor"
                sublabel={'Kode ' + idVendor}
                teks
                placeholder="Contoh: Vendor P"
                value={isi.nama}
                error={fieldErrors['vendor-nama']}
                onChange={(x) => {
                  ganti('nama', x)
                  hapusErrorField('vendor-nama')
                }}
              />
              <div className="sp-grid">
                {kriteria.map((x, i) => {
                  const fId = 'vendor-x-' + x.kode
                  const info = infoInputKriteria(x, isi.x[i])
                  return (
                    <Isian
                      key={x.kode}
                      fieldId={fId}
                      label={x.kode + ' · ' + x.nama}
                      sublabel={x.satuan}
                      placeholder={info.placeholder}
                      bantuan={info.bantuan}
                      value={isi.x[i]}
                      error={fieldErrors[fId]}
                      onChange={(y) => {
                        ganti(
                          'x',
                          isi.x.map((z, l) => (i === l ? y : z)),
                        )
                        hapusErrorField(fId)
                      }}
                    />
                  )
                })}
              </div>
            </>
          )}

          {tipe === 'kriteria' && step === 0 && (
            <>
              <div className="sp-meta-bar">
                <span>
                  Kode kriteria: <b>{idKrit}</b> {tambah ? '(otomatis)' : '(tetap)'}
                </span>
                <span>
                  Langkah 1 dari {langkahKriteria.length} · Identitas
                </span>
              </div>
              <div className="sp-grid">
                <Isian
                  fieldId="krit-nama"
                  label="Nama kriteria"
                  sublabel={'Kode ' + idKrit}
                  teks
                  placeholder="Contoh: Waktu respons"
                  value={isi.nama}
                  error={fieldErrors['krit-nama']}
                  onChange={(x) => {
                    ganti('nama', x)
                    hapusErrorField('krit-nama')
                  }}
                />
                <Isian
                  fieldId="krit-satuan"
                  label="Satuan pengukuran"
                  sublabel={/^C0[1-6]$/.test(idKrit) ? 'Dikunci' : 'Maks. 35 karakter'}
                  teks
                  batas={35}
                  placeholder="Contoh: jam"
                  bantuan={
                    /^C0[1-6]$/.test(idKrit)
                      ? 'Satuan enam kriteria awal dikunci agar makna angka rupiah dan skor tetap konsisten.'
                      : 'Contoh satuan: jam, bulan, unit/jam, %.'
                  }
                  value={isi.satuan}
                  kunci={/^C0[1-6]$/.test(idKrit)}
                  error={fieldErrors['krit-satuan']}
                  onChange={(x) => {
                    ganti('satuan', x)
                    hapusErrorField('krit-satuan')
                  }}
                />
                <div className={'sp-field ' + (fieldErrors['krit-atribut'] ? 'sp-field-err' : '')}>
                  <label htmlFor="krit-atribut">
                    <span className="sp-label-row">
                      <span>Jenis kriteria</span>
                      <small className="sp-sublabel">Arah optimasi</small>
                    </span>
                  </label>
                  <select
                    id="krit-atribut"
                    data-field="krit-atribut"
                    value={isi.atribut}
                    onChange={(e) => {
                      ganti('atribut', e.target.value)
                      hapusErrorField('krit-atribut')
                    }}
                  >
                    <option value="Benefit">Benefit · Semakin besar semakin baik</option>
                    <option value="Cost">Cost · Semakin kecil semakin baik</option>
                  </select>
                  <small className="sp-hint">
                    Cost: semakin kecil semakin baik (contoh: waktu respons dalam jam biasanya Cost).
                    Benefit: semakin besar semakin baik.
                  </small>
                </div>
                <Isian
                  fieldId="krit-poin"
                  label="Poin bobot langsung"
                  sublabel="SAW, WP, TOPSIS"
                  placeholder="Contoh: 10"
                  bantuan="Angka positif; akan dinormalisasi bersama poin kriteria lain menjadi 100%."
                  value={isi.poin}
                  error={fieldErrors['krit-poin']}
                  onChange={(x) => {
                    ganti('poin', x)
                    hapusErrorField('krit-poin')
                  }}
                />
              </div>
              {satuanBerubah && (
                <div className="sp-peringatan" role="status">
                  <AlertCircle size={17} />
                  <span>
                    Satuan diubah dari <b>{k.satuan}</b> menjadi <b>{isi.satuan.trim()}</b> tanpa konversi
                    angka otomatis. Periksa kembali nilai tiap vendor pada langkah <b>Nilai vendor</b> agar
                    sesuai dengan satuan baru.
                  </span>
                </div>
              )}
            </>
          )}

          {tipe === 'kriteria' && step === 1 && (
            <>
              <div className="sp-meta-bar">
                <span>
                  <b>{(isi.nama || '').trim() || idKrit}</b> · Satuan:{' '}
                  <b>{(isi.satuan || '').trim() || '—'}</b> ({isi.atribut})
                </span>
                <b className={vendorTerisiValid === vendor.length ? 'sp-counter-ok' : 'sp-counter'}>
                  {vendorTerisiValid} dari {vendor.length} vendor terisi
                </b>
              </div>
              {satuanBerubah && (
                <div className="sp-peringatan" role="status">
                  <AlertCircle size={17} />
                  <span>
                    Satuan berubah dari <b>{k.satuan}</b> ke <b>{isi.satuan.trim()}</b>. Pastikan angka di
                    bawah sudah mengikuti satuan baru.
                  </span>
                </div>
              )}
              <p className="sp-ket">
                Masukkan nilai positif dalam satuan <b>{(isi.satuan || '').trim() || 'tercantum'}</b> untuk
                setiap vendor. Anda dapat memakai koma atau titik untuk angka desimal.
              </p>
              <div className="sp-grid">
                {vendor.map((x) => {
                  const fId = 'nilai-' + x.kode
                  const info = infoInputKriteria(
                    { kode: idKrit, satuan: (isi.satuan || '').trim() || 'unit' },
                    isi.nilai[x.kode],
                  )
                  return (
                    <Isian
                      key={x.kode}
                      fieldId={fId}
                      label={x.kode + ' · ' + x.nama}
                      sublabel={(isi.satuan || '').trim() || idKrit}
                      placeholder={info.placeholder}
                      bantuan={
                        ['C01', 'C05'].includes(idKrit) ? info.bantuan : undefined
                      }
                      value={isi.nilai[x.kode]}
                      error={fieldErrors[fId]}
                      onChange={(val) => {
                        ganti('nilai', { ...isi.nilai, [x.kode]: val })
                        hapusErrorField(fId)
                      }}
                    />
                  )
                })}
              </div>
            </>
          )}

          {tipe === 'kriteria' && tambah && step === 2 && (
            <>
              <div className="sp-meta-bar">
                <span>
                  Perbandingan kriteria baru <b>{idKrit} · {(isi.nama || '').trim() || idKrit}</b>
                </span>
                <b>
                  {infoAHP?.terisi ?? 0} dari {isi.pasangan.length} pasangan terisi
                </b>
              </div>
              <DetailKonsistensi kriteria={kriteriaAHPAktif} info={infoAHP} />
              <KontrolSetara
                daftar={isi.pasangan}
                ubah={(daftarBaru) => {
                  ganti('pasangan', daftarBaru)
                  setFieldErrors({})
                  gagal('')
                }}
                labelTombol="Isi semua pasangan baru setara (1)"
              />
              <Pasangan
                daftar={isi.pasangan}
                ubah={(x) => ganti('pasangan', x)}
                kriteria={kriteriaAHPAktif}
                errors={fieldErrors}
                clearFieldError={hapusErrorField}
              />
            </>
          )}

          {tipe === 'bobot' && (
            <>
              <p className="sp-ket">
                Bobot langsung berlaku untuk metode <b>SAW, WP, dan TOPSIS</b> pada skenario awal (S0).
                Perbandingan AHP dikelola terpisah dan menentukan bobot metode <b>AHP-TOPSIS</b> pada S0.
              </p>
              <div className="sp-ringkasan-bobot" role="status" aria-live="polite">
                <div>
                  <small>Jumlah poin</small>
                  <b>{semuaBobotValid ? f(totalPoin) : 'Lengkapi poin'}</b>
                </div>
                <div>
                  <small>Total bobot setelah normalisasi</small>
                  <b>{semuaBobotValid && totalPoin > 0 ? pct(totalPresisi) : '—'}</b>
                </div>
                <p className="fine">
                  Total poin tidak harus berjumlah 100. Sistem menormalisasi setiap poin secara
                  proporsional terhadap jumlah seluruh poin.
                  {selisihPembulatan
                    ? ` Penjumlahan persentase tampilan per kriteria (${f(totalTampilan, 2)}%) berbeda tipis karena pembulatan dua desimal, namun perhitungan tetap memakai nilai presisi penuh (100%).`
                    : ''}
                </p>
              </div>
              <div className="sp-grid">
                {kriteria.map((x) => {
                  const fId = 'bobot-' + x.kode
                  const n = angka(isi[x.kode])
                  const normTeks =
                    semuaBobotValid && totalPoin > 0 && positifAman(n)
                      ? pct(n / totalPoin)
                      : '—'
                  return (
                    <Isian
                      key={x.kode}
                      fieldId={fId}
                      label={x.kode + ' · ' + x.nama + ' — Poin'}
                      sublabel={'Bobot setelah normalisasi: ' + normTeks}
                      placeholder="Contoh: 25"
                      value={isi[x.kode]}
                      error={fieldErrors[fId]}
                      onChange={(val) => {
                        ganti(x.kode, val)
                        hapusErrorField(fId)
                      }}
                    />
                  )
                })}
              </div>
            </>
          )}

          {tipe === 'ahp' && (
            <>
              <p className="sp-ket">
                Perbandingan berpasangan AHP menentukan bobot kriteria khusus untuk metode{' '}
                <b>AHP-TOPSIS</b> pada skenario awal (S0), sedangkan SAW, WP, dan TOPSIS memakai bobot
                langsung.
              </p>
              <DetailKonsistensi kriteria={kriteria} info={infoAHP} />
              <KontrolSetara
                daftar={isi}
                ubah={(daftarBaru) => {
                  set(daftarBaru)
                  setFieldErrors({})
                  gagal('')
                }}
                labelTombol="Setarakan semua pasangan (1)"
              />
              <Pasangan
                daftar={isi}
                kriteria={kriteria}
                ubah={set}
                errors={fieldErrors}
                clearFieldError={hapusErrorField}
              />
            </>
          )}

          {hapus && (
            <div className="sp-hapus-pesan">
              <p>
                Hapus{' '}
                <b>
                  {(k || v)?.nama} ({kode})
                </b>{' '}
                dari simulasi lokal di browser ini?
              </p>
              <p>
                {k
                  ? `Seluruh nilai vendor pada kolom ${k.nama} (${kode}), poin bobot langsungnya, serta ${kriteria.length - 1} pasangan perbandingan AHP yang terkait akan ikut dihapus.`
                  : `Data penawaran ${v?.nama} (${kode}) akan dihapus dari matriks evaluasi ${kriteria.length} kriteria.`}{' '}
                Keempat metode SPK akan langsung dihitung ulang.
              </p>
            </div>
          )}
        </div>

        {error && (
          <div className="sp-alert-foot sp-buruk" role="alert">
            <AlertCircle size={17} />
            <span>{error}</span>
          </div>
        )}

        <div className="sp-foot sp-baris">
          <button type="button" className="outline" onClick={tutup}>
            Batal
          </button>
          <div className="sp-aksi">
            {tipe === 'kriteria' && step > 0 && (
              <button type="button" className="outline" onClick={() => pindahLangkah(step - 1)}>
                <ArrowLeft size={16} />
                Kembali
              </button>
            )}
            {tipe === 'kriteria' && tambah && step < 2 ? (
              <button type="button" className="btn" onClick={() => pindahLangkah(step + 1)}>
                Lanjut
                <ArrowRight size={16} />
              </button>
            ) : (
              <>
                {tipe === 'kriteria' && !tambah && step === 0 && (
                  <button type="button" className="outline" onClick={() => pindahLangkah(1)}>
                    Nilai vendor
                    <ArrowRight size={16} />
                  </button>
                )}
                <button className={'btn ' + (hapus ? 'sp-hapus' : '')} type="submit">
                  {hapus ? 'Ya, hapus' : 'Simpan dan hitung'}
                </button>
              </>
            )}
          </div>
        </div>
      </form>
    </dialog>
  )
}

export function EditAHP() {
  const [buka, set] = useState(false)
  const pemicuRef = useRef(null)
  const { data } = useSPK()
  function tutup() {
    set(false)
    requestAnimationFrame(() => pemicuRef.current?.focus())
  }
  return (
    <div className="sp-baris">
      <p>
        {data.ahp.length} pasangan perbandingan aktif untuk menghitung bobot prioritas metode{' '}
        <b>AHP-TOPSIS</b> pada S0.
      </p>
      <button ref={pemicuRef} className="btn" onClick={() => set(true)}>
        <Pencil />
        Ubah perbandingan
      </button>
      {buka && <Dialog aksi={{ tipe: 'ahp' }} tutup={tutup} />}
    </div>
  )
}

export function DataSimulasi({ k }) {
  const { vendor, kriteria, langsung, ahp } = useSPK()
  const [aksi, setAksi] = useState(null)
  const [q, cari] = useState('')
  const [sorot, setSorot] = useState('')
  const pemicuRef = useRef(null)
  const targetHapusBerikutRef = useRef('')

  const daftarAktif = k ? kriteria : vendor
  const qTrim = q.trim()
  const data = vendor.filter((v) =>
    (v.kode + ' ' + v.nama).toLowerCase().includes(qTrim.toLowerCase()),
  )
  const tipe = k ? 'kriteria' : 'vendor'

  useEffect(() => {
    if (!sorot) return
    const id = setTimeout(() => setSorot(''), 6000)
    return () => clearTimeout(id)
  }, [sorot])

  function bukaDialog(aksiBaru, elPemicu) {
    pemicuRef.current = elPemicu || document.activeElement
    if (aksiBaru.tipe.startsWith('hapus')) {
      const idx = daftarAktif.findIndex((x) => x.kode === aksiBaru.kode)
      targetHapusBerikutRef.current =
        daftarAktif[idx + 1]?.kode || daftarAktif[idx - 1]?.kode || ''
    } else {
      targetHapusBerikutRef.current = ''
    }
    setAksi(aksiBaru)
  }

  function tutupDialog(fokusKePemicu = true) {
    setAksi(null)
    if (fokusKePemicu) {
      requestAnimationFrame(() => pemicuRef.current?.focus())
    }
  }

  function selesaiSimpan(kodeHasil, tipeAksi) {
    if (!k) cari('')
    if (tipeAksi?.startsWith('hapus')) {
      const kodeFokus = targetHapusBerikutRef.current
      setSorot('')
      requestAnimationFrame(() => {
        const btn = kodeFokus && document.querySelector(`[data-ubah="${kodeFokus}"]`)
        if (btn) btn.focus()
        else pemicuRef.current?.focus()
      })
      return
    }
    if (kodeHasil && (tipeAksi === 'vendor' || tipeAksi === 'kriteria')) {
      setSorot(kodeHasil)
      requestAnimationFrame(() => {
        const btn = document.querySelector(`[data-ubah="${kodeHasil}"]`)
        if (btn) {
          btn.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
          btn.focus()
        } else {
          pemicuRef.current?.focus()
        }
      })
    } else {
      requestAnimationFrame(() => pemicuRef.current?.focus())
    }
  }

  const batasHapus = k ? kriteria.length <= 3 : vendor.length <= 15

  function tombol(x) {
    return (
      <span className="sp-aksi">
        <button
          type="button"
          data-ubah={x.kode}
          aria-label={'Ubah ' + x.nama + ' (' + x.kode + ')'}
          onClick={(e) => bukaDialog({ tipe, kode: x.kode }, e.currentTarget)}
        >
          <Pencil size={15} />
          Ubah
        </button>
        <button
          type="button"
          disabled={batasHapus}
          aria-label={'Hapus ' + x.nama + ' (' + x.kode + ')'}
          onClick={(e) =>
            bukaDialog({ tipe: k ? 'hapusKriteria' : 'hapusVendor', kode: x.kode }, e.currentTarget)
          }
        >
          <Trash2 size={15} />
          Hapus
        </button>
      </span>
    )
  }

  return (
    <>
      <div className="sp-baris">
        <p>
          {k
            ? kriteria.length <= 3
              ? 'Batas minimum 3 kriteria aktif (sesuai tabel RI AHP), sehingga tombol Hapus dinonaktifkan. Tambahkan kriteria baru terlebih dahulu bila ingin mengganti kriteria.'
              : kriteria.length >= 15
                ? 'Batas maksimum 15 kriteria tercapai (sesuai tabel RI AHP), sehingga tombol Tambah kriteria dinonaktifkan.'
                : `Aktif ${kriteria.length} dari rentang 3–15 kriteria. Cost mengutamakan nilai kecil, Benefit mengutamakan nilai besar.`
            : vendor.length <= 15
              ? 'Jumlah vendor berada pada batas minimum 15 vendor, sehingga tombol Hapus dinonaktifkan. Tambahkan vendor pengganti terlebih dahulu bila ingin menghapus vendor.'
              : `Tersedia ${vendor.length} vendor (batas minimum 15 vendor). Anda dapat menambah, mengubah, atau menghapus penawaran.`}
        </p>
        <div className="sp-aksi">
          {k && (
            <button
              type="button"
              className="outline"
              onClick={(e) => bukaDialog({ tipe: 'bobot' }, e.currentTarget)}
            >
              Ubah bobot
            </button>
          )}
          <button
            type="button"
            className="btn"
            disabled={k && kriteria.length >= 15}
            onClick={(e) => bukaDialog({ tipe }, e.currentTarget)}
          >
            <Plus />
            Tambah {tipe}
          </button>
        </div>
      </div>

      {k ? (
        <>
          <Panel title={'Kriteria penilaian (' + kriteria.length + ')'}>
            <Tabel
              mobile
              label="Daftar kriteria penilaian"
              active={kriteria.findIndex((x) => x.kode === sorot)}
              head={['Kriteria', 'Satuan', 'Jenis', 'Langsung', 'AHP', 'Aksi']}
              rows={kriteria.map((x, i) => [
                <span className="vendor">
                  <span>{x.nama}</span>
                  <small>{x.kode}</small>
                  {sorot === x.kode && <b className="sp-baru-pill">Terbaru</b>}
                </span>,
                x.satuan,
                <b className={'tag ' + x.atribut}>{x.atribut}</b>,
                pct(langsung[i]),
                pct(ahp.bobot[i]),
                tombol(x),
              ])}
            />
          </Panel>
          <Weight />
        </>
      ) : (
        <Panel
          title={'Daftar vendor (' + vendor.length + ')'}
          action={
            <div className="sp-cari-wrap">
              <label className="search">
                <Search size={16} />
                <input
                  type="search"
                  value={q}
                  onChange={(e) => cari(e.target.value)}
                  aria-label="Cari vendor"
                  placeholder="Cari nama atau kode"
                />
              </label>
              {qTrim && (
                <button type="button" className="link" onClick={() => cari('')}>
                  Hapus pencarian
                </button>
              )}
            </div>
          }
        >
          {qTrim && (
            <div className="sp-filter-info" role="status" aria-live="polite">
              <span>
                Menampilkan <b>{data.length}</b> dari <b>{vendor.length}</b> vendor untuk pencarian{' '}
                <b>"{qTrim}"</b>.
              </span>
            </div>
          )}
          {data.length ? (
            <div className="sp-tabel">
              <Tabel
                mobile
                label="Matriks data alternatif vendor"
                active={data.findIndex((v) => v.kode === sorot)}
                head={['Vendor', 'Aksi', ...kriteria.map((x) => x.nama + ' (' + x.satuan + ')')]}
                rows={data.map((v) => [
                  <span className="vendor">
                    <span>{v.nama}</span>
                    <small>{v.kode}</small>
                    {sorot === v.kode && <b className="sp-baru-pill">Terbaru</b>}
                  </span>,
                  tombol(v),
                  ...v.x.map((x, i) => (['C01', 'C05'].includes(kriteria[i].kode) ? 'Rp' + f(x) : x)),
                ])}
              />
            </div>
          ) : (
            <p className="pad">
              Tidak ada vendor yang cocok dengan <b>"{qTrim}"</b>.{' '}
              <button type="button" className="link" onClick={() => cari('')}>
                Hapus pencarian
              </button>
            </p>
          )}
        </Panel>
      )}
      {aksi && (
        <Dialog
          aksi={aksi}
          tutup={() => tutupDialog(true)}
          selesai={(kodeHasil, tipeAksi) => {
            setAksi(null)
            selesaiSimpan(kodeHasil, tipeAksi)
          }}
        />
      )}
    </>
  )
}
