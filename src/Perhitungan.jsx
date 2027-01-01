import React, { useState, useRef } from 'react'
import { Calculator, ArrowRight } from 'lucide-react'
import { Panel, Step, Tabel, Vendor, Note, useSPK, urut, f, skor, pct, gabungDaftar } from './ui'

const sum = (a) => a.reduce((x, y) => x + y, 0)
export function AHP() {
  const { ahp, kriteria } = useSPK()
  const { A, lambda, ci, ri, cr, langkah, bobot, iterasi } = ahp
  const kode = kriteria.map((k) => k.kode)
  const ratio = A.map((row, i) => sum(row.map((x, j) => x * bobot[j])) / bobot[i])
  return (
    <>
      <p>Perbandingan berpasangan menentukan prioritas untuk AHP-TOPSIS.</p>
      <Panel
        title="Bobot akhir AHP"
        action={
          <span className={cr <= 0.1 ? 'tag Benefit' : 'tag Cost'}>
            {cr <= 0.1 ? 'Konsisten' : 'Belum konsisten'}
          </span>
        }
      >
        <Tabel
          head={['Kriteria', 'Bobot AHP', 'Persentase']}
          rows={kriteria.map((k, i) => [k.kode + ' · ' + k.nama, skor(bobot[i]), pct(bobot[i])])}
        />
      </Panel>
      <Note>
        Iterasi {iterasi} menghasilkan CR <b>{skor(cr)}</b>. Batas konsistensi adalah 0,10. Nilai
        perubahan maksimum terakhir {f(langkah.at(-1).delta)}.
      </Note>
      <Panel title="Detail pembobotan">
        <Step n="1" title="Matriks perbandingan">
          <p>
            Diagonal bernilai 1. Perbandingan berlawanan menggunakan nilai kebalikan. Contoh {kode[0]}{' '}
            terhadap {kode[1]} = {f(A[0][1])}, sehingga {kode[1]} terhadap {kode[0]} = {f(A[1][0])}.
          </p>
          <Tabel head={['Kode', ...kode]} rows={A.map((r, i) => [kode[i], ...r])} />
        </Step>
        {langkah.map((l, i) => (
          <Step
            key={i}
            n={i + 2}
            title={'Iterasi ' + (i + 1) + ' · A' + ['²', '⁴', '⁸', '¹⁶', '³²', '⁶⁴'][i]}
          >
            <p>
              Kalikan matriks sebelumnya dengan dirinya sendiri. Bagi total setiap baris dengan jumlah
              seluruh baris.
            </p>
            <div className="math">
              {kode[0]} = {f(l.total[0])} ÷ {f(sum(l.total))} ≈ {skor(l.bobot[0])}
            </div>
            <Tabel
              head={['Kode', ...kode, 'Total', 'Bobot']}
              rows={l.M.map((r, j) => [kode[j], ...r, l.total[j], l.bobot[j]])}
            />
            {i > 0 && (
              <p>
                Perubahan maksimum = {f(l.delta)}. Iterasi berhenti jika nilainya kurang dari 0,0001.
              </p>
            )}
          </Step>
        ))}
        <Step n={iterasi + 2} title="Uji konsistensi">
          <Tabel head={['Kode', '(Aw)ᵢ / wᵢ']} rows={ratio.map((x, j) => [kode[j], x])} />
          <div className="math">
            λmaks = rata-rata rasio = {f(lambda)}
            <br />
            CI = ({f(lambda)} − {kode.length}) ÷ {kode.length - 1} ≈ {skor(ci)}
            <br />
            CR = CI ÷ RI = {skor(ci)} ÷ {ri.toLocaleString('id-ID')} ≈ {skor(cr)}
          </div>
        </Step>
      </Panel>
    </>
  )
}

function Langkah({ m, j }) {
  const { vendor, kriteria, awal } = useSPK()
  const r = awal[m],
    x = vendor[j].x
  const kode = kriteria.map((k) => k.kode)
  const matrix = (X, label) => (
    <details className="sub">
      <summary>
        {label} · {vendor.length} vendor
      </summary>
      <Tabel active={j} head={['Vendor', ...kode]} rows={X.map((a, i) => [vendor[i].nama, ...a])} />
    </details>
  )
  const isTop = m >= 2
  return (
    <>
      <Step n={1} title={m === 1 ? 'Bobot dan pangkat' : 'Matriks keputusan dan bobot'}>
        <p>
          Bobot {m === 3 ? 'hasil AHP' : 'langsung'} digunakan untuk menilai setiap kriteria.{' '}
          {m === 1 ? 'Pangkat negatif untuk cost dan positif untuk benefit.' : ''}
        </p>
        <Tabel
          mobile
          head={['Kriteria', 'Nilai awal', 'Jenis', 'Bobot', ...(m === 1 ? ['Pangkat'] : [])]}
          rows={kriteria.map((k, i) => [
            k.nama,
            x[i],
            k.atribut,
            r.w[i],
            ...(m === 1 ? [r.pangkat[i]] : []),
          ])}
        />
        {matrix(
          vendor.map((v) => v.x),
          'Matriks awal X',
        )}
      </Step>
      {m !== 1 && (
        <Step n={2} title="Normalisasi" open>
          <p>
            {isTop
              ? 'Bagi nilai setiap kriteria dengan akar jumlah kuadrat kolomnya.'
              : 'Gunakan minimum ÷ nilai untuk cost dan nilai ÷ maksimum untuk benefit.'}
          </p>
          <div className="math">
            {kriteria[0].nama} ·{' '}
            {isTop ? 'x ÷ √Σx²' : kriteria[0].atribut === 'Cost' ? 'min(x) ÷ x' : 'x ÷ maks(x)'}
            <br />
            {isTop
              ? f(x[0]) + ' ÷ ' + f(r.pembagi[0])
              : kriteria[0].atribut === 'Cost'
                ? f(r.acuan[0]) + ' ÷ ' + f(x[0])
                : f(x[0]) + ' ÷ ' + f(r.acuan[0])}{' '}
            ≈ {skor(r.R[j][0])}
          </div>
          <Tabel
            mobile
            head={['Kriteria', 'Nilai', isTop ? 'Pembagi' : 'Acuan', 'Normalisasi']}
            rows={kriteria.map((k, i) => [k.nama, x[i], (r.pembagi ?? r.acuan)[i], r.R[j][i]])}
          />
          {matrix(r.R, 'Matriks normalisasi R')}
        </Step>
      )}
      {m === 1 ? (
        <>
          <Step n={2} title="Vektor S" open>
            <p>
              Kalikan {kriteria.length} nilai yang telah dipangkatkan. Sᵢ = ∏ xᵢⱼ<sup>wⱼ</sup>.
            </p>
            <div className="math">
              S = {x.map((v, k) => f(v) + '^(' + f(r.pangkat[k]) + ')').join(' × ')} ≈ {skor(r.S[j])}
            </div>
            {matrix(r.faktor, 'Hasil perpangkatan')}
          </Step>
          <Step n={3} title="Vektor V">
            <p>Bagikan setiap S dengan jumlah S seluruh vendor.</p>
            <div className="math">
              V = Sᵢ ÷ ΣS = {skor(r.S[j])} ÷ {skor(sum(r.S))} ≈ {skor(r.skor[j])}
            </div>
            <Tabel
              head={['Vendor', 'S', 'V']}
              rows={vendor.map((v, i) => [v.nama, r.S[i], r.skor[i]])}
              active={j}
            />
          </Step>
        </>
      ) : (
        <Step n={3} title="Matriks terbobot">
          <p>Kalikan setiap nilai normalisasi dengan bobotnya.</p>
          <div className="math">
            {kriteria[0].nama} = {skor(r.R[j][0])} × {f(r.w[0])} ≈ {skor(r.Y[j][0])}
          </div>
          {matrix(r.Y, 'Matriks terbobot Y')}
        </Step>
      )}
      {m === 0 && (
        <Step n={4} title="Nilai preferensi">
          <p>Jumlahkan {kriteria.length} kontribusi berbobot.</p>
          <div className="math">
            V = {r.Y[j].map(skor).join(' + ')} ≈ {skor(r.skor[j])}
          </div>
        </Step>
      )}
      {isTop && (
        <>
          <Step n={4} title="Solusi ideal positif dan negatif">
            <p>
              Ideal positif memilih cost terendah dan benefit tertinggi pada Y. Ideal negatif berlaku
              sebaliknya.
            </p>
            <Tabel
              mobile
              head={['Kriteria', 'Y', 'Ideal +', 'Ideal −']}
              rows={kriteria.map((k, i) => [k.nama, r.Y[j][i], r.plus[i], r.minus[i]])}
            />
          </Step>
          <Step n={5} title="Jarak terhadap kedua solusi">
            <p>Hitung jarak Euclidean dari baris Y terhadap setiap solusi ideal.</p>
            <div className="math">
              D⁺ = √Σ(yᵢⱼ − yⱼ⁺)² ≈ {skor(r.dp[j])}
              <br />
              D⁻ = √Σ(yᵢⱼ − yⱼ⁻)² ≈ {skor(r.dm[j])}
            </div>
            <Tabel
              head={['Vendor', 'D⁺', 'D⁻']}
              rows={vendor.map((v, i) => [v.nama, r.dp[i], r.dm[i]])}
              active={j}
            />
          </Step>
          <Step n={6} title="Nilai preferensi">
            <div className="math">
              V = D⁻ ÷ (D⁺ + D⁻)
              <br />V = {skor(r.dm[j])} ÷ ({skor(r.dp[j])} + {skor(r.dm[j])}) ≈ {skor(r.skor[j])}
            </div>
          </Step>
        </>
      )}
    </>
  )
}
export function Method({ m }) {
  const { awal, vendor } = useSPK(),
    r = awal[m]
  const [kodePilih, setKodePilih] = useState(() => vendor[r.juara]?.kode),
    [lihat, buka] = useState(false)
  const posisi = vendor.findIndex((v) => v.kode === kodePilih)
  const idx = posisi >= 0 ? posisi : r.juara
  const node = useRef()
  const urutan = urut(r)
  function show(i) {
    setKodePilih(vendor[i]?.kode)
    buka(true)
    requestAnimationFrame(() => node.current?.scrollIntoView({ block: 'start' }))
  }
  return (
    <>
      <p>
        {
          [
            'SAW menjumlahkan nilai normalisasi yang telah diberi bobot.',
            'WP mengalikan nilai kriteria berpangkat bobot.',
            'TOPSIS menghitung kedekatan dengan solusi ideal memakai bobot langsung.',
            'AHP-TOPSIS menghitung kedekatan dengan solusi ideal memakai bobot AHP.',
          ][m]
        }
      </p>
      {r.terbaik.length > 1 && (
        <Note>
          <b>Peringkat 1 bersama:</b>{' '}
          {gabungDaftar(r.terbaik.map((i) => `${vendor[i].nama} (${vendor[i].kode})`))} memperoleh skor
          preferensi tertinggi yang sama ({skor(r.skor[r.juara])}).
        </Note>
      )}
      <section className="panel focus" ref={node}>
        <div className="row tools">
          <label className="field">
            Pilih vendor
            <select value={idx} onChange={(e) => setKodePilih(vendor[+e.target.value]?.kode)}>
              {vendor.map((v, i) => (
                <option key={v.kode} value={i}>
                  {v.nama} · {v.kode}
                </option>
              ))}
            </select>
          </label>
          <div>
            <small>Skor preferensi</small>
            <b>{skor(r.skor[idx])}</b>
          </div>
          <div>
            <small>Peringkat</small>
            <b>
              {r.rank[idx]} / {vendor.length}
            </b>
          </div>
          <button className="btn" aria-expanded={lihat} onClick={() => buka(!lihat)}>
            <Calculator />
            {lihat ? 'Tutup perhitungan' : 'Lihat perhitungan'}
          </button>
        </div>
        {lihat && (
          <div>
            <div className="fine pad">
              Contoh untuk {vendor[idx].nama}. Pembulatan hanya berlaku pada tampilan.
            </div>
            <Langkah m={m} j={idx} />
          </div>
        )}
      </section>
      <Panel title={'Peringkat ' + r.nama}>
        <Tabel
          head={['Posisi', 'Vendor', 'Skor', 'Detail']}
          active={urutan.indexOf(idx)}
          rows={urutan.map((i) => [
            <b className={'pos p' + r.rank[i]}>{r.rank[i]}</b>,
            <Vendor j={i} />,
            skor(r.skor[i]),
            <button className="link" onClick={() => show(i)} aria-label={'Rincian ' + vendor[i].nama}>
              Lihat <ArrowRight size={15} />
            </button>,
          ])}
        />
      </Panel>
    </>
  )
}
