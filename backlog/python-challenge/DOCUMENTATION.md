# Backlog Dokumentasi Python Challenge

Dokumentasi [Penyimpanan dan Pemulihan Data](../../docs/python-challenge/DATA-AND-RECOVERY.md) sudah mencakup kontrak IndexedDB, autosave, batas ekspor, backup/restore, dan simulasi kegagalan source save. Dokumen tersebut belum menggantikan kebutuhan arsitektur menyeluruh pada `PC-DOC-001`.

### [PC-DOC-001] Dokumentasikan arsitektur aktif Python Challenge
- **Status:** Todo
- **Prioritas:** P0
- **Tujuan:** menyediakan satu dokumen arsitektur yang mencerminkan implementasi Stage 7.4, bukan gabungan rancangan awal dan catatan patch.
- **Ruang lingkup:** collection/schema, route ID/EN, katalog, runner Skulpt, progresi, IndexedDB, backup/restore, source export, dialog, dan batas keamanan.
- **Acceptance criteria:** diagram/data flow dan tanggung jawab modul cocok dengan source terkini; keputusan lama yang dibatalkan diberi label; tautan file source dapat diikuti.
- **Bukti:** review dokumen terhadap source dan daftar path pada commit.
- **Dependensi:** DOC-001.

### [PC-DOC-002] Dokumentasikan schema dan panduan membuat challenge
- **Status:** Todo
- **Prioritas:** P0
- **Tujuan:** memungkinkan penulis menambah soal tanpa menebak field atau aturan validator.
- **Ruang lingkup:** `src/config/challenges/python/schema.mjs`, `src/content.config.ts`, dan 13 file JSON pada `src/content/python-challenges/`.
- **Acceptance criteria:** setiap field dijelaskan; ID/order/version dijelaskan; langkah membuat soal baru tersedia; ada contoh minimal valid dan checklist sebelum publish; instruksi tidak bertentangan dengan Zod schema.
- **Bukti:** contoh challenge baru lolos validasi content dan test terkait.
- **Dependensi:** pemeriksaan schema aktual.

### [PC-DOC-003] Tetapkan standar test-case authoring
- **Status:** Todo
- **Prioritas:** P0
- **Tujuan:** menjaga expected output, stdin, dan tingkat kesulitan konsisten.
- **Ruang lingkup:** kontrak runner stdin/stdout, isolasi test, batas timeout/output, serta kualitas edge cases.
- **Acceptance criteria:** definisi matching output jelas; kasus normal, batas, input kosong/invalid (bila relevan), dan multi-input dijelaskan; setiap expected output dapat direproduksi; soal tidak mengandalkan trik tersembunyi.
- **Bukti:** checklist review test-case dan contoh yang diverifikasi dengan runner.
- **Dependensi:** PC-DOC-001 dan PC-DOC-002.
