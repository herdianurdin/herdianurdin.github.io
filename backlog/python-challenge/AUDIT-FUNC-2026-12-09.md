# PC-FUNC-001 — Audit Fungsional Python Challenge

**Tanggal audit:** 9 Desember 2026
**Branch:** `feat/python-challenge`
**Commit source yang diperiksa:** `0d94ee42a71cc78aecebb4d26dca5bd6171e891e`
**Jenis audit:** review statis source dan test otomatis; bukan QA browser langsung.

> Dokumen ini mencatat hasil pemeriksaan source yang tersedia pada commit di atas. Tidak ada perubahan source fitur atau pengujian browser yang dijalankan dalam audit ini. Working tree lokal pemilik proyek hanya dapat diverifikasi melalui output yang dikirimkan pemilik proyek.

## 1. Ringkasan hasil

| Area | Hasil review source/test | Status |
|---|---|---|
| Katalog, filter, pagination | Logika view memisahkan kartu belum selesai/selesai, menghitung pagination berdasarkan filter aktif, reset halaman saat filter berubah, dan menangani empty state. Unit test terkait tersedia. | Lulus review statis; browser belum diverifikasi |
| Progression dan lock | Halaman detail memuat seluruh challenge sebelumnya sebagai prasyarat. Pemeriksaan progress mencocokkan `challengeId` dan `challengeVersion`; prasyarat pertama yang belum selesai menjadi alasan lock. | Lulus review statis; browser belum diverifikasi |
| Route ID/EN dan navigasi next | Kedua route membangun daftar berdasarkan `order` yang sama. Next challenge mengikuti urutan koleksi dan kembali ke katalog pada item terakhir. | Lulus review statis; browser belum diverifikasi |
| Runner dan hasil | Runner memproses test case berurutan, menampilkan hasil per case, dan akses eksekusi diperiksa kembali oleh controller. Dialog sukses mensyaratkan hasil `passed` serta progress berstatus `completed` setelah disimpan. | Lulus review statis terhadap alur; runtime nyata dikecualikan |
| Inisialisasi editor dan tombol Run | Access controller dapat mengaktifkan tombol Run sebelum listener runner dipasang setelah pemuatan CodeMirror. | Temuan P2 |
| Lokalisasi tag | Peta label pada katalog lengkap, sedangkan detail hanya memetakan 4 dari 8 tag yang benar-benar digunakan. | Temuan P2 |

Tidak ditemukan jalur pada implementasi statis yang secara langsung melewati pemeriksaan prasyarat untuk tantangan lanjutan. Ini bukan kontrol keamanan: halaman, test case, dan logika progression berada di sisi client dan tidak dapat dianggap sebagai penilaian anti-kecurangan.

## 2. Temuan

### PC-FUNC-001-F01 — Tombol Run aktif sebelum runner siap

**Severity:** P2 — masalah timing/interaksi UI.
**Status:** Terbukti dari urutan inisialisasi source; reproduksi browser belum dilakukan.

**Bukti source:**

- `src/scripts/python-challenge-editor.js`, fungsi `mountEditor()`: `initializePythonChallengeAccess()` dipanggil lebih dahulu, kemudian fungsi menunggu `ensureCodeMirror()`, baru memanggil `initializeRunnerForEditor()` setelah editor dibuat atau pemuatan editor gagal.
- `src/scripts/python-challenge/progress-page-controller.mjs`, fungsi `initializePythonChallengeAccess()`: pada jalur tanpa prasyarat dan jalur progress valid, fungsi mengubah `runButton.disabled` menjadi `false`.
- `src/scripts/python-challenge/runner-controller.mjs`, fungsi `initializePythonChallengeRunner()`: listener klik Run baru dipasang saat controller tersebut diinisialisasi.
- `src/components/python-challenge/PythonChallengeDetailPage.astro` memang merender tombol Run dalam keadaan `disabled`, tetapi access controller melepas status disabled sebelum listener tersedia.

**Dampak:** pada jaringan lambat atau ketika asset CodeMirror tertunda, tombol terlihat aktif tetapi klik belum memiliki handler. Klik pengguna tidak menjalankan test dan tidak memberi umpan balik. Saat pemuatan gagal, fallback pada akhirnya memasang runner, tetapi jeda sebelum fallback tetap ada.

**Cara reproduksi yang disarankan:**

1. Buka detail challenge pertama atau challenge yang sudah terbuka.
2. Aktifkan throttling jaringan pada DevTools sehingga file CodeMirror tertunda.
3. Amati tombol Run setelah pemeriksaan akses selesai tetapi sebelum event `python-challenge:editor-ready` atau status editor `fallback`.
4. Klik Run selama jeda tersebut. Klik tidak ditangani karena listener runner belum dipasang.
5. Ulangi dengan memblokir asset CodeMirror; pastikan fallback akhirnya mengaktifkan tombol setelah listener tersedia.

**Arah perbaikan:** biarkan tombol tetap disabled selama access/editor/runner bootstrap. Access controller cukup menetapkan `data-challenge-access` dan tampilan locked/unlocked; runner controller mengaktifkan tombol setelah memasang listener. Jalur fallback juga harus melewati urutan yang sama. Jangan mengubah aturan progression.

**Acceptance criteria remediation:** tombol Run tetap disabled sampai listener terpasang; setelah runner siap, tombol hanya aktif saat `data-challenge-access="unlocked"`; challenge terkunci dan storage gate tetap tidak dapat menjalankan test.

### PC-FUNC-001-F02 — Empat tag tidak dilokalkan pada halaman detail

**Severity:** P2 — inkonsistensi lokalisasi, bukan blocker eksekusi.
**Status:** Terbukti dari source dan data konten.

**Bukti source/data:**

- `src/components/python-challenge/PythonChallengeCatalogPage.astro` memiliki label untuk 8 tag.
- `src/components/python-challenge/PythonChallengeDetailPage.astro` hanya memetakan `fundamentals`, `output`, `input-output`, dan `arithmetic`; tag lain jatuh ke fallback `tag.replaceAll("-", " ")`.
- 13 file challenge aktif menggunakan 8 tag: `arithmetic`, `conditionals`, `fundamentals`, `input-output`, `loops`, `output`, `strings`, dan `variables`.
- Dictionary ID/EN sudah menyediakan label untuk `variables`, `conditionals`, `loops`, dan `strings`.

**Dampak:** pada halaman detail, empat tag tersebut tampil sebagai teks fallback yang tidak mengikuti bahasa halaman. Contoh pada bahasa Indonesia: `variables`, `conditionals`, `loops`, dan `strings` tidak tampil sebagai label Indonesia. Katalog sudah melokalkan keempatnya dengan benar.

**Cara reproduksi yang disarankan:** buka detail challenge yang menggunakan masing-masing tag di route ID dan EN, lalu bandingkan label di kartu katalog dengan label metadata pada header detail.

**Arah perbaikan:** samakan peta `tagLabels` halaman detail dengan katalog atau ekstrak satu helper bersama agar kedua halaman tidak memiliki daftar label berbeda.

**Acceptance criteria remediation:** semua delapan tag yang aktif menampilkan label sesuai locale pada katalog dan detail, tanpa mengubah nilai tag pada data JSON.

## 3. Alur yang lolos pemeriksaan statis

### Katalog

`catalog-view-controller.mjs` membentuk daftar aktif dari state progress, memindahkan kartu ke grup completed/unfinished, memperbarui hitungan, membatasi item per halaman, mereset halaman saat filter berubah, dan meng-clamp halaman saat jumlah item berubah. Test `tests/python-challenge-catalog-view.test.mjs` mencakup default filter, hitungan, filter kosong, pagination per filter, batas previous/next, serta reset/clamp halaman.

### Sequential unlock

Kedua file route detail ID/EN mengurutkan collection berdasarkan `order`, lalu mengirim semua record sebelumnya sebagai prasyarat. `getChallengeAccessState()` hanya menganggap prasyarat selesai jika `challengeId` dan `challengeVersion` cocok. Tantangan yang sudah memiliki record completion versinya sendiri tetap dapat diakses walaupun ada celah pada progress lama; perilaku sticky ini secara eksplisit diuji.

`initializePythonChallengeAccess()` memeriksa repository progress sebelum mengaktifkan challenge yang memiliki prasyarat. Bila penyimpanan gagal, challenge lanjutan ditutup. Tombol Run juga memeriksa `data-challenge-access` saat klik, bukan hanya mengandalkan tampilan lock.

### Navigasi dan hasil runner

Route detail ID dan EN menggunakan urutan koleksi yang sama tetapi membangun URL lokal sesuai locale. Next challenge dihitung dari urutan koleksi, bukan aritmetika slug/ID. Pada halaman terakhir, tautan hasil kembali ke katalog.

`runner-controller.mjs` menolak run jika akses tidak `unlocked`, memproses hasil case, menyimpan hasil attempt, dan hanya menampilkan tautan next/return ketika test suite lulus serta repository mengembalikan progress `completed`. Detail isolasi interpreter, timeout browser yang sesungguhnya, serta cancellation Skulpt tidak dinyatakan lulus di sini; itu tetap berada di `PC-RUNTIME-001`.

## 4. Cakupan test otomatis yang ditemukan

| Test | Cakupan relevan |
|---|---|
| `tests/python-challenge-catalog-view.test.mjs` | Filter, hitungan, empty state, pagination, reset/clamp halaman |
| `tests/python-challenge-catalog.test.mjs` | Struktur katalog, halaman ID/EN, akses sequential, hidrasi dashboard |
| `tests/python-challenge-progression.test.mjs` | Prasyarat belum lengkap, versi progress, sticky completion, next href |
| `tests/python-challenge-access.test.mjs` | Challenge pertama, lock/unlock direct page, versi saat ini, storage unavailable |
| `tests/python-challenge-run-gating.test.mjs` | Gate run, syarat persist completion, state cancelled, source-save warning |
| `tests/python-challenge-runner.test.mjs` | Urutan case, stdin/stdout, error, timeout, Stop, suite deadline, callback |
| `tests/python-challenge-content.test.mjs` | Schema content, keunikan ID/slug/order, jumlah challenge, route, test publik |

Banyak pengujian menguji unit controller dengan mock/fake DOM atau memeriksa pola source. Pengujian tersebut berguna untuk logika deterministik, tetapi tidak membuktikan timing event, rendering dialog, navigasi browser, CDN, atau integrasi Skulpt aktual.

## 5. QA browser yang masih wajib

| ID | Skenario | Expected result | Actual |
|---|---|---|---|
| B-01 | Buka katalog ID dan EN, refresh, switch bahasa | Route katalog sesuai locale; jumlah dan urutan kartu sama | Belum diuji |
| B-02 | Buka langsung detail challenge 1 dan challenge 2 tanpa progress | Challenge 1 dapat dijalankan; challenge 2 terkunci dan menautkan prasyarat | Belum diuji |
| B-03 | Selesaikan challenge pertama, buka challenge kedua | Progress tersimpan lalu challenge kedua terbuka | Belum diuji |
| B-04 | Selesaikan challenge dengan gap pada progress lama | Aturan sticky completion tetap konsisten dengan unit test | Belum diuji |
| B-05 | Filter selesai/belum selesai pada katalog dengan lebih dari 9 kartu | Hitungan, kartu, empty state, dan pagination konsisten | Belum diuji |
| B-06 | Gunakan Back/Forward dan refresh dari detail ID/EN | URL, halaman, dan locale tetap benar | Belum diuji |
| B-07 | Throttle CodeMirror dan klik Run sebelum editor siap | Tombol tidak tampak aktif sebelum listener tersedia | Belum diuji; terkait F01 |
| B-08 | Gagalkan load CodeMirror | Textarea fallback muncul; Run aktif setelah runner terpasang | Belum diuji |
| B-09 | Test pass tetapi penyimpanan completion gagal | Dialog tidak menyatakan sukses dan next link tidak muncul | Belum diuji |
| B-10 | Buka detail dengan semua delapan tag pada ID/EN | Seluruh label mengikuti bahasa halaman | Belum diuji; terkait F02 |

Untuk tiap skenario, catat browser/OS, locale, status storage, expected/actual, dan screenshot bila ada kegagalan. QA runtime Skulpt seperti isolasi case, timeout, Stop, input, dan output cap tetap dicatat dalam `PC-RUNTIME-001` agar cakupannya tidak tercampur.

## 6. Keputusan status

`PC-FUNC-001` tetap **In Progress**. Review statis menunjukkan logika dasar katalog, progression, dan next navigation telah didukung unit test, tetapi dua temuan P2 masih perlu diperbaiki dan matriks browser belum dijalankan. Item baru dapat ditutup setelah remediation diuji otomatis dan skenario browser yang relevan memiliki hasil expected/actual.

Tidak ada klaim bahwa keseluruhan Python Challenge lolos QA browser, dan tidak ada perubahan source fitur pada audit ini.
