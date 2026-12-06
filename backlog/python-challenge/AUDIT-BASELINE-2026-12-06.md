# Python Challenge — Baseline Audit Awal

**Tanggal:** 6 Desember 2026

**Branch:** `feat/python-challenge`

**Commit yang diperiksa:** `8f2c88a9e6eaa0892c59ed0ea73907ee8e98ca7d`

**Ruang lingkup:** pemeriksaan statis alur katalog/detail, progression, IndexedDB, autosave, backup/export, runner, dan integrasi Skulpt.

> Dokumen ini adalah baseline audit awal, bukan pernyataan bahwa Python Challenge sudah lolos QA menyeluruh. Pemeriksaan dilakukan dari source dan test yang ada di branch. Tidak ada browser produksi/preview yang dijalankan dalam audit ini.

## Ringkasan

| Area | Hasil pemeriksaan source/test | Status audit |
|---|---|---|
| Katalog dan pagination | Ada unit test filter, hitungan, pagination, empty state, dan reset halaman ketika filter berubah | Statis cukup; browser QA masih perlu |
| Progression dan lock | Ada unit test prasyarat, versi challenge, completion, dan storage unavailable | Statis cukup; navigasi browser belum dibuktikan |
| IndexedDB dan progress controller | Ada test validasi record, key per versi, transaksi, quota failure, autosave, flush, serta completion sticky | Cakupan unit tersedia; skenario browser dan data lama masih perlu |
| Backup/restore dan ZIP | Ada test parse, schema versi, duplikasi, preview, merge, replace, dan ZIP | Ditemukan satu mismatch batas ukuran (lihat temuan) |
| Runner | Ada test mock untuk input, output, timeout, stop, dan suite deadline | Belum membuktikan perilaku Skulpt aktual |
| Runtime Skulpt | Asset dipin pada 1.2.0 dan loader memakai SRI | Browser/runtime smoke test masih perlu; mode bahasa saat ini implisit |

Pemilik proyek sebelumnya melaporkan `npm test` **250/250 lulus** setelah perbaikan path dokumentasi. `npx astro check` sebelumnya dilaporkan **0 errors, 0 warnings, 0 hints**. Angka tersebut dicatat sebagai laporan dari pemilik proyek, bukan hasil eksekusi ulang dalam audit ini. `package.json` hanya mendefinisikan test runner Node (`node --test tests/*.test.mjs`); tidak terlihat perintah E2E browser seperti Playwright atau Cypress.

## Temuan

### PC-DATA-002 — Batas ukuran solusi tidak konsisten antara penyimpanan dan ekspor

**Prioritas:** P1

**Status:** Terbukti dari source; reproduksi browser belum dilakukan.

**Bukti implementasi:**

- `src/scripts/python-challenge/storage/records.mjs`, fungsi `validateSolutionRecord()`: memvalidasi bahwa `source` adalah string, tetapi tidak memeriksa ukuran byte source.
- `src/scripts/python-challenge/storage/progress-controller.mjs`, fungsi `flushSource()`: meneruskan record solusi ke `storage.saveSolution()` tanpa batas ukuran tambahan.
- `src/scripts/python-challenge/backup.mjs`: menetapkan `MAX_PYTHON_CHALLENGE_SOLUTION_BYTES = 512 * 1024`; backup JSON memeriksa batas ini dan `createPythonChallengeSolutionsZip()` menjalankan validasi snapshot yang sama.
- `src/components/python-challenge/PythonChallengeDetailPage.astro`: textarea editor tidak menetapkan `maxlength` atau batas ukuran yang terlihat.

**Dampak:** solusi yang lebih besar dari 512 KiB dapat tersimpan pada IndexedDB, tetapi ekspor backup yang menyertakan solusi dan ekspor ZIP akan ditolak. Pengguna baru mengetahui masalah ketika mencoba membuat backup/ZIP.

**Reproduksi yang perlu dilakukan di browser:**

1. Buka challenge dan masukkan source dengan ukuran UTF-8 lebih dari 512 KiB.
2. Tunggu status penyimpanan menunjukkan berhasil.
3. Kembali ke katalog, ekspor backup dengan opsi solusi aktif.
4. Ulangi melalui ekspor ZIP.
5. Catat status UI dan pesan error untuk kedua jalur.

**Arah perbaikan:** tetapkan satu kebijakan ukuran yang berlaku konsisten. Pilih salah satu: batasi ukuran source sebelum menyimpan (dengan pesan yang terlihat saat mengetik/menyimpan), atau sesuaikan batas ekspor agar tidak lebih ketat daripada kebijakan penyimpanan dan batas total file. Jangan menambahkan validasi read-only yang dapat membuat solusi lama yang sudah tersimpan menjadi tidak terbaca. Uji batas tepat 512 KiB dan 512 KiB + 1 byte, termasuk teks multibyte UTF-8.

**Acceptance criteria:** source yang diterima sebagai tersimpan dapat diekspor melalui jalur yang didukung; source yang melampaui batas ditolak sebelum status `saved` dan pengguna diberi tahu dengan jelas; data lama tetap dapat dipulihkan.

### PC-RUNTIME-002 — Mode bahasa Skulpt belum ditetapkan secara eksplisit

**Prioritas:** P1 untuk keputusan kompatibilitas; bukan bug soal aktif yang sudah terbukti.

**Status:** Perilaku konfigurasi terverifikasi dari source Skulpt 1.2.0.

**Bukti implementasi:**

- `src/config/integrations/python-playground.ts` memuat Skulpt `1.2.0`.
- `src/scripts/playground/adapters/python/skulpt-python-runtime-adapter.mjs` memanggil `Skulpt.configure()` tanpa properti `__future__`.
- Source resmi tag Skulpt `1.2.0`, `src/env.js`, menetapkan default `Sk.python2` ketika opsi `__future__` tidak diberikan: [Skulpt 1.2.0 — src/env.js](https://github.com/skulpt/skulpt/blob/1.2.0/src/env.js#L101-L108). Mode Python 3 tersedia sebagai `Sk.python3` dan perlu dipilih melalui opsi konfigurasi.

**Dampak:** runtime saat ini menggunakan semantik Python 2 secara default, walaupun antarmuka dan latihan memakai gaya penulisan Python modern. Perbedaan seperti pembagian bilangan bulat (`7 / 2`) dapat membingungkan saat materi berkembang ke topik yang membedakan Python 2 dan Python 3.

**Nuansa penting:** 13 challenge yang saat ini ada terutama menguji `input()`, konversi `int`, aritmetika dasar, percabangan, loop, dan string; pada pemeriksaan konten ini tidak ditemukan test yang secara eksplisit menguji pembagian `/` atau fitur khusus Python 3. Karena itu, temuan ini adalah keputusan kompatibilitas yang harus ditetapkan, bukan bukti bahwa 13 challenge saat ini gagal. Builtin `input` pada source Skulpt 1.2.0 juga dipetakan ke `raw_input`, jadi jangan menyimpulkan bahwa fixture teks untuk `input()` otomatis rusak karena default Python 2.

**Tindak lanjut:** putuskan apakah produk mengajarkan Python 3. Jika ya, tetapkan `__future__: Skulpt.python3` pada adapter dan tambahkan smoke test dengan perilaku pembeda, misalnya `7 / 2`, `print("A", end="")`, serta `input()` fixture. Jika sengaja mempertahankan mode Python 2, jelaskan di batasan runtime dan hindari mengiklankan kompatibilitas Python 3 penuh.

**Acceptance criteria:** dialect runtime ditetapkan eksplisit, ditulis di dokumentasi aktif, dan dibuktikan oleh test yang benar-benar menggunakan Skulpt 1.2.0.

## Cakupan unit test yang ditemukan

- `tests/python-challenge-catalog-view.test.mjs`: filter unfinished/completed, jumlah kartu, pagination, reset/clamp halaman, dan empty state.
- `tests/python-challenge-access.test.mjs`: akses challenge pertama, prasyarat berurutan, versi saat ini, completion yang sudah ada, dan storage unavailable.
- `tests/python-challenge-indexeddb.test.mjs`: compound key, isolasi versi, validasi record, transaction update, blocked open, quota failure, versionchange, snapshot, dan import.
- `tests/python-challenge-progress-controller.test.mjs`: restore, autosave debounce, flush sebelum run, attempt count, sticky completion, dan kegagalan write.
- `tests/python-challenge-backup.test.mjs`: parse/format, future schema version, duplicate record, preview, ZIP, dan path collision.
- `tests/python-challenge-runner.test.mjs`: seluruh skenario runner memakai runtime mock.
- `tests/python-challenge-runtime-loader.test.mjs` dan `tests/python-runtime-adapter.test.mjs`: loader dan adapter diuji dengan document/Skulpt mock; bukan runtime CDN aktual di browser.

## Skenario browser yang belum dapat ditutup dari audit statis

1. Buka langsung setiap route ID/EN, refresh, browser Back/Forward, dan language switch dari halaman detail.
2. Uji semua 13 challenge: kartu, urutan, akses terkunci/terbuka, hasil selesai, dan tautan challenge berikutnya.
3. Uji IndexedDB normal, storage unavailable, quota/write failure, reload saat autosave tertunda, dan dua tab pada origin yang sama.
4. Uji backup JSON dengan/ tanpa solusi, merge, replace, file malformed/future schema, serta ZIP dan `.py`.
5. Jalankan Skulpt 1.2.0 aktual dari CDN: beberapa case berturut-turut, `input()`, syntax/runtime error, timeout, Stop pada loop dan input, output limit, serta CDN gagal.
6. Catat browser/OS, locale, hasil expected/actual, dan screenshot untuk setiap kegagalan.

## Keputusan status backlog

- `PC-FUNC-001`: unit-level logic sudah memiliki cakupan; belum selesai sampai matriks browser navigasi dan state selesai.
- `PC-DATA-001`: temuan `PC-DATA-002` perlu ditangani; browser restore/recovery dan batas ukuran perlu diverifikasi.
- `PC-RUNTIME-001`: belum selesai; mock unit test tidak menggantikan smoke test Skulpt aktual.
- Belum ada perubahan source fitur pada baseline ini. Simpan hasil browser QA sebelum melakukan perbaikan agar bisa dibandingkan dengan kondisi sebelum patch.

## Sumber kode dan verifikasi eksternal

Semua path source/test pada bagian ini merujuk ke commit yang tertulis di header. Referensi mode Python mengacu pada source resmi Skulpt tag `1.2.0`, bukan dokumentasi terbaru/master: [env.js](https://github.com/skulpt/skulpt/blob/1.2.0/src/env.js), [builtin.js](https://github.com/skulpt/skulpt/blob/1.2.0/src/builtin.js#L1029-L1045).
