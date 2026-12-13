# Hasil QA Manual Keamanan dan Privasi Python Challenge — PC-SEC-001

**Tanggal QA:** 12 Desember 2026  
**Branch target:** `feat/python-challenge`  
**Dokumen audit statis:** `AUDIT-SEC-2026-12-11.md`  
**Status:** Ditutup pada 12 Desember 2026; dua risiko residual diterima untuk versi Python Challenge saat ini dengan mitigasi berupa pemberitahuan transparan ID/EN.

## 1. Ringkasan hasil

Pengujian browser yang dilaporkan pengguna mendukung temuan audit statis: output Python ditampilkan sebagai teks, file backup invalid ditolak sebelum mengubah data lokal, persetujuan Replace tidak terbawa ke preview baru, source tidak terlihat dikirim melalui Fetch/XHR selama uji, data lokal/backup terbaca sebagai teks biasa, dan fallback editor/runtime berfungsi saat aset CDN gagal dimuat.

Tidak ditemukan exploit aktif atau jalur pengiriman source ke server pada alur Python Challenge yang diuji. Kesimpulan ini terbatas pada fitur dan skenario yang direview; bukan sertifikasi keamanan seluruh situs atau jaminan bahwa interpreter merupakan sandbox terisolasi.

## 2. Matriks QA manual

| ID | Skenario | Hasil | Catatan pengujian |
|---|---|---|---|
| SEC-QA-01 | Cetak string payload `<img src=x onerror=alert(1)>` dan `<script>alert(1)</script>`. | **Lulus** | Kedua payload tampil literal di output; tidak ada popup `alert(1)`. Pesan expected-output mismatch muncul karena kode uji bukan jawaban challenge, bukan indikasi XSS. |
| SEC-QA-02 | Periksa konten challenge aktif yang mengandung karakter HTML khusus. | **N/A** | Pemeriksaan 13 file JSON challenge pada checkpoint audit tidak menemukan karakter `<`, `>` atau `&` pada konten/instruksi/starter code/test. Tidak ada fixture aktif yang valid untuk skenario ini. Jika konten semacam itu ditambahkan kelak, pengujian rendering perlu diulang. |
| SEC-QA-03a | Import file dengan JSON rusak. | **Lulus** | Aplikasi menampilkan `The selected file is not valid JSON.`; preview tidak muncul dan data lokal tidak berubah. |
| SEC-QA-03b | Import JSON valid dengan `format` yang tidak dikenal. | **Lulus** | Aplikasi menampilkan `The selected file is not a Python Challenge backup.`; data lokal tidak berubah. |
| SEC-QA-03c | Import backup dengan `schemaVersion: 999`. | **Lulus** | Aplikasi menampilkan `Unsupported backup schema version: 999.`; data lokal tidak berubah. |
| SEC-QA-03d | Import backup yang memiliki record solusi duplikat untuk challenge-version yang sama. | **Lulus** | Aplikasi menampilkan `solutions[1] duplicates a challenge-version record.`; data lokal tidak berubah. |
| SEC-QA-03e | Import file berukuran 10 MiB + 1 byte. | **Lulus** | Aplikasi menampilkan `File backup melebihi batas 10 MiB.`; file ditolak dan data lokal tidak berubah. |
| SEC-QA-04 | Replace tanpa persetujuan, lalu bersihkan preview dan pilih ulang file. | **Lulus** | Checkbox wajib dicentang; tombol Import nonaktif tanpa persetujuan. Setelah Cancel/preview dibersihkan dan file dipilih kembali, persetujuan reset dan tombol kembali nonaktif. Import Replace tidak benar-benar dijalankan untuk menghindari penghapusan data uji. |
| SEC-QA-05 | Pantau Network saat menjalankan kode penanda. | **Lulus terbatas** | Pada pemeriksaan Fetch/XHR, tidak ditemukan request yang membawa source atau penanda `SEC-QA-05-LOCAL-ONLY`. Review source juga tidak menemukan mekanisme upload pada alur fitur yang diperiksa. Uji ini tidak mengaudit seluruh request pihak ketiga atau seluruh kode situs di luar cakupan Challenge. |
| SEC-QA-06 | Periksa IndexedDB dan file backup hasil ekspor. | **Lulus** | Record IndexedDB dan backup JSON dapat dibaca sebagai teks biasa. Ini mengonfirmasi temuan bahwa data tidak dienkripsi oleh aplikasi; hasil ini bukan temuan kegagalan validasi. |
| SEC-QA-07a | Blokir aset CDN CodeMirror. | **Lulus** | CodeMirror gagal dimuat; textarea biasa tetap dapat digunakan dan pesan fallback tampil: `Editor kode tidak dapat dimuat. Kamu masih dapat menulis pada area teks di bawah ini.` |
| SEC-QA-07b | Blokir aset CDN Skulpt dan periksa kegagalan runtime. | **Lulus menurut konfirmasi akhir pengguna** | Pengguna mengonfirmasi pengujian kegagalan Skulpt telah dilakukan dan seluruh hasil akhir sesuai harapan. Detail pesan akhir tidak ditranskripsikan. Satu percobaan awal sempat tertahan pada status editor `Menyiapkan editor kode...`; kondisi halaman pulih setelah aturan blocking dinonaktifkan. |

## 3. Temuan non-keamanan: umpan balik import sebaiknya memakai modal

Pengguna menilai bahwa hasil import yang gagal maupun berhasil sebaiknya disampaikan melalui modal, bukan hanya status teks inline. Ini merupakan temuan UX yang valid untuk ditindaklanjuti, tetapi **bukan kerentanan keamanan** dan tidak mengubah hasil validasi backup.

Kandidat backlog terpisah:

- Tampilkan modal hasil import yang konsisten untuk sukses maupun gagal.
- Untuk sukses, tampilkan ringkasan record yang masuk/diperbarui/diabaikan.
- Untuk gagal, tampilkan alasan penolakan dan tindakan yang dapat dilakukan pengguna.
- Pertahankan status teks/ARIA live sebagai umpan balik aksesibilitas, dan pastikan fokus keyboard dikelola dengan benar.
- Jangan menampilkan modal sukses sebelum transaksi IndexedDB selesai dan hasilnya dipastikan.

Temuan ini belum mengubah source code dan belum diberi ID backlog baru. Perlu dimasukkan sebagai item UX tersendiri ketika prioritas remediation dibahas.

## 4. Risiko residual yang diterima untuk versi saat ini

Dua batas produk utama tetap ada dan telah diverifikasi dalam audit statis:

1. **Runtime client-side bukan security sandbox terisolasi.** Skulpt berjalan di main thread halaman, tidak ditemukan hard memory quota, dan tidak ada isolasi Worker/iframe. Timeout, cancellation kooperatif, serta batas output membantu mengurangi risiko, tetapi tidak setara dengan isolasi proses/OS. Operasi yang memblokir atau alokasi memori besar masih dapat mengganggu tab.
2. **Source dan backup tidak dienkripsi oleh aplikasi.** IndexedDB dan backup JSON dapat dibaca sebagai teks biasa. JavaScript same-origin yang berhasil dijalankan pada origin sama dapat mengakses IndexedDB.

Mitigasi untuk versi saat ini adalah pemberitahuan keamanan dan privasi dalam bahasa Indonesia/Inggris pada dialog informasi, anjuran agar pengguna tidak memasukkan password/token/kredensial, serta perlakuan backup sebagai file pribadi. Pemilik proyek menerima risiko residual tersebut untuk versi ini. Penerimaan risiko tidak berarti runtime telah menjadi sandbox terisolasi atau data telah dienkripsi. Perubahan ke Worker/iframe terisolasi atau enkripsi backup tetap merupakan pekerjaan arsitektur tersendiri yang memerlukan desain dan QA khusus.

## 5. Keputusan penerimaan risiko dan penutupan

Pada 12 Desember 2026, pemilik proyek menerima dua risiko residual untuk versi Python Challenge saat ini: (1) runtime berjalan pada main thread browser tanpa isolasi proses atau batas memori keras; dan (2) data IndexedDB serta backup JSON/ZIP tidak dienkripsi oleh aplikasi.

Penerimaan risiko didasarkan pada sifat fitur sebagai alat latihan edukasi client-side, adanya batas waktu/batas output/cancellation kooperatif, validasi backup, tidak ditemukannya mekanisme upload source pada alur yang direview, serta pemberitahuan batas eksekusi dan privasi dalam bahasa Indonesia dan Inggris. Risiko tetap dicatat dan dapat ditinjau ulang jika model ancaman, skala penggunaan, atau arsitektur berubah.

**Keputusan:** PC-SEC-001 ditutup dengan status **Done — residual risks accepted for this release**. Penutupan ini tidak menyatakan produk bebas risiko dan tidak menggantikan audit keamanan untuk keseluruhan situs.

Temuan modal hasil import tetap merupakan kandidat backlog UX terpisah dan bukan temuan kerentanan PC-SEC-001.

## 6. Validasi akhir implementasi

- Pengguna melaporkan **262 test berhasil, tanpa error** setelah perubahan pemberitahuan keamanan/privasi.
- Pengguna mengonfirmasi `npm run build` berjalan aman tanpa error.
- Pengguna menguji `npm run preview`; perilakunya dikonfirmasi aman dan sesuai dengan `npm run dev`.
- Dialog pemberitahuan ID/EN, desktop, mobile, dan zoom 200% dikonfirmasi aman oleh pengguna.
- `git diff --check` dilaporkan bersih sebelum proses penutupan ini.

## 7. Batas bukti

Hasil browser di atas berasal dari pengujian manual pengguna, bukan sesi browser yang direkam atau instrumentasi otomatis. Beberapa detail lingkungan (versi browser, OS build, tanggal/jam tiap skenario) tidak dicatat. SEC-QA-05 secara khusus terbatas pada pemeriksaan Fetch/XHR yang dilaporkan. SEC-QA-07b dinyatakan lulus berdasarkan konfirmasi akhir pengguna, tetapi teks pesan runtime final tidak disalin ke log.