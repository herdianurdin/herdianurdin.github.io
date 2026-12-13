# Audit Kualitas Konten Python Challenge — PC-CONTENT-001

**Tanggal audit:** 11 Desember 2026
**Status:** Audit awal per 11 Desember 2026; hasil verifikasi Skulpt dan keputusan akhir dicatat pada [laporan lanjutan 13 Desember](AUDIT-CONTENT-REVIEW-2026-12-13.md).
**Target:** branch `feat/python-challenge`, baseline source `faf1cdc`.

## 1. Ringkasan audit

Review dilakukan terhadap 13 file JSON challenge, `schema.mjs`, `python-challenge-content.test.mjs`, `AUTHORING-GUIDE.md`, dan `TEST-CASE-AUTHORING.md`.

| Indikator | Hasil review |
|---|---:|
| Challenge yang direview | 13/13 |
| Total test case publik | 32 |
| Tingkat difficulty | 6 `beginner`, 7 `easy` |
| Rentang order | 10–130, bertambah 10 |
| ID, slug, dan order | Unik pada dataset yang direview |
| Versi challenge | Seluruhnya `1` |
| Judul, problem statement, instruksi ID/EN | Tersedia pada seluruh challenge |
| Temuan P0/P1 yang terbukti | Tidak ditemukan dari review statis |

Seluruh test case bersifat publik dan ditampilkan pada halaman detail. Test tersebut adalah contoh penilaian yang dapat diperiksa pengguna, bukan test tersembunyi atau anti-cheat.

Pemeriksaan ini tidak mengeksekusi starter code atau seluruh solusi terhadap runtime Skulpt. Output di bawah diperiksa secara manual berdasarkan operasi dan fixture; hal itu bukan bukti eksekusi runtime aktual.

## 2. Review urutan pembelajaran

| Order | Challenge | Tujuan belajar utama | Review urutan dan progresi |
|---:|---|---|---|
| 10 | `py-basic-001` — Halo, Python! | `print()` dan output literal | Tepat sebagai pengenalan output tanpa input. Satu test case memadai untuk keluaran literal yang tetap. |
| 20 | `py-basic-002` — Jumlah Dua Angka | `input()`, `int()`, variabel, penjumlahan | Urutan masuk akal setelah output. Dua kasus menguji positif-positif dan negatif-positif; variasi nol atau dua bilangan negatif belum ada. |
| 30 | `py-basic-003` — Luas Persegi Panjang | Dua input integer dan rumus luas | Cocok untuk latihan aritmetika, tetapi domain dimensi belum dinyatakan positif secara eksplisit. |
| 40 | `py-basic-004` — Salam Berdasarkan Nama | Input teks, variabel, penggabungan teks | Memperluas input dari angka ke teks. Kasus nama satu kata dan dua kata sesuai tujuan. |
| 50 | `py-basic-005` — Keliling Persegi Panjang | Input integer dan rumus keliling | Penguatan aritmetika yang konsisten dengan challenge 003; domain dimensi juga perlu diperjelas. |
| 60 | `py-basic-006` — Menit ke Detik | Konversi satuan dengan perkalian | Baik sebagai variasi aritmetika; sudah mencakup nilai nol. |
| 70 | `py-basic-007` — Genap atau Ganjil | Operator modulo dan `if/else` | Transisi ke kondisi sederhana sudah tepat; test mencakup genap, ganjil, dan nol, tetapi belum bilangan negatif. |
| 80 | `py-basic-008` — Positif, Negatif, atau Nol | `if/elif/else` dan tiga cabang | Cakupan tiga cabang lengkap untuk domain yang tertulis. |
| 90 | `py-basic-009` — Bilangan yang Lebih Besar | Perbandingan dua integer dan nilai sama | Test mencakup kedua urutan nilai dan kondisi sama. Instruksi belum mengulang perlakuan nilai sama yang sudah ada pada problem statement. |
| 100 | `py-basic-010` — Lulus atau Perlu Remedial | Kondisi ambang nilai 75 | Test menguji di atas, tepat pada, dan di bawah ambang; sesuai tujuan `>= 75`. |
| 110 | `py-basic-011` — Jumlah dari 1 sampai N | Akumulasi menggunakan `for` | Urutan loop numerik tepat; test mencakup `N=0`, `N=1`, dan `N=5`. |
| 120 | `py-basic-012` — Tabel Perkalian | Loop dengan rentang tetap dan format output berulang | Melanjutkan materi loop dengan format output. Tag belum mencerminkan bahwa soal juga membaca input. |
| 130 | `py-basic-013` — Menghitung Huruf Vokal | Iterasi string, normalisasi huruf, penghitung | Cocok sebagai penutup fondasi loop; test mencakup mixed case, uppercase, dan teks tanpa vokal. |

Secara umum urutan membentuk jalur output → input dan aritmetika → teks/variabel → kondisi → loop numerik → iterasi string. Ada pengulangan aritmetika pada beberapa soal, tetapi masih relevan sebagai latihan penguatan. Belum ada materi list, fungsi, atau struktur data; itu merupakan batas cakupan set 13 soal, bukan defect jika seri ini memang ditujukan sebagai fondasi awal.

## 3. Temuan dan rekomendasi

### CQA-01 — Domain dimensi persegi panjang belum tegas

**Challenge:** `py-basic-003` dan `py-basic-005`
**Prioritas:** P2 — kejelasan spesifikasi.

Problem statement menyebut panjang dan lebar sebagai bilangan bulat, tetapi tidak menyatakan bahwa dimensi harus positif. Secara konteks geometri, panjang dan lebar persegi panjang lazimnya bernilai positif; definisi saat ini secara literal juga mencakup nol dan bilangan negatif.

**Rekomendasi:** jika yang dimaksud adalah ukuran sisi persegi panjang, nyatakan "bilangan bulat positif" dalam problem statement ID/EN. Jangan menambahkan aturan validasi input negatif/invalid kecuali memang menjadi tujuan soal. Karena ini memperjelas domain input, tinjau dampak semantiknya terhadap `challengeVersion` sebelum mengubah data.

### CQA-02 — Instruksi challenge bilangan lebih besar belum menyebut kondisi nilai sama

**Challenge:** `py-basic-009`
**Prioritas:** P2 — konsistensi instruksi.

Problem statement secara eksplisit menyatakan bahwa dua nilai yang sama harus ditampilkan satu kali. Langkah instruksi hanya meminta menampilkan nilai yang lebih besar, sehingga tidak mengulang kondisi sama.

**Rekomendasi:** tambahkan satu langkah singkat pada instruksi ID/EN: bila kedua nilai sama, tampilkan nilai tersebut satu kali. Ini menyelaraskan instruksi dengan kontrak yang sudah tertulis, bukan menambah aturan baru.

### CQA-03 — Tag challenge tabel perkalian belum lengkap

**Challenge:** `py-basic-012`
**Prioritas:** P2 — metadata pembelajaran.

Soal meminta pengguna membaca satu bilangan melalui `input()`, tetapi tag hanya `output`, `arithmetic`, dan `loops`. Tag `input-output` tidak dicantumkan, berbeda dengan sejumlah challenge lain yang memakai input sekaligus output.

**Rekomendasi:** tambahkan tag `input-output` bila tag dimaksudkan untuk menampilkan seluruh konsep interaksi utama pada soal. Perubahan tag saja tidak mengubah kontrak eksekusi.

### CQA-04 — Variasi tanda bilangan belum merata pada beberapa test case

**Challenge:** `py-basic-002`, `py-basic-007`, dan `py-basic-012`
**Prioritas:** P2 — kelengkapan contoh uji.

- `py-basic-002` sudah menguji pasangan positif dan campuran negatif/positif, tetapi belum pasangan negatif-negatif atau input nol.
- `py-basic-007` menyatakan domain bilangan bulat dan sudah menguji nol, genap, serta ganjil, tetapi belum bilangan negatif.
- `py-basic-012` menyatakan satu bilangan bulat tanpa pembatasan tanda; dua fixture saat ini hanya memakai bilangan positif.

**Rekomendasi:** pertimbangkan satu fixture tambahan yang relevan untuk membuktikan perilaku negatif pada 002 dan 007 serta nol atau negatif pada 012. Hindari menambah test hanya untuk mengejar jumlah; setiap fixture harus membuktikan persyaratan yang dinyatakan. Bila perubahan test mengubah kontrak penilaian secara semantik, ikuti aturan `challengeVersion` pada panduan authoring.

## 4. Pemeriksaan test case dan expected output

- Jumlah test case saat ini adalah 32 untuk 13 challenge; per challenge terdapat 1–3 kasus.
- Kasus-kasus yang ada mencakup contoh normal, beberapa kondisi batas, cabang kondisi, variasi teks, dan output multi-baris.
- Pemeriksaan manual terhadap fixture dan expected output tidak menemukan kesalahan hitung yang tampak. Contoh yang diperiksa termasuk penjumlahan, luas/keliling, konversi menit, parity, klasifikasi tanda, perbandingan, ambang nilai, jumlah 1..N, tabel perkalian, serta hitung vokal.
- Setiap expected output menggunakan newline terminal untuk output `print()`; perbandingan runner bersifat exact setelah normalisasi line ending.
- Tidak ditemukan petunjuk yang bertentangan antara starter code dan tugas dari pemeriksaan statis.

**Batas penting:** semua expected output tetap perlu diverifikasi melalui eksekusi test di runtime Skulpt aktual. Pemeriksaan manual dan lolosnya schema/content test tidak membuktikan program Python dijalankan.

## 5. Konsistensi bilingual dan metadata

- Judul, problem statement, instruksi, dan label test case tersedia dalam bahasa Indonesia dan Inggris pada seluruh 13 data.
- Makna kedua bahasa secara umum setara; output yang diwajibkan sengaja sama pada kedua bahasa agar fixture runner konsisten.
- `challengeId`, `slug`, dan `order` unik pada dataset yang diperiksa.
- `challengeVersion` seluruh challenge masih `1`. Audit ini belum mengubah konten, sehingga tidak ada kenaikan versi yang dilakukan.
- `py-basic-012` merupakan ketidaksesuaian tag yang paling jelas. Tag lain secara umum sesuai dengan materi utama.

## 6. Status verifikasi dan keputusan

| Area | Status |
|---|---|
| Review isi 13/13 challenge | Selesai secara statis |
| Urutan, difficulty, ID/slug/order | Tidak ditemukan masalah struktural |
| Kesetaraan bilingual | Tidak ditemukan perbedaan makna yang material |
| Pemeriksaan manual expected output | Tidak ditemukan kesalahan hitung yang tampak |
| Eksekusi seluruh test case dengan Skulpt aktual | Belum dilakukan dalam audit ini |
| Keputusan perubahan konten/versioning | Menunggu review temuan CQA-01 sampai CQA-04 |

Pada saat audit awal ini ditulis, verifikasi Skulpt aktual dan keputusan tindak lanjut CQA masih terbuka. Status akhir PC-CONTENT-001 ditetapkan pada 13 Desember 2026; lihat [laporan lanjutan](AUDIT-CONTENT-REVIEW-2026-12-13.md). Audit awal ini tidak mengubah file challenge JSON atau source code.

## 7. Referensi source

- `src/content/python-challenges/*.json`
- `src/config/challenges/python/schema.mjs`
- `tests/python-challenge-content.test.mjs`
- `docs/python-challenge/AUTHORING-GUIDE.md`
- `docs/python-challenge/TEST-CASE-AUTHORING.md`
- `src/scripts/python-challenge/runner.mjs`
- `src/scripts/python-challenge/runner-controller.mjs`
