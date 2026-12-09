# Backlog Dokumentasi Python Challenge

Dokumentasi [Arsitektur Aktif](../../docs/python-challenge/ARCHITECTURE.md), [Panduan Authoring Challenge](../../docs/python-challenge/AUTHORING-GUIDE.md), dan [Standar Penulisan Test Case](../../docs/python-challenge/TEST-CASE-AUTHORING.md) telah direview terhadap source/schema/runner aktif. [Penyimpanan dan Pemulihan Data](../../docs/python-challenge/DATA-AND-RECOVERY.md) tetap menjadi rujukan rinci kontrak IndexedDB dan portabilitas. Batas yang belum diverifikasi secara browser, terutama isolasi runtime Skulpt, tetap dikelola pada `PC-RUNTIME-001`.

### [PC-DOC-001] Dokumentasikan arsitektur aktif Python Challenge
- **Status:** Done — peta arsitektur aktif direview terhadap source branch `feat/python-challenge`.
- **Prioritas:** P0
- **Tujuan:** menyediakan satu dokumen arsitektur yang mencerminkan implementasi Stage 7.4, bukan gabungan rancangan awal dan catatan patch.
- **Ruang lingkup:** collection/schema, route ID/EN, katalog, runner Skulpt, progresi, IndexedDB, backup/restore, source export, dialog, batas keamanan, dan batas integrasi dengan Python Playground.
- **Acceptance criteria:** diagram/data flow dan tanggung jawab modul cocok dengan source terkini; keputusan lama yang dibatalkan diberi label; tautan file source dapat diikuti.
- **Bukti:** dokumen [Arsitektur Aktif](../../docs/python-challenge/ARCHITECTURE.md) mencakup diagram alur, batas modul, route ID/EN, runner, storage, portabilitas, keputusan historis, dan tautan source. Isolasi runtime aktual tetap menjadi audit terpisah `PC-RUNTIME-001`.
- **Dependensi:** DOC-001.

### [PC-DOC-002] Dokumentasikan schema dan panduan membuat challenge
- **Status:** Done — panduan authoring dan contoh JSON direview terhadap kontrak schema serta test content.
- **Prioritas:** P0
- **Tujuan:** memungkinkan penulis menambah soal tanpa menebak field atau aturan validator.
- **Ruang lingkup:** `src/config/challenges/python/schema.mjs`, `src/content.config.ts`, dan 13 file JSON pada `src/content/python-challenges/`.
- **Acceptance criteria:** setiap field dijelaskan; ID/order/version dijelaskan; langkah membuat soal baru tersedia; ada contoh minimal valid dan checklist sebelum publish; instruksi tidak bertentangan dengan Zod schema.
- **Bukti:** [Panduan Authoring Challenge](../../docs/python-challenge/AUTHORING-GUIDE.md) mencakup seluruh field schema, perbedaan `schemaVersion`/`challengeVersion`, aturan lintas-file, contoh JSON lengkap, langkah authoring, dan checklist. Keunikan lintas-file tetap diverifikasi oleh `tests/python-challenge-content.test.mjs`.
- **Dependensi:** pemeriksaan schema aktual.

### [PC-DOC-003] Tetapkan standar test-case authoring
- **Status:** Done — standar authoring dan review test case direview terhadap schema, runner, dan unit test aktif.
- **Prioritas:** P0
- **Tujuan:** menjaga expected output, stdin, dan tingkat kesulitan konsisten.
- **Ruang lingkup:** kontrak runner stdin/stdout, isolasi test, batas timeout/output, serta kualitas edge cases.
- **Acceptance criteria:** definisi matching output jelas; kasus normal, batas, input kosong/invalid (bila relevan), dan multi-input dijelaskan; setiap expected output dapat direproduksi; soal tidak mengandalkan trik tersembunyi.
- **Bukti:** [Standar Penulisan Test Case](../../docs/python-challenge/TEST-CASE-AUTHORING.md) menjelaskan fixture `stdin`, exact output, edge cases, status runner, batas eksekusi, dan checklist review. Unit test runner mencakup kontrak eksekusi; isolasi Skulpt browser tetap terbuka pada `PC-RUNTIME-001`.
- **Dependensi:** PC-DOC-001 dan PC-DOC-002.
