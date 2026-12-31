import React, { useState } from 'react'
import { Trophy, ArrowRight, RotateCcw, Search } from 'lucide-react'
import {
  useSPK,
  Panel,
  Note,
  Tabel,
  Vendor,
  Weight,
  Results,
  MethodName,
  urut,
  f,
  pct,
  formatSatuan,
} from './ui'
import Mesin from './Mesin'

function Hero({ akhir = false }) {
  const { vendor, awal, go } = useSPK()
  const sepakat = awal.every((m) => m.juara === awal[0].juara)
  const v = vendor[awal[0].juara]
  return (
    <section className="hero">
      <Mesin />
      <div className="lead">
        <span className="eyebrow">
          <Trophy size={18} />
          Rekomendasi vendor
        </span>
        <div className="winner">
          {sepakat ? v.nama : 'Hasil berbeda'}
          {sepakat && <small>{v.kode}</small>}
        </div>
        <div>
          {sepakat
            ? 'Peringkat pertama pada keempat metode.'
            : 'Periksa perbedaan peringkat pada bobot awal.'}
        </div>
        <button onClick={() => go(akhir || !sepakat ? 8 : 9)}>
          {akhir || !sepakat ? 'Bandingkan hasil' : 'Lihat kesimpulan'} <ArrowRight size={16} />
        </button>
      </div>
    </section>
  )
}
function Ranking({ s = 0, limit = 15 }) {
  const { vendor, skenario, go } = useSPK()
  const [order, set] = useState(0)
  const ms = skenario[s]
  const list = urut(ms[order]).slice(0, limit)
  return (
    <Panel
      title={limit === 15 ? 'Peringkat seluruh vendor' : 'Lima vendor teratas'}
      action={
        <label className="sort">
          Urutkan menurut{' '}
          <select aria-label="Urutkan menurut" value={order} onChange={(e) => set(+e.target.value)}>
            {ms.map((m, i) => (
              <option value={i} key={i}>
                {m.nama}
              </option>
            ))}
          </select>
        </label>
      }
    >
      <Tabel
        label="Perbandingan peringkat"
        head={['Vendor', ...ms.map((m) => m.nama)]}
        rows={list.map((j) => [
          <Vendor j={j} />,
          ...ms.map((m) => <b className={'pos p' + m.rank[j]}>{m.rank[j]}</b>),
        ])}
      />
      {limit < 15 && (
        <button className="link pad" onClick={() => go(8)}>
          Lihat semua {vendor.length} vendor <ArrowRight size={16} />
        </button>
      )}
    </Panel>
  )
}
export function Dashboard() {
  return (
    <>
      <Hero />
      <div className="grid">
        <Results />
        <Weight />
      </div>
      <Ranking limit={5} />
    </>
  )
}
export function DataPage({ k }) {
  const { vendor, kriteria, langsung, ahp } = useSPK()
  const [q, set] = useState('')
  const data = vendor.filter((v) =>
    (v.kode + ' ' + v.nama).toLowerCase().includes(q.toLowerCase().trim()),
  )
  if (k)
    return (
      <>
        <p>Enam kriteria untuk menilai penawaran vendor mesin.</p>
        <Panel title="Kriteria penilaian">
          <Tabel
            mobile
            head={['Kriteria', 'Satuan', 'Jenis', 'Langsung', 'AHP']}
            rows={kriteria.map((x, i) => [
              <span className="vendor">
                {x.nama}
                <small>{x.kode}</small>
              </span>,
              x.satuan,
              <b className={'tag ' + x.atribut}>{x.atribut}</b>,
              pct(langsung[i]),
              pct(ahp.bobot[i]),
            ])}
          />
        </Panel>
        <Note>
          Untuk <b>cost</b>, nilai lebih kecil lebih baik. Untuk <b>benefit</b>, nilai lebih besar lebih
          baik. Persentase dibulatkan saat ditampilkan.
        </Note>
        <Weight />
      </>
    )
  return (
    <>
      <p>Matriks keputusan awal untuk 15 vendor mesin pengemasan Chitato.</p>
      <Panel
        title="Daftar vendor"
        action={
          <label className="search">
            <Search size={16} />
            <input
              type="search"
              value={q}
              onChange={(e) => set(e.target.value)}
              aria-label="Cari vendor"
              placeholder="Cari nama atau kode"
            />
          </label>
        }
      >
        {data.length ? (
          <Tabel
            mobile
            head={[
              'Vendor',
              'Harga (juta Rp)',
              'Kemasan/jam',
              'kWh/1.000 kemasan',
              'Garansi (bulan)',
              'Perawatan (juta Rp/th)',
              'Dukungan (1–5)',
            ]}
            rows={data.map((v) => [
              <Vendor j={vendor.indexOf(v)} />,
              ...v.x.map((x, j) => (j === 0 || j === 4 ? x / 1e6 : x)),
            ])}
          />
        ) : (
          <p className="pad">
            Vendor tidak ditemukan.{' '}
            <button className="link" onClick={() => set('')}>
              Hapus pencarian
            </button>
          </p>
        )}
      </Panel>
      <Note>
        Harga dan biaya perawatan ditampilkan dalam juta rupiah. Perhitungan menggunakan nilai rupiah
        penuh dari data awal.
      </Note>
    </>
  )
}
function Stabil() {
  const { bertahan, awal } = useSPK()
  const max = Math.max(...bertahan)
  return (
    <Panel title="Kestabilan pemenang">
      <div className="pad">
        <p>Berapa kali vendor peringkat pertama pada bobot awal tetap menang dalam sembilan skenario?</p>
        {bertahan.map((n, i) => (
          <div className="stability" key={i}>
            <MethodName m={i} />
            <span className="track">
              <i style={{ width: (n / 9) * 100 + '%' }} />
            </span>
            <b>{n} / 9</b>
          </div>
        ))}
        <p>
          <b>
            {awal
              .filter((m, i) => bertahan[i] === max)
              .map((m) => m.nama)
              .join(', ')}
          </b>{' '}
          paling sering mempertahankan pemenang awal dalam pengujian ini.
        </p>
      </div>
    </Panel>
  )
}
export function Compare() {
  const { awal, skenario, kriteria, vendor } = useSPK()
  const [s, set] = useState(0)
  const ms = skenario[s]
  const pilihan = [
    'Bobot awal',
    ...kriteria.map((k) => k.nama + ' +5 poin persentase'),
    'Semua bobot sama',
    'Prioritas harga',
    'Prioritas kapasitas',
  ]
  const berubah = ms.filter((m, i) => m.juara !== awal[i].juara).length
  const beda = urut(ms[0]).findIndex((j, i) => j !== urut(ms[2])[i])
  return (
    <>
      <p>Bandingkan peringkat dan lihat pengaruh perubahan prioritas.</p>
      <Panel cls="sim">
        <div className="row">
          <label className="field">
            Skenario bobot
            <select value={s} onChange={(e) => set(+e.target.value)}>
              {pilihan.map((n, i) => (
                <option key={i} value={i}>
                  S{i} · {n}
                </option>
              ))}
            </select>
          </label>
          <button className="outline" onClick={() => set(0)} disabled={!s}>
            <RotateCcw size={16} />
            Kembali ke bobot awal
          </button>
        </div>
        <p aria-live="polite">
          {s
            ? berubah + ' dari 4 metode berganti pemenang. Simulasi hanya berlaku di halaman ini.'
            : 'S0 menggunakan bobot awal. Pilih S1–S9 untuk mencoba skenario lain.'}
        </p>
        <details>
          <summary>Rincian bobot S{s}</summary>
          <Tabel
            head={['Kriteria', 'SAW, WP, TOPSIS', 'AHP-TOPSIS']}
            rows={kriteria.map((k, j) => [k.nama, pct(ms[0].w[j]), pct(ms[3].w[j])])}
          />
        </details>
      </Panel>
      <div className="four">
        {ms.map((m, i) => (
          <section className="panel mini" key={i}>
            <MethodName m={i} />
            <strong>{vendor[m.juara].nama}</strong>
            <small>
              {!s
                ? 'Peringkat 1'
                : m.juara === awal[i].juara
                  ? 'Pemenang tetap'
                  : 'Semula ' + vendor[awal[i].juara].nama}
            </small>
          </section>
        ))}
      </div>
      <Note>
        {beda < 0
          ? 'Urutan SAW dan TOPSIS sama.'
          : 'SAW dan TOPSIS mulai berbeda di posisi ' + (beda + 1) + '.'}{' '}
        SAW menjumlahkan kontribusi, sedangkan TOPSIS mengukur jarak ke solusi ideal. WP mengalikan nilai
        berpangkat sehingga nilai rendah pada satu kriteria dapat mengubah urutannya. Bandingkan posisi
        vendor karena skala skor tiap metode berbeda.
      </Note>
      <Stabil />
      <Ranking s={s} />
    </>
  )
}
export function Conclusion() {
  const { awal, vendor, kriteria } = useSPK()
  const v = vendor[awal[0].juara]
  const same = awal.every((m) => m.juara === awal[0].juara)
  return (
    <>
      <p>Keputusan untuk skenario awal (S0) pada simulasi pengadaan mesin Chitato.</p>
      <Hero akhir />
      {same && (
        <Panel title={'Dasar pemilihan ' + v.nama}>
          <div className="pad">
            <p>
              {v.nama} menghasilkan {f(v.x[1])} kemasan per jam dengan harga Rp{f(v.x[0])}. Keempat
              metode menempatkannya di posisi pertama saat seluruh kriteria dipertimbangkan.
            </p>
          </div>
          <Tabel
            head={['Kriteria', 'Penawaran']}
            rows={kriteria.map((k, j) => [k.nama, formatSatuan(v.x[j], k.satuan)])}
          />
        </Panel>
      )}
      <div className="grid">
        <Results />
        <Stabil />
      </div>
      <Note>
        Rekomendasi berlaku untuk data simulasi dan bobot awal. Prioritas pengadaan yang berbeda dapat
        mengubah pemenang.
      </Note>
    </>
  )
}
