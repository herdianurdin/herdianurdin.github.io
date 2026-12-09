# PC-DATA-001 — Audit Penyimpanan dan Portabilitas Python Challenge

**Tanggal audit:** 9 Desember 2026
**Branch:** `feat/python-challenge`
**Commit source yang ditinjau:** `0d94ee42a71cc78aecebb4d26dca5bd6171e891e`
**Jenis audit:** review statis source, kontrak unit test, dan dokumentasi. Native IndexedDB multi-tab belum diuji ulang dalam audit ini.

> Audit ini berfokus pada integritas data dan keselamatan restore. Source yang ditinjau berasal dari commit yang tercantum. Perubahan lokal pengguna yang belum di-commit tidak otomatis tercakup kecuali disebutkan.

## 1. Ringkasan

Secara umum fondasi penyimpanan cukup baik:

- IndexedDB memisahkan object store `progress` dan `solutions`; compound key `[challengeId, challengeVersion]` menjaga data per versi challenge.
- Operasi read-modify-write progress berada dalam satu transaksi read-write.
- `readSnapshot()` membaca kedua store dalam satu read-only transaction.
- Import merge dan replace menulis kedua store dalam satu transaksi read-write, dan wrapper repository menunggu transaksi selesai sebelum mengembalikan sukses.
- Validasi record, duplicate key, ukuran backup JSON, jumlah record, ukuran agregat ZIP, dan rollback transaksi sudah memiliki test.
- Autosave source menggunakan debounce 500 ms dan `beginAttempt()` melakukan flush sebelum mencatat attempt. Kegagalan source-save dipisahkan dari keberhasilan penulisan progress.

Namun, ada satu temuan P1 yang nyata pada konfirmasi destructive replace dan satu risiko P2 untuk skenario multi-tab.

## 2. Temuan

### PC-DATA-001-F01 — Konfirmasi Replace dapat terbawa ke file backup berikutnya

**Severity:** P1 — risiko penghapusan data lokal tanpa konfirmasi baru untuk file yang berbeda.
**Status:** Terbukti dari source; belum ada regression test perilaku pada baseline yang ditinjau.

**Bukti source:**

- `src/scripts/python-challenge/portability-controller.mjs`, `clearPreview()`: membersihkan `pendingBackup`, `pendingPreview`, dan tampilan preview, tetapi tidak mereset `strategySelect.value` atau `replaceCheckbox.checked`.
- Handler `fileInput` memanggil `clearPreview()` setiap kali file baru dipilih.
- `updateImportControls()` hanya membersihkan checkbox ketika strategi bukan `replace`. Jika strategi masih `replace` dan checkbox sebelumnya sudah dicentang, `showPreview()` untuk file baru akan mengaktifkan tombol import tanpa meminta checkbox dicentang kembali.
- Handler Cancel juga memanggil `clearPreview()`, sehingga konfirmasi lama dapat terbawa setelah pembatalan.
- `tests/python-challenge-portability-ui.test.mjs` hanya memeriksa keberadaan wiring/selector dan string konfirmasi; belum mensimulasikan pergantian file setelah Replace dipilih.

**Reproduksi:**

1. Pilih backup A dan tunggu preview muncul.
2. Pilih strategi `replace`, lalu centang konfirmasi.
3. Batalkan preview atau langsung pilih file backup B.
4. Setelah preview B muncul, strategi masih `replace` dan checkbox lama masih dapat tetap tercentang.
5. Tombol Import dapat aktif tanpa persetujuan ulang yang spesifik untuk backup B.

**Dampak:** pengguna dapat mengganti seluruh dua object store dengan backup berbeda dari yang sebelumnya mereka konfirmasi. Karena `replace` menghapus record lokal yang tidak ada di backup, ini berpotensi menghilangkan progres dan solusi.

**Remediasi yang disiapkan:** saat `clearPreview()` dijalankan, reset strategi ke `merge` dan kosongkan checkbox Replace. Setiap backup baru harus melewati preview dan keputusan Replace yang baru.

**Acceptance criteria:** setelah Cancel, pergantian file, preview gagal, atau import selesai, tidak ada persetujuan Replace yang terbawa; strategi kembali ke `merge`; untuk memilih `replace`, pengguna harus memilih ulang strategi dan mencentang konfirmasi.

### PC-DATA-001-F02 — Preview Replace bisa kedaluwarsa ketika data berubah dari tab lain

**Severity:** P2 — risiko mismatch informasi dampak restore pada penggunaan multi-tab.
**Status:** Risiko yang teridentifikasi dari alur source; perlu reproduksi browser multi-tab.

**Bukti source:**

- Handler pemilihan file mengambil `localSnapshot` dan membentuk preview dari snapshot pada saat file dipilih.
- Ketika tombol import ditekan, controller langsung memanggil `repository.importSnapshot(pendingBackup, strategy)` tanpa membaca ulang kondisi lokal atau membandingkannya dengan snapshot preview.
- Untuk strategi `replace`, repository menjalankan `clear()` terhadap kedua object store, lalu menulis isi backup dalam satu transaksi.

**Skenario risiko:**

1. Tab A memilih backup dan melihat preview Replace.
2. Tab B pada origin yang sama menyimpan progres atau solusi baru.
3. Tab A mengonfirmasi Replace berdasarkan preview lama.
4. Transaksi Replace menghapus seluruh data lokal terkini, termasuk record yang ditambahkan Tab B setelah preview dibuat.

**Dampak:** transaksi tetap atomik, tetapi jumlah/daftar data yang akan hilang bisa lebih besar dari yang diperlihatkan pada preview saat pengguna memberi konfirmasi.

**Arah perbaikan:** sebelum menerapkan Replace, baca ulang snapshot lokal. Jika berbeda dari snapshot yang dipakai untuk preview, perbarui preview dan minta konfirmasi baru. Alternatifnya, gunakan mekanisme koordinasi/lock lintas-tab yang benar-benar mencakup seluruh proses preview hingga commit. Jangan hanya membandingkan jumlah record; bandingkan isi record dan key.

**Acceptance criteria:** perubahan lokal dari tab lain setelah preview tidak dapat dihapus menggunakan konfirmasi lama tanpa preview dan persetujuan ulang yang mencerminkan data terbaru.

## 3. Kontrak yang sudah diperiksa

### IndexedDB repository

- `src/scripts/python-challenge/storage/indexeddb-repository.mjs`
  - Database: `jurnal-it-python-challenge`, schema version `1`.
  - Store: `progress`, `solutions`; keduanya memakai compound key challenge/version.
  - `withTransaction()` menunggu request/work dan event penyelesaian transaksi; error/abort tidak dilaporkan sebagai sukses.
  - `updateProgress()` membaca dan menulis record di dalam transaksi read-write.
  - `readSnapshot()` membaca progress dan solutions dalam satu transaksi read-only.
  - `importSnapshot()` memvalidasi strategi, array, record, serta duplicate key sebelum menulis. Merge menghitung hasil dari data lokal yang dibaca dalam transaksi; Replace membersihkan dan mengisi kedua store dalam satu transaksi.
  - `onblocked` mengembalikan error `database_blocked`; `onversionchange` menutup koneksi dan memungkinkan repository membuka ulang.

### Progress dan autosave

- `src/scripts/python-challenge/storage/progress-controller.mjs`
  - Debounce source-save: 500 ms.
  - Saat Run dimulai, `beginAttempt()` memanggil `flushSource()` terlebih dahulu.
  - Source-save failure dikembalikan sebagai `sourceSaveResult` terpisah; progress masih dapat disimpan dan run tetap dapat berlangsung.
  - `finishAttempt()` hanya mengembalikan `saved` setelah operasi update progress berhasil. UI seharusnya tidak mengklaim completion bila write gagal.
  - Completion bersifat sticky: percobaan gagal setelah completion tidak menurunkan status menjadi `in_progress`. Ini merupakan kebijakan produk yang sudah diuji, bukan otomatis sebuah defect.
  - `navigator.storage.persist()` best-effort, bukan jaminan browser tidak akan menghapus data.

### Backup, restore, dan ZIP

- `src/scripts/python-challenge/backup.mjs`
  - JSON: schema version `1`, maksimal 10 MiB UTF-8 untuk keseluruhan file dan maksimal 1.000 record pada masing-masing array.
  - ZIP: maksimal 50 MiB total source UTF-8 sebelum kompresi.
  - Source di atas batas lama 512 KiB didukung oleh test IndexedDB dan backup.
  - Merge progress mempertahankan completion, memakai metadata run dengan `updatedAt` terbaru, dan memakai `max(attemptCount)` alih-alih menjumlahkan hitungan dari dua backup.
  - Merge solution memilih record dengan `updatedAt` lebih baru; tie mempertahankan record lokal.
  - Versi challenge yang tidak ada di katalog aktif tetap dapat disimpan sebagai record arsip dan tidak otomatis membuka challenge aktif.

## 4. Cakupan test yang ada dan batasnya

Test yang relevan:

- `tests/python-challenge-indexeddb.test.mjs`: schema store/key, round-trip, version isolation, malformed record, atomic update, quota failure, blocked open, versionchange, snapshot, merge/replace, dan rollback dua store.
- `tests/python-challenge-progress-controller.test.mjs`: restore, debounce, flush sebelum run, completion sticky, kegagalan save source, kegagalan write progress, dan pemisahan source/progress result.
- `tests/python-challenge-backup.test.mjs`: format JSON, size limit, duplicate records, preview, archived versions, ZIP export, dan ZIP path collision.
- `tests/python-challenge-portability-ui.test.mjs`: wiring UI backup/restore, selector konfirmasi Replace, dictionary, dan unduh `.py`.

Sebagian besar pengujian repository menggunakan `FakeIndexedDB`, bukan browser native. Fake tersebut berguna untuk regression logic, tetapi tidak membuktikan perilaku quota browser, tab locking, page lifecycle, atau interleaving multi-tab aktual.

## 5. QA browser yang masih diperlukan

| ID | Skenario | Expected |
|---|---|---|
| D-01 | Edit source, tunggu debounce, reload | Source terakhir dipulihkan persis. |
| D-02 | Edit source lalu tekan Run sebelum debounce habis | Source yang diuji sama dengan source yang tersimpan/terkini; flush selesai sebelum attempt. |
| D-03 | Tutup/reload segera setelah edit (termasuk saat tab menjadi hidden) | Catat apakah flush terakhir selesai; jangan mengasumsikan pagehide async selalu tuntas. |
| D-04 | Simulasikan source-save failure, progress write berhasil | Run boleh berjalan; UI memberi peringatan source belum tersimpan dan download `.py` tersedia. |
| D-05 | Simulasikan progress write gagal setelah semua test lulus | Tidak ada completion/next link yang diklaim tersimpan. |
| D-06 | Import Merge dengan konflik source/progress | Merge mempertahankan completion dan memilih record sesuai `updatedAt`; data lokal-only tetap ada. |
| D-07 | Import Replace dengan record lokal yang tidak ada di backup | Kedua store diganti secara atomik setelah konfirmasi yang baru untuk file tersebut. |
| D-08 | Ganti file setelah memilih Replace dan mencentang checkbox; juga uji Cancel lalu pilih file lain | Pilihan/checkbox Replace harus reset; tidak boleh ada konfirmasi lama. |
| D-09 | Dua tab: buat preview Replace di Tab A, tambahkan record di Tab B, lalu konfirmasi dari Tab A | Preview diperbarui dan perlu persetujuan ulang, atau lock/koordinasi mencegah data baru terhapus diam-diam. |
| D-10 | Backup malformed, future schema, tepat di sekitar batas 10 MiB; ZIP di sekitar 50 MiB | Ditolak dengan pesan jelas; data lokal tidak berubah. |

## 6. Status

**PC-DATA-001: In Progress.** Fondasi transaksi, validasi, autosave, dan format ekspor/restore telah diperiksa. F01 perlu diremediasi sebelum QA closeout. F02 perlu keputusan/perbaikan dan uji multi-tab. Setelah itu jalankan D-01 sampai D-10 pada IndexedDB browser aktual.

PC-FUNC-001 dapat ditutup berdasarkan konfirmasi pengguna bahwa seluruh QA browser termasuk skenario progress non-berurutan dan kegagalan completion telah diuji dan berhasil. Catatan audit fungsional awal tetap menjadi bukti statis; konfirmasi QA akhir dicatat pada percakapan 9 Desember 2026.
