# SPK Vendor Mesin INDOFOOD

Aplikasi web **Sistem Pendukung Keputusan (SPK)** untuk membantu simulasi pemilihan vendor **mesin pengemasan otomatis Chitato**. Proyek ini dikembangkan sebagai tugas akhir mata kuliah **Sistem Pendukung Keputusan** oleh **Kelompok 2 — Industri Manufaktur**.

> **Keterangan Simulasi Akademik**: Seluruh data penawaran vendor, kriteria, dan bobot pada aplikasi ini merupakan dataset simulasi akademik untuk keperluan pembelajaran dan evaluasi metode SPK. Aplikasi langsung membuka halaman Dashboard tanpa login, tanpa autentikasi, dan seluruh perhitungan dijalankan secara otomatis di browser menggunakan JavaScript.

---

## Fitur Utama

1. **10 Menu Wajib Terstruktur** (navigasi sidebar desktop dan menu drawer responsif pada tablet/smartphone):
   - **Dashboard**: Ringkasan rekomendasi vendor terbaik, perbandingan skor 4 metode, grafik bobot kriteria (`Langsung` dan `AHP`), serta 5 vendor teratas.
   - **Data Kriteria**: Daftar 6 kriteria penilaian (`C01`–`C06`), satuan, arah atribut (`Cost`/`Benefit`), bobot langsung, dan bobot AHP.
   - **Data Alternatif**: Matriks keputusan 15 vendor (`A01`–`A15`) dengan fitur pencarian kode/nama secara real-time.
   - **Pembobotan AHP**: Matriks perbandingan berpasangan $6 \times 6$, iterasi perkalian matriks ($A^2, A^4, A^8$), eigenvector bobot, dan uji konsistensi ($\lambda_{\max}$, CI, RI, CR).
   - **Perhitungan SAW, WP, TOPSIS, dan AHP-TOPSIS**: Penelusuran perhitungan tahap demi tahap per vendor, substitusi angka, matriks lengkap 15 vendor, serta tabel pemeringkatan interaktif.
   - **Perbandingan Hasil**: Simulasi sensitivitas 10 skenario prioritas (`S0`–`S9`), rincian bobot skenario, grafik kestabilan pemenang (`S1`–`S9`), dan tabel peringkat seluruh vendor.
   - **Kesimpulan**: Rekomendasi utama skenario awal (`S0`), spesifikasi penawaran vendor terbaik, ringkasan keempat metode, dan kestabilan metode.
2. **Indikator Sumber Data Dinamis**: Menampilkan status pemuatan dataset secara langsung pada header dan bagian bawah sidebar (`Supabase`, `Data lokal`, atau `Data cadangan`).
3. **Panduan Singkat**: Dialog bantuan cepat untuk menavigasi alur evaluasi dari pemeriksaan data hingga uji sensitivitas.
4. **Antarmuka Responsif**: Desain minimalis berwarna identitas biru `#0054A6` yang dapat digunakan pada layar desktop, laptop (`1366×768` tanpa scroll sidebar), tablet, hingga smartphone.

---

## Empat Metode SPK yang Digunakan

1. **SAW (Simple Additive Weighting)** — Menormalisasi nilai *Benefit* ($x/\max$) dan *Cost* ($\min/x$), mengalikan dengan bobot langsung, lalu menjumlahkan kontribusi terbobot.
2. **Weighted Product (WP)** — Memangkatkan nilai tiap kriteria dengan bobot langsung positif (*Benefit*) atau negatif (*Cost*) untuk membentuk vektor $S$ dan preferensi relatif vektor $V$.
3. **TOPSIS** — Menormalisasi matriks secara vektor Euclidean, menerapkan bobot langsung, menghitung jarak terhadap solusi ideal positif ($A^+$) dan negatif ($A^-$), lalu menghitung kedekatan relatif ($V$).
4. **AHP-TOPSIS** — Menggabungkan pembobotan **Analytical Hierarchy Process (AHP)** (dari 15 pasangan perbandingan berpasangan yang konsisten) dengan pemeringkatan **TOPSIS**.

---

## Teknologi yang Digunakan

- **Frontend**: React 19, JavaScript (ESM), CSS murni
- **Build Tool**: Vite 7 + `vite-plugin-singlefile`
- **Ikon & Tipografi**: `lucide-react`, `@fontsource-variable/inter` (Font Inter lokal)
- **Sumber Data Cloud & Cadangan**: Supabase Storage (berkas JSON publik read-only) dan Dataset JSON lokal (`data/masukan_chitato.json`)
- **Kontrol Versi & Hosting**: GitHub dan Vercel

---

## Struktur Folder

```text
spk-vendor-indofood/
├── data/
│   └── masukan_chitato.json   # Dataset awal & cadangan (6 kriteria, 15 pasangan AHP, 15 vendor)
├── src/
│   ├── ahp.js                 # Perhitungan matriks AHP, iterasi eigenvector, dan uji CR
│   ├── data.js                # Validasi dataset, pemuatan Supabase Storage, dan fallback cadangan
│   ├── main.jsx               # Entry point React, 10 menu, hash routing, header & panduan
│   ├── Mesin.jsx              # Ilustrasi vektor SVG mesin pengemasan Chitato
│   ├── metode.js              # Mesin perhitungan SAW, WP, TOPSIS, AHP-TOPSIS, dan skenario S0–S9
│   ├── Perhitungan.jsx        # Halaman Pembobotan AHP serta 4 halaman detail perhitungan metode
│   ├── Ringkasan.jsx          # Halaman Dashboard, Data Kriteria, Data Alternatif, Perbandingan, Kesimpulan
│   ├── style.css              # Stylesheet utama responsif (#0054A6 & Font Inter)
│   └── ui.jsx                 # Context SPK, formatter angka/satuan, dan komponen UI bersama
├── uji/
│   ├── acuan.js               # Verifikasi perhitungan terhadap acuan Excel
│   ├── acuan_excel.json       # Nilai referensi hasil Excel (hanya untuk pengujian, tidak dipakai runtime)
│   ├── cek.js                 # Pengujian otomatis lokal, simulasi cloud, dan 6 kondisi gagal
│   └── hubungkan.js           # Utilitas CLI untuk menghubungkan & memverifikasi URL publik Supabase
├── index.html                 # Entry HTML aplikasi
├── supabase.js                # Konstanta URL publik JSON Supabase Storage (tanpa API key)
├── vite.config.js             # Konfigurasi Vite
├── package.json               # Metadata proyek, dependencies, dan npm scripts
├── package-lock.json          # Pengunci versi dependencies untuk npm ci
├── LISENSI.txt                # Lisensi pustaka pihak ketiga
└── README.md                  # Dokumentasi proyek
```

---

## Prasyarat dan Instalasi

Gunakan **Node.js 24** dan **npm**. Setelah meng-clone repository dari GitHub, masuk ke folder proyek yang berisi `package.json` lalu jalankan:

```sh
npm ci
```

---

## Perintah Pengembangan dan Pengujian

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Menjalankan server pengembangan lokal Vite (`http://localhost:5173`). |
| `npm test` | Menjalankan pengujian otomatis perhitungan lokal, simulasi cloud, perubahan input dinamis, dan 6 kondisi fallback (`uji/cek.js`). |
| `npm run cek:cloud` | Memverifikasi koneksi langsung ke URL publik JSON di `supabase.js` dan mencocokkannya dengan dataset awal serta acuan Excel. |
| `npm run hubungkan` | Menyimpan dan memverifikasi URL publik JSON Supabase Storage baru ke `supabase.js`. |
| `npm run build` | Membangun versi produksi ke dalam folder `dist/` (`dist/index.html`). |
| `npm run preview` | Menjalankan server pratinjau lokal untuk menguji hasil build pada folder `dist/`. |

---

## Integrasi Supabase Storage

Aplikasi membaca dataset utama secara **read-only** dari objek JSON publik di Supabase Storage tanpa memerlukan kunci API, token rahasia, atau backend tambahan.

### Cara Menyiapkan Bucket Publik (Jika Memulai dari Proyek Supabase Baru)

1. Buka [Supabase Dashboard](https://supabase.com/dashboard), buat atau buka proyek tugas, lalu masuk ke menu **Storage**.
2. Buat bucket baru bernama `spk-vendor` dengan opsi **Public bucket** aktif.
3. Unggah berkas `data/masukan_chitato.json` langsung di tingkat teratas bucket (jangan mengunggah acuan Excel atau berkas proyek lain).
4. Salin URL publik berkas dengan format:
   `https://PROJECT_REF.supabase.co/storage/v1/object/public/spk-vendor/masukan_chitato.json`
   Pastikan tautan dapat diakses di jendela privat tanpa login, tanpa signed URL, dan tanpa query parameter.
5. Jalankan `npm run hubungkan`, tempel URL publik tersebut, lalu verifikasi dengan `npm run cek:cloud`.

### Indikator Sumber Data

| Indikator | Aksen Warna | Arti |
|---|---|---|
| **Supabase** | Hijau | Aplikasi berhasil mengunduh dan memvalidasi JSON online dari Supabase Storage. |
| **Data lokal** | Abu-abu | `URL_SUPABASE` di `supabase.js` masih kosong; aplikasi memakai salinan lokal. |
| **Data cadangan** | Jingga | URL tersedia tetapi pemuatan gagal, offline, melebihi batas waktu 5 detik, atau struktur tidak valid; aplikasi otomatis beralih ke `data/masukan_chitato.json`. |

### Pemeriksaan Cepat untuk Presentasi

- Dengan internet aktif, skenario awal (`S0`) menghasilkan **Vendor O (`A15`)** pada keempat metode dengan **CR AHP ≈ `0,01351071`** (3 iterasi, Konsisten).
- Pada menu **Perbandingan Hasil**, memilih skenario **`S9` (Prioritas kapasitas)** mengubah pemenang pada keempat metode menjadi **Vendor L (`A12`)** tanpa menulis apa pun ke Supabase; tombol **Kembali ke bobot awal** mengembalikan kondisi ke `S0`.
- Jika koneksi internet diputus lalu halaman dimuat ulang, indikator otomatis berubah menjadi **Data cadangan** dengan hasil perhitungan yang tetap identik.

### Penanganan Kendala Umum

| Gejala | Tindakan |
|---|---|
| HTTP 400, 403, atau 404 | Pastikan bucket `spk-vendor` bersifat publik, nama berkas `masukan_chitato.json` sama persis, dan URL memuat `/storage/v1/object/public/`. |
| Perhitungan atau data berbeda | Unggah ulang berkas asli `data/masukan_chitato.json` (atau dengan nama baru) lalu jalankan ulang `npm run hubungkan`. |
| Gagal mengakses internet saat `npm run cek:cloud` | Periksa koneksi jaringan lalu jalankan ulang. `npm run cek:cloud` sengaja tidak meluluskan pengujian dari data cadangan. |
| Status di `dist/index.html` tetap lokal setelah ubah URL | Jalankan ulang `npm run build` agar berkas produksi menyimpan konfigurasi `supabase.js` terbaru. |

Referensi resmi Supabase Storage: [Membuat bucket](https://supabase.com/docs/guides/storage/buckets/creating-buckets), [Mengunggah berkas](https://supabase.com/docs/guides/storage/quickstart), dan [URL publik](https://supabase.com/docs/guides/storage/serving/downloads).

---

## Konfigurasi Deployment Vercel

Repository ini siap dihubungkan langsung ke **Vercel** melalui integrasi GitHub tanpa memerlukan berkas `vercel.json` maupun environment variable rahasia (karena navigasi menggunakan hash routing `#dashboard` s.d. `#kesimpulan` dan `supabase.js` hanya memuat URL publik read-only).

Gunakan pengaturan proyek Vercel berikut:

| Pengaturan Vercel | Nilai |
|---|---|
| **Framework Preset** | `Vite` |
| **Root Directory** | `./` |
| **Install Command** | `npm ci` |
| **Build Command** | `npm run build` |
| **Output Directory** | `dist` |
| **Node.js Version** | `24.x` |

---

## Memperbarui Website Melalui GitHub

Setelah repository terhubung dengan proyek Vercel, setiap pembaruan yang didorong (*push*) ke branch utama GitHub akan memicu build dan deployment otomatis di Vercel:

1. Lakukan perubahan yang diperlukan pada proyek lokal.
2. Jalankan verifikasi sebelum commit:
   ```sh
   npm test
   npm run cek:cloud
   npm run build
   ```
3. Periksa perubahan dan dorong ke GitHub:
   ```sh
   git status
   git add .
   git commit -m "Ringkasan perubahan"
   git push
   ```
4. Pantau status build otomatis pada dashboard proyek Vercel hingga selesai (*Ready*).
