# Python Challenge — Arsitektur Aktif

**Status dokumen:** peta implementasi aktif
**Branch yang ditinjau:** `feat/python-challenge`
**Tanggal tinjauan:** 9 Desember 2026

Dokumen ini menjelaskan arsitektur yang benar-benar ada pada source branch, bukan rancangan awal atau usulan pengembangan. Source code, schema runtime, dan test tetap menjadi sumber kebenaran ketika terjadi perbedaan. Dokumen penyimpanan dan pemulihan data tetap menjadi rujukan rinci untuk kontrak IndexedDB dan format ekspor.

## 1. Ringkasan arsitektur

Python Challenge adalah fitur latihan Python berbasis halaman statis Astro. Data soal dibaca saat build dari JSON, lalu dirender menjadi katalog dan halaman detail berbahasa Indonesia serta Inggris. Interaksi editor, eksekusi test, progres, dan portabilitas data berjalan di browser.

**Tidak ada backend Python Challenge untuk menjalankan kode, menyimpan progres, atau memverifikasi kelulusan.** Source dan progres disimpan di IndexedDB browser. Runner mengeksekusi test publik di browser menggunakan Skulpt.

```mermaid
flowchart TD
    JSON["JSON challenge"]
    SCHEMA["Astro content loader + Zod schema"]
    ROUTES["Static routes ID / EN"]
    CATALOG["Catalog Astro page"]
    DETAIL["Detail Astro page"]
    CATALOG_JS["Catalog controllers"]
    EDITOR_JS["Editor + persistence + access"]
    RUNNER["Challenge runner"]
    SKULPT["Shared Skulpt adapter"]
    DB[("IndexedDB: progress + solutions")]
    BACKUP["Backup / import / ZIP / .py"]

    JSON --> SCHEMA --> ROUTES
    ROUTES --> CATALOG
    ROUTES --> DETAIL
    CATALOG --> CATALOG_JS
    DETAIL --> EDITOR_JS
    EDITOR_JS --> RUNNER --> SKULPT
    CATALOG_JS --> DB
    EDITOR_JS --> DB
    RUNNER --> EDITOR_JS
    CATALOG_JS --> BACKUP
    BACKUP <--> DB
```

Arsitektur dibagi menjadi dua fase:

| Fase | Tanggung jawab |
|---|---|
| Build time | Memuat dan memvalidasi JSON, menyusun urutan challenge, menghasilkan halaman katalog dan detail ID/EN |
| Browser runtime | Memuat editor dan runtime, memeriksa prasyarat, menjalankan test publik, menyimpan progres/solusi, dan mengelola backup |

## 2. Build time: content, schema, dan route

### 2.1 Content collection

`src/content.config.ts` mendefinisikan collection `pythonChallenges` dengan loader `glob` untuk file `*.json` di `src/content/python-challenges/`. Setiap entry divalidasi menggunakan `pythonChallengeSchema` dari `src/config/challenges/python/schema.mjs`.

Field utama schema:

| Field | Kontrak |
|---|---|
| `schemaVersion` | Literal `1` |
| `challengeId`, `slug` | Lowercase kebab-case |
| `challengeVersion` | Integer positif |
| `order` | Integer mulai dari `0` |
| `difficulty` | `beginner`, `easy`, `intermediate`, atau `advanced` |
| `tags` | 1–10 tag dengan format ID kebab-case |
| `title`, `problemStatement` | Teks lokal `id` dan `en` |
| `instructions` | Minimal satu instruksi untuk setiap bahasa |
| `starterCode` | String |
| `testCases` | 1–20 kasus; setiap kasus memiliki ID, label lokal, `stdin`, dan `expectedOutput` |
| `testCases[].stdin` | Array string, maksimal 100 item per kasus |

Schema menolak ID test case ganda di dalam satu challenge. Schema ini tidak dengan sendirinya menjamin keunikan `challengeId`, `slug`, atau `order` antar-file; jangan menganggap hal tersebut sebagai constraint lintas collection kecuali ada validator tambahan.

### 2.2 Route ID dan EN

Route kategori ditetapkan pada `src/i18n/routes.ts`:

- Indonesia: `/challenges/python/`
- English: `/en/challenges/python/`

Route katalog masing-masing berada di `src/pages/challenges/python/index.astro` dan `src/pages/en/challenges/python/index.astro`. Keduanya menggunakan `PythonChallengeCatalogPage.astro` dengan prop bahasa yang berbeda.

Route detail menggunakan `[slug].astro` pada kedua direktori. `getStaticPaths()` membaca collection, mengurutkan entry berdasarkan `order`, kemudian menghasilkan halaman statis untuk setiap slug. Setiap halaman menerima:
- data challenge yang sedang dibuka;
- daftar seluruh challenge dengan urutan lebih rendah sebagai prasyarat;
- URL dan judul challenge berikutnya;
- penanda apakah challenge berikutnya tersedia.

Kedua route detail memakai `PythonChallengeDetailPage.astro`; perbedaan bahasa berasal dari prop `language` dan kamus `messages`, bukan dua implementasi UI yang terpisah.

### 2.3 Halaman statis, bukan API

Konfigurasi Astro menggunakan `output: "static"` dan `trailingSlash: "always"`. Karena itu, route dan isi challenge dihasilkan saat build untuk disajikan sebagai file statis. Controller browser tidak memanggil endpoint backend Python Challenge.

## 3. Batas tanggung jawab modul

| Lapisan | Modul | Tanggung jawab |
|---|---|---|
| Content | `src/content.config.ts` dan `src/config/challenges/python/schema.mjs` | Menemukan dan memvalidasi data challenge |
| Route | `src/pages/challenges/python/`, `src/pages/en/challenges/python/` | Menghasilkan katalog dan detail statis |
| View | `src/components/python-challenge/PythonChallengeCatalogPage.astro` | Merender daftar, filter, pagination, ringkasan progres, dan kontrol portabilitas |
| View | `src/components/python-challenge/PythonChallengeDetailPage.astro` | Merender problem, instruksi, editor, test publik, output, dan dialog |
| Editor bootstrap | `src/scripts/python-challenge-editor.js` | Memulihkan source, memeriksa akses, memuat CodeMirror, dan menghubungkan runner |
| Runner orchestration | `src/scripts/python-challenge/runner-controller.mjs` dan `runner.mjs` | Menghubungkan UI ke runner, mengelola status test, Stop, dan hasil |
| Progress/access | `src/scripts/python-challenge/progress-page-controller.mjs`, `progression.mjs`, `catalog-view-controller.mjs` | Menghidrasi progres, menghitung prasyarat, filter, dan pagination |
| Persistence | `src/scripts/python-challenge/storage/` | Validasi record dan operasi IndexedDB |
| Portability | `backup.mjs`, `portability-controller.mjs`, `download.mjs` | Membuat, memvalidasi, mengimpor, dan mengunduh data |
| Runtime bersama | `src/scripts/playground/adapters/python/` dan `src/config/integrations/python-playground.ts` | Adapter CodeMirror/Skulpt dan deklarasi asset pihak ketiga |

## 4. Katalog dan progresi challenge

### 4.1 Inisialisasi katalog

`src/scripts/python-challenge-catalog.js` menjalankan dua controller:

1. `initializePythonChallengeCatalogProgress()` untuk membaca progres dari IndexedDB dan memperbarui kartu serta metrik.
2. `initializePythonChallengePortability()` untuk mengaktifkan ekspor, impor, dan ZIP.

`progress-page-controller.mjs` membentuk descriptor challenge dari atribut `data-*` pada kartu, membaca `listProgress()`, lalu mencocokkan record berdasarkan pasangan `challengeId` dan `challengeVersion`. Data versi lama yang tidak cocok dengan challenge aktif tidak dipakai untuk status kartu aktif.

`catalog-view-controller.mjs` mengelola tampilan filter belum selesai/selesai dan pagination. Ukuran halaman yang dikirim oleh komponen katalog saat ini adalah 9. Controller view tidak menjadi sumber data progres; ia menerima kartu yang telah dirender dan diperbarui oleh controller progres.

### 4.2 Aturan unlock

`progression.mjs` menjadi fungsi domain untuk menentukan akses:

- Identitas progres adalah gabungan `challengeId` dan `challengeVersion`.
- Challenge yang sudah berstatus `completed` tetap dapat dibuka.
- Untuk challenge yang belum selesai, semua challenge dengan `order` lebih rendah harus berstatus `completed`.
- Prasyarat yang belum selesai dengan urutan paling awal menjadi prasyarat yang ditampilkan.

Aturan ini dipakai pada katalog dan halaman detail. Pada halaman detail, prasyarat diserialisasi ke atribut `data-challenge-prerequisites`; `initializePythonChallengeAccess()` memeriksa record progres sebelum mengaktifkan tombol Run. Membuka URL detail secara langsung tidak melewati pemeriksaan ini.

**Perilaku saat storage gagal:** katalog menampilkan status storage tidak tersedia dan hanya membuka kartu dengan urutan paling awal. Pada halaman detail, challenge yang memiliki prasyarat tetap dikunci bila data progres tidak dapat dibaca. Challenge pertama tidak memiliki prasyarat sehingga dapat tetap dijalankan.

## 5. Halaman detail, editor, dan runner

### 5.1 Editor dan bootstrap

`PythonChallengeDetailPage.astro` merender `starterCode` ke textarea dan menampilkan test case pada HTML. `python-challenge-editor.js` kemudian:

1. Membuat persistence controller dan memulihkan source tersimpan, jika tersedia.
2. Memeriksa akses challenge menggunakan progres lokal.
3. Menambahkan listener input, `pagehide`, dan `visibilitychange` untuk menjadwalkan atau mem-flush autosave.
4. Memuat CodeMirror 5.65.16 dan mode Python dari asset yang dideklarasikan dengan URL serta Subresource Integrity.
5. Memasang editor melalui `createPythonCodeMirrorEditorAdapter()`.

Jika CodeMirror gagal dimuat, textarea tetap menjadi editor fallback dan runner tetap diinisialisasi. Jika persistence tidak tersedia, halaman masih dapat menyediakan pengalaman editor/eksekusi, tetapi progres dan source tidak dapat dipersistenkan; prasyarat yang memerlukan progres akan fail-closed.

### 5.2 Run dan urutan eksekusi

Alur ketika pengguna menekan Run:

```mermaid
sequenceDiagram
    actor User
    participant Editor as Editor bootstrap
    participant Persist as Progress controller
    participant Repo as IndexedDB repository
    participant Runner as Challenge runner
    participant Runtime as Skulpt adapter
    participant Dialog as Result dialog

    User->>Editor: Run All Tests
    Editor->>Persist: scheduleSourceSave(source)
    Editor->>Persist: beginAttempt(testCaseCount)
    Persist->>Persist: flushSource()
    opt Source berubah dan storage tersedia
        Persist->>Repo: saveSolution()
        Repo-->>Persist: saved / failed
    end
    Persist->>Repo: updateProgress(in_progress)
    Repo-->>Persist: progress result
    Editor->>Runner: runAll(source, publicTestCases)
    Runner->>Runtime: createRuntime()
    loop Test case berurutan
        Runner->>Runtime: execute(source)
        Runtime-->>Runner: stdout / runtime result
        Runner-->>Editor: onCase(result)
    end
    Runner-->>Editor: suite summary
    Editor->>Persist: finishAttempt(summary)
    Persist->>Repo: updateProgress()
    Repo-->>Persist: saved / failed
    Editor->>Dialog: show(result, progress result, source save result)
```

`beginAttempt()` mencoba `flushSource()` terlebih dahulu, lalu mencatat percobaan/progres secara terpisah. Kegagalan penyimpanan source tidak otomatis menghentikan eksekusi. Hasil penyimpanan source disampaikan terpisah sebagai `sourceSaveResult`.

Setelah runner selesai, `finishAttempt()` mencatat hasil. Challenge hanya ditandai selesai ketika suite berstatus `passed` dan record progres berhasil disimpan dengan status `completed`. Keberhasilan menyimpan source bukan syarat penentuan completion. Bila source gagal disimpan, dialog hasil menyediakan peringatan dan aksi Unduh `.py` dari isi editor saat ini.

### 5.3 Kontrak runner

`runner.mjs` menerima daftar test case dari halaman, lalu menjalankannya secara berurutan. Perbandingan output bersifat exact setelah normalisasi line ending (`CRLF`/`CR` menjadi `LF`); runner tidak melakukan trim whitespace.

| Pengaturan | Nilai saat ini | Catatan |
|---|---:|---|
| Maksimum test case per suite | 20 | Selaras dengan maksimum pada schema content |
| Batas eksekusi Skulpt | 10.000 ms | Dikirim sebagai `execLimit` pada setiap pemanggilan `execute()` |
| Batas waktu seluruh suite | 30.000 ms | Termasuk waktu pemuatan runtime |
| Batas output | 100.000 karakter | Dihitung per test case |
| Yield interval Skulpt | 25 ms | Konfigurasi adapter |
| Interval pemeriksaan pembatalan | 25 ms | Konfigurasi adapter |

`input()` dilayani dari array `stdin` per test case. Prompt yang diberikan program ikut ditambahkan ke output yang dibandingkan. Jika program meminta input melebihi jumlah yang tersedia, kasus menghasilkan status `input_exhausted`. Status hasil lain meliputi `passed`, `wrong_output`, `timeout`, `runtime_error`, `cancelled`, `output_limit`, dan `skipped`.

Runner membuat satu adapter runtime untuk satu suite dan memanggil `execute()` secara berurutan untuk setiap test case. Buffer output dan posisi input dibuat ulang per kasus. **Jangan menyimpulkan bahwa seluruh state interpreter Skulpt terisolasi sempurna antar-kasus:** isolasi runtime yang memadai masih harus dibuktikan melalui smoke test browser dan audit `PC-RUNTIME-001`.

### 5.4 Hubungan dengan Python Playground

Python Challenge bukan salinan penuh Python Playground. Keduanya berbagi:
- `PlaygroundLayout.astro`;
- konfigurasi asset runtime pada `src/config/integrations/python-playground.ts`;
- CodeMirror editor adapter;
- Skulpt runtime adapter pada `src/scripts/playground/adapters/python/skulpt-python-runtime-adapter.mjs`.

Python Challenge memiliki runner test-case, progresi, penyimpanan, dan dialog hasil sendiri. Ia tidak menggunakan progres atau solusi Python Playground.

Skulpt 1.2.0 dan standard library dimuat melalui `runtime-loader.mjs` dengan URL dan integrity dari konfigurasi. Adapter memeriksa kompatibilitas runtime dan menjalankan `Skulpt.configure()` dengan `__future__: Skulpt.python3`. `executionLimit`, output, input, dan mekanisme cancellation juga dipasang di adapter bersama.

## 6. Penyimpanan lokal dan model data

### 6.1 Repository

`createPythonChallengeRepository()` pada `src/scripts/python-challenge/storage/indexeddb-repository.mjs` mengelola database:

- Nama: `jurnal-it-python-challenge`
- Versi database: `1`
- Object store: `progress` dan `solutions`
- Key kedua store: `[challengeId, challengeVersion]`

Repository menyediakan operasi buka/tutup database, baca/tulis/list progres, update progres secara atomik, baca/tulis/list solusi, `readSnapshot()`, dan `importSnapshot()`. Error IndexedDB dinormalisasi menjadi `PythonChallengeStorageError`, termasuk kategori kuota terlampaui, transaksi abort, dan database tidak tersedia.

### 6.2 Record

`records.mjs` memvalidasi dua jenis record:

- **Progress:** identitas challenge/version, status `in_progress` atau `completed`, attempt count, jumlah test lulus/total, waktu percobaan, waktu update, status run terakhir, dan waktu selesai bila sudah selesai.
- **Solution:** identitas challenge/version, string `source`, dan `updatedAt`.

Progress dan source berada pada object store berbeda serta merupakan operasi write yang berbeda. Permintaan `navigator.storage.persist()` dilakukan secara best-effort setelah write berhasil; ini bukan jaminan browser tidak akan menghapus data. Detail batas ukuran dan kontrak backup terdapat di [Penyimpanan dan Pemulihan Data](DATA-AND-RECOVERY.md).

## 7. Backup, restore, dan file ekspor

`portability-controller.mjs` menghubungkan kontrol katalog dengan `backup.mjs`, repository, dan fungsi download.

| Jalur | Sumber | Hasil |
|---|---|---|
| Backup JSON | Snapshot progres dan solusi tersimpan | File JSON untuk pemulihan |
| Import JSON | File JSON tervalidasi | Preview, lalu merge atau replace |
| ZIP solusi | Solusi yang sudah tersimpan di IndexedDB | ZIP berisi folder solusi, `README.md`, dan `manifest.json` |
| Unduh `.py` | Isi editor saat ini | Satu file Python |

Aturan inti:
- Backup JSON menggunakan format `jurnal-it-python-challenge-backup`, schema version `1`, batas 10 MiB, dan maksimal 1.000 record per array.
- Merge adalah strategi default. Record konflik digabung secara deterministik oleh fungsi merge pada `records.mjs`; attempt count tidak dijumlahkan.
- Replace meminta konfirmasi eksplisit dan mengganti kedua object store dalam satu transaksi read-write.
- Record versi challenge yang tidak ada pada katalog aktif dapat tetap disimpan sebagai arsip; record tersebut tidak otomatis membuka challenge saat ini.
- ZIP hanya mencakup source yang telah tersimpan. Library `fflate` dimuat secara lazy ketika ekspor diminta. Batas ZIP adalah 50 MiB total byte source UTF-8 sebelum kompresi.
- Unduh `.py` mengambil nilai editor CodeMirror saat ini, atau textarea sebagai fallback. File ini dapat berisi perubahan terbaru yang belum berhasil di-autosave.

Tidak ada batas aplikasi 512 KiB per solusi. IndexedDB tetap mengikuti kuota browser; batas total JSON/ZIP tetap berlaku. Lihat [Penyimpanan dan Pemulihan Data](DATA-AND-RECOVERY.md) untuk rincian format dan konsekuensi batas tersebut.

## 8. Batas keamanan dan kepercayaan

1. **Client-side, bukan sandbox server.** Source dijalankan di browser melalui Skulpt. Tidak ada validasi server-side atau proses penilaian backend.
2. **Test bersifat publik.** `stdin` dan `expectedOutput` dirender ke HTML pada halaman detail. Test ini berguna sebagai feedback pembelajaran, bukan test rahasia untuk mencegah kecurangan.
3. **Completion bersifat lokal.** Status completed berarti semua test publik lulus dan write progres lokal berhasil. Itu bukan sertifikasi kompetensi atau bukti bahwa source telah tersimpan.
4. **Storage bukan sinkronisasi akun.** Data berada pada browser/perangkat yang digunakan. Penghapusan site data, kebijakan storage, private browsing, atau kuota dapat memengaruhi ketersediaannya.
5. **Batas eksekusi adalah guardrail aplikasi.** Suite timeout, execution limit, output limit, dan cancellation membatasi penggunaan normal. Jangan menyebutnya jaminan isolasi atau keamanan absolut.
6. **Asset runtime pihak ketiga dipin dan memakai integrity.** CodeMirror dan Skulpt dimuat dari CDN sesuai konfigurasi. Kegagalan jaringan atau integritas asset dapat membuat editor/runtime tidak siap.

## 9. Keputusan historis yang tidak aktif atau belum terbukti

[Development log archive](DEVELOPMENT-LOG-ARCHIVE.md) menyimpan rancangan dan keputusan dari beberapa tahap. Bagian di bawah ini menjelaskan mana yang tidak boleh dibaca sebagai arsitektur aktif.

| Catatan historis | Status pada arsitektur aktif |
|---|---|
| GitHub App/OAuth, backend/serverless broker, private repository, Gist, dan sinkronisasi otomatis | **Dibatalkan.** Keputusan final adalah local-first dengan IndexedDB dan portabilitas manual melalui backup JSON, ZIP solusi, atau unduh `.py`. Tidak ada kredensial GitHub atau sinkronisasi akun pada fitur ini. |
| Model data ilustratif Tahap 1 | **Digantikan.** Kontrak aktif adalah JSON collection + Zod schema pada `schema.mjs`; jangan menyalin model ilustratif Tahap 1 sebagai kontrak runtime. |
| Batas 512 KiB untuk setiap source pada rancangan/implementasi backup sebelumnya | **Dihapus melalui PC-DATA-002.** Saat ini tidak ada batas aplikasi per solusi; batas total backup JSON dan ZIP tetap berlaku. |
| Instance/runtime context terpisah untuk setiap test case sebagaimana usulan kontrak Tahap 2 | **Belum terbukti sesuai implementasi.** Runner aktif membuat satu runtime adapter untuk satu suite dan memanggil `execute()` berurutan. Buffer stdin/stdout dibuat per test case, tetapi source tidak membuat instance Skulpt baru untuk setiap case. Ini bukan perubahan yang boleh dianggap sebagai keputusan final tanpa audit; buktikan perilaku state antar-case pada browser dan tutup `PC-RUNTIME-001` sebelum menyatakan isolasi. |

Dua butir pertama adalah keputusan produk yang dibatalkan/digantikan secara eksplisit dalam arsip. Butir keempat merupakan perbedaan antara kontrak historis yang disetujui dan struktur kode saat ini, sehingga harus diperlakukan sebagai batas verifikasi, bukan disamarkan sebagai kesetaraan desain.

## 10. Peta source untuk pemeliharaan

Semua path berikut relatif terhadap root repository:

| Area | Source utama |
|---|---|
| Astro content collection | [`src/content.config.ts`](../../src/content.config.ts) |
| Schema challenge | [`src/config/challenges/python/schema.mjs`](../../src/config/challenges/python/schema.mjs) |
| Route ID | [`src/pages/challenges/python/`](../../src/pages/challenges/python/) |
| Route EN | [`src/pages/en/challenges/python/`](../../src/pages/en/challenges/python/) |
| Route localization | [`src/i18n/routes.ts`](../../src/i18n/routes.ts) |
| Catalog view | [`PythonChallengeCatalogPage.astro`](../../src/components/python-challenge/PythonChallengeCatalogPage.astro) |
| Detail view | [`PythonChallengeDetailPage.astro`](../../src/components/python-challenge/PythonChallengeDetailPage.astro) |
| Catalog entry point | [`python-challenge-catalog.js`](../../src/scripts/python-challenge-catalog.js) |
| Editor entry point | [`python-challenge-editor.js`](../../src/scripts/python-challenge-editor.js) |
| Source download entry point | [`python-challenge-download.js`](../../src/scripts/python-challenge-download.js) |
| Runner | [`runner.mjs`](../../src/scripts/python-challenge/runner.mjs), [`runner-controller.mjs`](../../src/scripts/python-challenge/runner-controller.mjs) |
| Progres dan akses | [`progress-page-controller.mjs`](../../src/scripts/python-challenge/progress-page-controller.mjs), [`progression.mjs`](../../src/scripts/python-challenge/progression.mjs) |
| Catalog filter/pagination | [`catalog-view-controller.mjs`](../../src/scripts/python-challenge/catalog-view-controller.mjs) |
| IndexedDB | [`indexeddb-repository.mjs`](../../src/scripts/python-challenge/storage/indexeddb-repository.mjs), [`records.mjs`](../../src/scripts/python-challenge/storage/records.mjs) |
| Backup/export | [`backup.mjs`](../../src/scripts/python-challenge/backup.mjs), [`portability-controller.mjs`](../../src/scripts/python-challenge/portability-controller.mjs), [`download.mjs`](../../src/scripts/python-challenge/download.mjs) |
| Runtime shared dengan Playground | [`skulpt-python-runtime-adapter.mjs`](../../src/scripts/playground/adapters/python/skulpt-python-runtime-adapter.mjs), [`runtime-loader.mjs`](../../src/scripts/python-challenge/runtime-loader.mjs), [`python-playground.ts`](../../src/config/integrations/python-playground.ts) |
| Tes | `tests/python-challenge-*.test.mjs` |

## 11. Keputusan aktif dan hal yang belum ditutup

| Area | Kondisi aktif | Batas / tindak lanjut |
|---|---|---|
| Rendering | Astro static pages, locale ID/EN | Tidak ada API runtime untuk challenge |
| Runtime Python | Skulpt 1.2.0 melalui adapter bersama, mode Python 3 eksplisit | Smoke test CDN/browser aktual tetap `PC-RUNTIME-001` |
| Editor | CodeMirror 5.65.16 dengan textarea fallback | Uji kondisi CDN gagal dan fallback di browser |
| Autosave | Debounce 500 ms, flush pada Run dan lifecycle page | Uji native IndexedDB, reload, kuota, dan lifecycle di browser |
| Completion | Semua test publik lulus dan record progres berhasil disimpan | Bukan verifikasi server-side atau jaminan source tersimpan |
| Progression | Urutan `order` dan status challenge/version | Tetap bergantung pada data lokal browser |
| Import | JSON preview, merge default, replace eksplisit | Uji pemulihan dan konflik pada browser nyata |
| Test isolation | Test dieksekusi berurutan menggunakan satu adapter runtime per suite | Jangan klaim isolasi interpreter sebelum dibuktikan; tetap dalam `PC-RUNTIME-001` |

Dokumen ini menutup kebutuhan peta arsitektur aktif pada `PC-DOC-001`. Panduan [Authoring Challenge](AUTHORING-GUIDE.md) menutup `PC-DOC-002`, sedangkan [Standar Penulisan Test Case](TEST-CASE-AUTHORING.md) menutup `PC-DOC-003`. Dokumen-dokumen tersebut **tidak** menutup functional QA (`PC-FUNC-001`), audit data menyeluruh (`PC-DATA-001`), atau audit runtime browser (`PC-RUNTIME-001`).
