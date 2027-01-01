import React, { useState } from 'react'
import { Trophy, ArrowRight, RotateCcw } from 'lucide-react'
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
  ringkasKeputusan,
} from './ui'
import Mesin from './Mesin'

function Hero({ akhir = false }) {
  const { vendor, awal, go, lokal, data } = useSPK()
  const isPengadaanLokal = Boolean(data.pengadaanId)
  const hasil = ringkasKeputusan(awal, vendor)
  const v = vendor[awal[0].juara]
  return (
    <section className="hero">
      <Mesin />
      <div className="lead">
        <span className="eyebrow">
          <Trophy size={18} />
          {isPengadaanLokal
            ? 'Hasil pengadaan lokal (S0)'
            : lokal
              ? 'Hasil simulasi lokal (S0)'
              : hasil.sepakat
                ? 'Rekomendasi simulasi awal (S0)'
                : 'Evaluasi bobot awal (S0)'}
        </span>
        <div className="winner">
          {hasil.judul}
          {hasil.sepakat && <small>{v.kode}</small>}
        </div>
        {hasil.sepakat ? (
          <div>{v.nama} memimpin keempat metode pada bobot awal.</div>
        ) : (
          <div className="sp-kelompok-list" aria-label="Pengelompokan peringkat pertama per metode">
            {hasil.kelompok.map((g) => (
              <div key={g.kunci} className="sp-kelompok-item">
                <b>{g.labelVendor}</b>
                <small>{g.namaMetode}</small>
              </div>
            ))}
          </div>
        )}
        <button onClick={() => go(akhir || !hasil.sepakat ? 8 : 9)}>
          {akhir || !hasil.sepakat ? 'Bandingkan hasil' : 'Lihat kesimpulan'} <ArrowRight size={16} />
        </button>
      </div>
    </section>
  )
}

function Ranking({ s = 0, limit = Infinity }) {
  const { vendor, skenario, go } = useSPK()
  const [order, set] = useState(0)
  const ms = skenario[s]
  const list = urut(ms[order]).slice(0, limit)
  return (
    <Panel
      title={limit === Infinity ? 'Peringkat seluruh vendor' : 'Lima vendor teratas'}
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
      {limit < vendor.length && (
        <button className="link pad" onClick={() => go(8)}>
          Lihat semua {vendor.length} vendor <ArrowRight size={16} />
        </button>
      )}
    </Panel>
  )
}

export function Dashboard() {
  const { data, lokal } = useSPK()
  const isPengadaanLokal = Boolean(data.pengadaanId)
  return (
    <>
      <Hero />
      <div className="grid">
        <Results />
        <Weight />
      </div>
      <Ranking limit={5} />
      <p className="fine">
        {isPengadaanLokal
          ? `Simulasi akademik (${data.kasus}) · Tersimpan lokal di browser ini dan tidak mewakili keputusan resmi perusahaan.`
          : lokal
            ? 'Simulasi akademik · Perubahan masukan tersimpan lokal di browser ini dan tidak mewakili keputusan resmi perusahaan.'
            : 'Simulasi akademik pengadaan mesin · Hasil evaluasi bobot awal (S0) tidak mewakili keputusan resmi perusahaan.'}
      </p>
    </>
  )
}

function Stabil() {
  const { bertahan, awal, skenario } = useSPK()
  const banyak = skenario.length - 1
  const max = Math.max(...bertahan)
  return (
    <Panel title="Kestabilan pemenang">
      <div className="pad">
        <p>
          Berapa kali pemegang peringkat pertama pada bobot awal (S0) tetap menang dalam {banyak} skenario
          uji sensitivitas? Jika peringkat pertama seri, seluruh kelompok juara harus tetap sama.
        </p>
        {bertahan.map((n, i) => (
          <div className="stability" key={i}>
            <MethodName m={i} />
            <span className="track">
              <i style={{ width: (banyak ? (n / banyak) * 100 : 0) + '%' }} />
            </span>
            <b>
              {n} / {banyak}
            </b>
          </div>
        ))}
        <p>
          <b>
            {awal
              .filter((m, i) => bertahan[i] === max)
              .map((m) => m.nama)
              .join(', ')}
          </b>{' '}
          paling sering mempertahankan pemenang awal dalam {banyak} pengujian skenario aktif.
        </p>
      </div>
    </Panel>
  )
}

export function Compare() {
  const { awal, skenario, kriteria, vendor, pilihan, standar } = useSPK()
  const [s, set] = useState(0)
  const idx = skenario[s] ? s : 0
  const ms = skenario[idx]
  const namaSkenario = pilihan[idx]
  const keputusanS = ringkasKeputusan(ms, vendor)
  const berubah = ms.filter((m, i) => m.terbaik.join() !== awal[i].terbaik.join()).length
  const beda = urut(ms[0]).findIndex((j, i) => j !== urut(ms[2])[i])
  return (
    <>
      <p>
        Bandingkan peringkat keempat metode dan uji pengaruh perubahan prioritas bobot tanpa mengubah
        data maupun hasil skenario awal (S0).
      </p>
      <Panel cls="sim">
        <div className="row">
          <label className="field">
            Skenario bobot
            <select value={idx} onChange={(e) => set(+e.target.value)}>
              {pilihan.map((n, i) => (
                <option key={i} value={i}>
                  S{i} · {n}
                </option>
              ))}
            </select>
          </label>
          <button className="outline" onClick={() => set(0)} disabled={!idx}>
            <RotateCcw size={16} />
            Kembali ke S0 · Bobot awal
          </button>
        </div>
        <p aria-live="polite">
          {idx
            ? `Pada S${idx} (${namaSkenario}), ${berubah} dari 4 metode berganti pemenang dibanding S0. Simulasi skenario ini hanya berlaku di halaman ini.`
            : `Aktif S0 (${namaSkenario}). Pilih skenario S1 sampai S${pilihan.length - 1} untuk menguji sensitivitas perubahan bobot.`}
        </p>
        {!keputusanS.sepakat && (
          <div className="sp-kelompok-panel">
            <b>
              {keputusanS.judul} pada S{idx} · {namaSkenario}
            </b>
            <div className="sp-kelompok-list">
              {keputusanS.kelompok.map((g) => (
                <div key={g.kunci} className="sp-kelompok-item">
                  <b>{g.labelVendor}</b>
                  <small>{g.namaMetode}</small>
                </div>
              ))}
            </div>
          </div>
        )}
        <p>
          Penomoran skenario mengikuti struktur kriteria aktif ({pilihan.length} skenario termasuk S0).
          Uji +5 poin dibuat untuk kriteria dengan bobot awal di bawah 95% pada kedua skema.{' '}
          {!standar &&
            'Skenario Prioritas harga dan Prioritas kapasitas khusus untuk enam kriteria awal kasus utama.'}
        </p>
        <details>
          <summary>
            Rincian bobot S{idx} · {namaSkenario}
          </summary>
          <Tabel
            head={['Kriteria', 'SAW, WP, TOPSIS', 'AHP-TOPSIS']}
            rows={kriteria.map((k, j) => [k.nama, pct(ms[0].w[j]), pct(ms[3].w[j])])}
          />
        </details>
      </Panel>
      <div className="four">
        {ms.map((m, i) => {
          const seri = m.terbaik.length > 1
          const tetap = m.terbaik.join() === awal[i].terbaik.join()
          const labelJuara = m.terbaik.map((j) => `${vendor[j].nama} (${vendor[j].kode})`).join(', ')
          const labelAwal = awal[i].terbaik.map((j) => `${vendor[j].nama} (${vendor[j].kode})`).join(', ')
          return (
            <section className="panel mini" key={i}>
              <MethodName m={i} />
              <strong>{labelJuara}</strong>
              <small>
                {!idx
                  ? seri
                    ? 'Peringkat 1 bersama'
                    : 'Peringkat 1'
                  : tetap
                    ? seri
                      ? 'Peringkat 1 bersama · tetap'
                      : 'Pemenang tetap'
                    : (seri ? 'Peringkat 1 bersama · semula ' : 'Semula ') + labelAwal}
              </small>
            </section>
          )
        })}
      </div>
      <Note>
        {beda < 0
          ? 'Urutan SAW dan TOPSIS sama pada skenario ini.'
          : 'SAW dan TOPSIS mulai berbeda di posisi ' + (beda + 1) + '.'}{' '}
        SAW menjumlahkan kontribusi terboboti, sedangkan TOPSIS mengukur jarak ke solusi ideal positif dan
        negatif. WP mengalikan nilai berpangkat sehingga nilai rendah pada satu kriteria dapat mengubah
        urutan. Bandingkan peringkat tiap metode, jangan menjumlahkan skor lintas metode.
      </Note>
      <Stabil />
      <Ranking s={idx} />
    </>
  )
}

export function Conclusion() {
  const { awal, vendor, kriteria, lokal, go, data } = useSPK()
  const isPengadaanLokal = Boolean(data.pengadaanId)
  const hasil = ringkasKeputusan(awal, vendor)
  const v = vendor[awal[0].juara]
  const iHarga = kriteria.findIndex((k) => k.kode === 'C01')
  const iKap = kriteria.findIndex((k) => k.kode === 'C02')
  const narasiAsli =
    iHarga >= 0 &&
    iKap >= 0 &&
    kriteria[iHarga].nama === 'Harga mesin' &&
    kriteria[iKap].nama === 'Kapasitas produksi'
  return (
    <>
      <p>
        {isPengadaanLokal
          ? `Ringkasan evaluasi skenario awal (S0) pada simulasi pengadaan lokal ${data.kasus} di browser ini.`
          : lokal
            ? `Ringkasan evaluasi skenario awal (S0) berdasarkan data simulasi lokal ${data.kasus} di browser ini.`
            : `Ringkasan evaluasi skenario awal (S0) pada simulasi akademik ${data.kasus}.`}
      </p>
      <Hero akhir />
      {hasil.sepakat ? (
        <Panel title={'Dasar peringkat teratas · ' + v.nama + ' (' + v.kode + ')'}>
          <div className="pad">
            <p>
              {narasiAsli
                ? `${v.nama} menghasilkan ${f(v.x[iKap])} kemasan per jam dengan harga Rp${f(v.x[iHarga])}. `
                : ''}
              Keempat metode menempatkan {v.nama} ({v.kode}) di peringkat pertama secara konsisten untuk{' '}
              {kriteria.length} kriteria aktif pada bobot awal (S0).
            </p>
          </div>
          <Tabel
            head={['Kriteria', 'Penawaran']}
            rows={kriteria.map((k, j) => [k.nama, formatSatuan(v.x[j], k.satuan, k.kode)])}
          />
        </Panel>
      ) : (
        <Panel
          title={hasil.judul}
          action={
            <button className="link" onClick={() => go(8)}>
              Bandingkan hasil <ArrowRight size={15} />
            </button>
          }
        >
          <div className="pad">
            <p>
              {hasil.seriSepakat
                ? 'Lebih dari satu vendor memperoleh skor tertinggi yang sama pada keempat metode. Seluruh pemegang peringkat pertama ditampilkan bersama tanpa memilih berdasarkan urutan data.'
                : 'Keempat metode tidak menghasilkan satu pemenang tunggal yang sama pada bobot awal (S0). Skor antar-metode memiliki skala perhitungan berbeda sehingga tidak dijumlahkan, tidak dirata-ratakan, dan tidak diputuskan otomatis melalui suara terbanyak.'}
            </p>
            <div className="sp-kelompok-list">
              {hasil.kelompok.map((g) => (
                <div key={g.kunci} className="sp-kelompok-item">
                  <b>{g.labelVendor}</b>
                  <small>{g.namaMetode}</small>
                </div>
              ))}
            </div>
          </div>
        </Panel>
      )}
      <div className="grid">
        <Results />
        <Stabil />
      </div>
      {!hasil.sepakat && <Ranking limit={Math.max(5, ...awal.map((m) => m.terbaik.length))} />}
      <Note>
        {isPengadaanLokal
          ? `Pengadaan lokal (${data.kasus}) tersimpan hanya di browser ini untuk latihan simulasi akademik dan terpisah dari studi kasus utama Chitato. Hasil di atas bukan rekomendasi atau keputusan resmi perusahaan.`
          : lokal
            ? 'Simulasi lokal sedang aktif di browser ini. Hasil di atas merupakan simulasi akademik atas perubahan masukan Anda dan bukan rekomendasi atau keputusan resmi perusahaan.'
            : 'Hasil di atas berlaku untuk dataset simulasi akademik dan bobot awal (S0), bukan keputusan pengadaan resmi perusahaan. Perubahan prioritas bobot dapat menghasilkan pemenang berbeda.'}
      </Note>
    </>
  )
}
