# Python Challenge — Log Pengembangan

**Status:** Tahap 1 — analisis selesai dan keputusan arsitektur diselaraskan; siap masuk Tahap 2 setelah pemilik proyek memulai branch pengembangan
**Terakhir diperbarui:** 4 Desember 2026
**Repository:** `herdianurdin/herdianurdin.github.io`
**Baseline audit:** remote `main`, commit `2fd65377c4264e647276ff460781b8ca1293460e` (`refactor(scripts): process page enhancements through Astro`)

> Dokumen ini adalah catatan berjalan. Setiap tahap harus memperbarui keputusan, file yang berubah, hasil verifikasi, risiko, dan checklist. Tahap analisis tidak mengubah source code fitur. Tidak ada branch, commit, atau push yang dibuat oleh asisten.

---

## 1. Tujuan dan ruang lingkup

Python Challenge adalah fitur latihan mandiri Python yang mempunyai halaman dan navigasi tersendiri, terpisah dari Python Playground. Pengguna membaca problem statement dan instruksi, menulis kode, menjalankan test case, melihat hasil setiap test, dan memperoleh status `completed` jika semua test case lolos.

### Prinsip produk yang sudah diputuskan

1. **Murni untuk belajar.** Fitur bukan sarana sertifikasi, ujian resmi, seleksi, atau penilaian berisiko tinggi.
2. **Tidak membangun anti-cheat.** Tidak ada obfuscation/hidden test case, validasi server-side, atau mekanisme untuk mencegah pengguna memodifikasi state melalui DevTools. Seluruh test case MVP bersifat publik dan dieksekusi di browser.
3. **Local-first dan client-side.** Progres serta solusi pengguna disimpan pada browser/perangkat yang sedang digunakan.
4. **Tanpa akun dan kredensial.** Tidak ada OAuth, GitHub App, PAT, token, GitHub API, backend, database server, maupun sinkronisasi otomatis ke akun GitHub.
5. **Biaya operasional tambahan nol.** Implementasi tidak menambahkan layanan backend, database berbayar, atau API pihak ketiga. Gunakan API browser native dan dependency open-source bila memang diperlukan. Ini tidak berarti browser storage bebas risiko kehilangan data atau tidak memiliki biaya bandwidth umum dari hosting/CDN yang sudah dipakai situs.
6. **Portabilitas manual.** Pengguna dapat mengekspor/mengimpor backup progres JSON dan mengunduh source code solusi untuk dikelola sendiri, termasuk di-upload manual ke repository GitHub pribadi.
7. **Runtime sama dengan Python Playground.** Reuse Skulpt 1.2.0 dan pola adapter runtime yang sudah ada, tanpa menggabungkan UI/controller kedua fitur.

### Batasan hasil belajar

Status `completed` berarti seluruh test case publik yang dikirim ke browser cocok dengan expected output pada saat dijalankan. Status ini adalah umpan balik belajar/gamifikasi, bukan bukti bahwa solusi tidak dapat dimanipulasi. Hal ini sesuai dengan tujuan produk dan diterima sebagai keputusan desain.

---

## 2. Baseline codebase yang diperiksa

Audit dilakukan terhadap remote `main` pada commit di bagian metadata. File lokal yang belum di-commit dan tidak ada di remote tidak termasuk dalam pemeriksaan.

### 2.1 Platform dan deployment

- Astro `^7.4.2`, TypeScript, JavaScript ES modules, Tailwind CSS v4, dan Node built-in test runner.
- `astro.config.mjs` menetapkan `output: "static"` serta `trailingSlash: "always"`.
- Situs diterbitkan sebagai static files melalui GitHub Pages dan GitHub Actions.
- Repository tidak memiliki backend aplikasi sendiri untuk menangani sesi pengguna atau penyimpanan data server-side.

Rujukan repository:
- [`astro.config.mjs`](https://github.com/herdianurdin/herdianurdin.github.io/blob/main/astro.config.mjs)
- [`docs/DEPLOYMENT.md`](https://github.com/herdianurdin/herdianurdin.github.io/blob/main/docs/DEPLOYMENT.md)
- [`package.json`](https://github.com/herdianurdin/herdianurdin.github.io/blob/main/package.json)

### 2.2 Python Playground dan runtime

| Lokasi | Fungsi sekarang | Relevansi untuk Challenge |
|---|---|---|
| `src/components/playground/PythonPlaygroundPage.astro` | Page adapter Python | Referensi layout dan konfigurasi runtime; Challenge tetap halaman terpisah |
| `src/scripts/python-playground.js` | Browser controller Python | Referensi integrasi CodeMirror, input, output, lazy loading, dan runtime |
| `src/scripts/playground/adapters/python/skulpt-python-runtime-adapter.mjs` | Adapter Skulpt | Kandidat reuse melalui kontrak runtime |
| `src/config/integrations/python-playground.ts` | URL asset versi-pinned dan SRI | Memuat Skulpt `1.2.0`, standard library, dan CodeMirror `5.65.16` |
| `src/scripts/playground/adapters/python/python-workspace-codec.mjs` | Codec workspace | Jangan gunakan untuk progres Challenge; formatnya khusus workspace editor |
| `src/scripts/python-playground-storage.mjs` | Penyimpanan workspace lokal | Referensi pola validasi; jangan gunakan key workspace yang sama |

Perilaku runtime yang ditemukan:

- Skulpt `1.2.0` dan standard library dimuat secara lazy ketika pengguna pertama kali menekan Run.
- Adapter menggunakan `Skulpt.configure()` dan `Skulpt.importMainWithBody()` melalui `asyncToPromise()`.
- `input()` diberikan melalui callback `requestInput`.
- Default batas eksekusi 10 detik, yield interval 25 ms, dan cooperative cancellation untuk loop/input.
- Cooperative cancellation bukan hard-kill untuk semua operasi yang memblokir thread. Batas eksekusi tetap berguna untuk menjaga responsivitas browser, bukan sebagai anti-cheat.
- Controller membatasi output terminal sampai 100.000 karakter.
- Test adapter saat ini menggunakan mock Skulpt; test tersebut tidak dengan sendirinya membuktikan perilaku CDN/Skulpt aktual di browser.

Rujukan repository:
- [`PythonPlaygroundPage.astro`](https://github.com/herdianurdin/herdianurdin.github.io/blob/main/src/components/playground/PythonPlaygroundPage.astro)
- [`python-playground.js`](https://github.com/herdianurdin/herdianurdin.github.io/blob/main/src/scripts/python-playground.js)
- [`skulpt-python-runtime-adapter.mjs`](https://github.com/herdianurdin/herdianurdin.github.io/blob/main/src/scripts/playground/adapters/python/skulpt-python-runtime-adapter.mjs)
- [`PLAYGROUND-PYTHON-ADAPTERS.md`](https://github.com/herdianurdin/herdianurdin.github.io/blob/main/docs/PLAYGROUND-PYTHON-ADAPTERS.md)

### 2.3 Navigasi dan lokalisasi

- `src/i18n/routes.ts` menyimpan pasangan route ID/EN dan daftar route sitemap.
- `src/components/Header.astro` merender navigasi desktop dan mobile secara eksplisit.
- `src/config/playgrounds.mjs` dan `PlaygroundsDirectory.astro` membentuk katalog/direktori Playground.
- Dictionary UI berada pada `src/i18n/dictionaries/<locale>/` dan key ID/EN harus konsisten.

Implikasi: Python Challenge mempunyai route ID/EN dan nav item tersendiri, bukan kartu tambahan pada katalog Python Playground. Usulan route: `/python-challenge/` dan `/en/python-challenge/`. Route ditambahkan ke registry, sitemap, language switch, dan navigasi desktop/mobile.

Rujukan repository:
- [`routes.ts`](https://github.com/herdianurdin/herdianurdin.github.io/blob/main/src/i18n/routes.ts)
- [`Header.astro`](https://github.com/herdianurdin/herdianurdin.github.io/blob/main/src/components/Header.astro)
- [`PLAYGROUND-CATALOG.md`](https://github.com/herdianurdin/herdianurdin.github.io/blob/main/docs/PLAYGROUND-CATALOG.md)
- [`PLAYGROUND-ADDING.md`](https://github.com/herdianurdin/herdianurdin.github.io/blob/main/docs/PLAYGROUND-ADDING.md)

### 2.4 Penyimpanan dan pengujian

- Workspace Python tersimpan di localStorage dengan key `jurnal-it:python-playground:workspace:v1`.
- Storage workspace memakai codec, validasi schema, status error, dan perlindungan agar payload malformed/versi tidak dikenal tidak tertimpa.
- Generic workspace repository dan autosave controller tersedia di `src/scripts/playground/core/`.
- Test proyek menggunakan `node:test`; `npm test` menjalankan `tests/*.test.mjs`.

Implikasi: progres dan solusi Challenge harus memakai namespace, schema, dan repository sendiri. Jangan mengubah format/key workspace Python yang sudah ada.

Rujukan repository:
- [`PLAYGROUND-STORAGE.md`](https://github.com/herdianurdin/herdianurdin.github.io/blob/main/docs/PLAYGROUND-STORAGE.md)
- [`python-playground-storage.mjs`](https://github.com/herdianurdin/herdianurdin.github.io/blob/main/src/scripts/python-playground-storage.mjs)
- [`python-playground-storage.test.mjs`](https://github.com/herdianurdin/herdianurdin.github.io/blob/main/tests/python-playground-storage.test.mjs)

### 2.5 Model konten

- `src/content.config.ts` sekarang mendefinisikan collection artikel `id` dan `en` dengan schema metadata artikel.
- Belum ada collection khusus Challenge.
- Challenge tidak dimasukkan ke collection artikel. Buat model data khusus dan validasi schema sendiri. Copy problem statement/instruksi dapat dilokalisasi, tetapi struktur test/expected output sebaiknya memiliki satu sumber data agar tidak berbeda tanpa sengaja antarbasa.

Rujukan repository: [`src/content.config.ts`](https://github.com/herdianurdin/herdianurdin.github.io/blob/main/src/content.config.ts)

---

## 3. Kelayakan teknis

| Spesifikasi | Kelayakan | Catatan |
|---|---|---|
| Navigasi dan halaman terpisah | **Layak** | Tambahkan route ID/EN, nav link desktop/mobile, dictionary, canonical/hreflang, dan sitemap. |
| Memakai runtime yang sama | **Layak dengan adapter tersendiri** | Reuse Skulpt 1.2.0; Challenge Runner mengelola stdin, stdout, dan pengujian. Jangan menambah logika soal ke controller Playground. |
| Struktur data modular | **Layak** | Gunakan data/collection khusus, ID stabil, versi challenge, dan schema validation. |
| Validasi semua test case | **Layak untuk pembelajaran** | Semua test publik dijalankan di client; uji isolasi antar-case sebelum implementasi penuh. |
| Status `completed` otomatis | **Layak** | Set setelah semua test case lolos; status disimpan lokal. |
| Backup/restore progres | **Layak** | File JSON dengan schema version, preview, validasi, dan merge yang aman. |
| Download source code | **Layak** | Download `.py` per challenge; opsi ZIP berisi seluruh solusi dan README. Pengguna mengunggahnya sendiri ke GitHub. |
| Akun/sinkronisasi GitHub | **Di luar ruang lingkup** | OAuth, GitHub API, token, backend, dan auto-sync tidak dibuat. |

### 3.1 Model test runner MVP

Gunakan model **stdin/stdout**. Setiap challenge menyimpan:

- `problemStatement`: uraian kasus.
- `instructions`: daftar langkah/petunjuk.
- `starterCode`: kode awal.
- `testCases`: daftar input (`stdin`) dan hasil yang diharapkan (`expectedOutput`).

Alur runner:

1. Menjalankan setiap test case secara berurutan.
2. Menyediakan input untuk `input()` dari daftar stdin test case.
3. Menangkap stdout secara terpisah untuk setiap test case.
4. Membandingkan output aktual dan expected output memakai aturan yang konsisten.
5. Menandai `completed` hanya jika semua test case lolos.
6. Menampilkan hasil per test case dan alasan kegagalan agar pengguna bisa belajar dari kesalahannya.

Aturan perbandingan output awal yang disarankan: normalisasi line ending `CRLF/LF`; pertahankan spasi dan baris kosong; perlakukan satu trailing newline terminal sesuai kontrak output yang diputuskan pada Tahap 2. Jangan menggunakan `.trim()` umum karena dapat menyembunyikan kesalahan spasi yang penting.

### 3.2 Isolasi antar test case

Sebelum runner diselesaikan, buktikan bagaimana Skulpt dapat dijalankan berulang tanpa state eksekusi sebelumnya mencemari case berikutnya. Setiap test harus memperoleh input queue, stdout collector, dan runtime context yang independen. Jika adapter Skulpt sekarang tidak dapat di-reset secara aman, buat factory/instance baru per test case atau susun strategi reset yang diuji. Ini adalah pertanyaan teknis untuk prototipe, bukan alasan untuk mengubah runtime yang dipilih.

### 3.3 Batas eksekusi

Batas waktu per case, batas jumlah case, dan batas output tetap dibutuhkan untuk mencegah tab browser macet atau output tidak terbatas. Ini adalah perlindungan stabilitas/UX, bukan anti-cheat. Tetap komunikasikan bahwa Skulpt tidak identik dengan CPython dan beberapa modul/sintaks mungkin tidak didukung.

---

## 4. Keputusan arsitektur final

Keputusan berikut menggantikan rekomendasi sebelumnya tentang GitHub App, OAuth, backend/serverless broker, private repository, dan Gist. Semua komponen tersebut **dibatalkan dan tidak masuk roadmap Python Challenge**.

### 4.1 Penyimpanan: Local-first dengan IndexedDB

**Pilihan utama:** IndexedDB browser-native untuk menyimpan progres dan draft/solusi kode. Tidak membutuhkan backend, database server, akun, atau dependency database eksternal.

Alasan:

- IndexedDB asynchronous dan dirancang untuk data terstruktur yang lebih besar, termasuk string/file/blob.
- Progres saat ini mungkin kecil, tetapi solusi kode per challenge akan menambah volume dan struktur data.
- Operasi IndexedDB tidak memblokir main thread seperti Web Storage sync.
- Tidak ada kebutuhan menyimpan token atau kredensial pengguna.

Struktur object store awal yang diusulkan:

- `progress`: status, jumlah attempt, challenge ID/version, waktu terakhir dikerjakan, waktu selesai.
- `solutions`: source code terakhir per challenge, termasuk metadata bahasa/filename bila relevan.
- `metadata`: schema version dan waktu backup/import terakhir bila diperlukan.

Nama database dan object store final ditetapkan pada Tahap 2. Progress Challenge memiliki namespace tersendiri dan tidak menyentuh `jurnal-it:python-playground:workspace:v1`.

**localStorage tidak dipakai sebagai penyimpanan utama.** Boleh dipakai untuk preferensi kecil (misalnya panel terakhir) apabila benar-benar diperlukan, bukan untuk data progres/solusi.

### 4.2 Ketahanan data lokal

- Data browser terikat pada origin dan profile browser/perangkat. Penggunaan browser/perangkat lain tidak otomatis mendapat data yang sama.
- Browser dapat menghapus storage best-effort saat tekanan storage, pengguna menghapus site data, atau dalam mode privat setelah sesi berakhir. Karena itu, local storage bukan backup tunggal.
- Aplikasi boleh meminta `navigator.storage.persist()` setelah ada data progres, tetapi browser dapat menerima atau menolak permintaan. Ini hanya perlindungan tambahan, bukan jaminan backup.
- UI perlu menjelaskan status penyimpanan dan menganjurkan pengguna membuat backup JSON berkala.
- Jika IndexedDB tidak tersedia atau penulisan gagal, tampilkan error yang jelas dan jangan mengklaim data telah tersimpan.

### 4.3 Backup & Restore Progress — JSON

Sediakan tombol:

- **Export Progress**: menghasilkan file JSON yang dapat disimpan pengguna.
- **Import Progress**: pengguna memilih file JSON untuk dipulihkan.

Struktur backup awal:

```json
{
  "format": "jurnal-it-python-challenge-progress",
  "schemaVersion": 1,
  "exportedAt": "2026-12-04T00:00:00.000Z",
  "progress": [],
  "solutions": []
}
```

Ketentuan:

- File hanya berisi data milik pengguna: progres, attempt, timestamp, dan solusi bila pengguna memilih menyertakannya. Tidak perlu mengulang challenge statement/test data yang sudah tersedia dari situs.
- Import harus memvalidasi format, schema version, ukuran file, tipe data, ID challenge, serta batas jumlah/ukuran source.
- Sebelum menulis, tampilkan preview: jumlah challenge, jumlah solusi, versi backup, dan apakah ada data yang akan digabung.
- **Merge adalah perilaku default.** Jangan menghapus semua data lokal secara diam-diam. Opsi replace hanya boleh menjadi tindakan eksplisit dengan konfirmasi.
- Konflik untuk challenge sama diselesaikan secara deterministik; pertahankan `completed` jika salah satu sumber completed untuk versi challenge yang sama, dan simpan metadata timestamp/attempt terbaru tanpa menghilangkan solusi yang masih relevan.
- Jangan menimpa payload lokal yang malformed/versi tidak dikenal tanpa jalur recovery eksplisit.

### 4.4 Download Source Code untuk GitHub

Sediakan dua tingkat kemudahan:

1. **Download `.py`** untuk solusi challenge yang sedang dibuka. Nama file menggunakan slug/ID challenge yang aman.
2. **Download All Solutions `.zip`** sebagai bundle portabel untuk seluruh solusi tersimpan.

Struktur ZIP yang disarankan:

```text
python-challenge-solutions/
├── README.md
├── manifest.json
├── py-basic-001-jumlah-dua-angka/
│   └── solution.py
└── py-basic-002-.../
    └── solution.py
```

README menjelaskan nama/ID challenge dan cara membuka atau menjalankan setiap solusi. Manifest mencatat ID/versi challenge dan waktu ekspor; jangan sertakan token, identitas sensitif, atau data yang tidak dibutuhkan.

ZIP dapat dibuat sepenuhnya di browser memakai library ZIP open-source kecil seperti `fflate`/`JSZip`; ini menambah dependency frontend, bukan biaya layanan. Evaluasi ukuran bundle dan lisensi dependency saat Tahap 2. Jika ingin tanpa dependency pada MVP pertama, mulai dari download `.py` individual dan tambahkan ZIP kemudian. API `CompressionStream` browser mendukung gzip/deflate, bukan format ZIP; jangan menyamakan `.gz` dengan `.zip`.

Pengguna mengunggah `.py` atau ZIP tersebut ke repository GitHub mereka secara manual. Tidak ada koneksi langsung ke GitHub dari aplikasi.

### 4.5 Save/import file dan alternatif UX

- Fallback utama yang luas kompatibilitasnya: buat Blob/Object URL lalu trigger anchor `<a download>` untuk export; gunakan `<input type="file">` untuk import.
- `showSaveFilePicker()`/File System Access API dapat menjadi progressive enhancement agar pengguna memilih lokasi/nama file dengan dialog native. Jangan jadikan API ini satu-satunya cara karena dukungannya belum merata dan perlu secure context/user gesture.
- Jangan membuat folder lokal otomatis atau menyimpan file pengguna tanpa tindakan eksplisit.
- Opsi **Copy Solution** ke clipboard boleh ditambahkan sebagai aksi cepat, tetapi tidak menggantikan file download/backup.

### 4.6 Sinkronisasi browser dan alternatif lain

- Jangan mengandalkan sinkronisasi profile browser sebagai fitur produk. Sinkronisasi vendor/browser tidak seragam, berada di luar kontrol aplikasi, dan tidak menggantikan backup yang eksplisit.
- PWA/offline caching dapat dipertimbangkan terpisah untuk akses offline, tetapi tidak membuat data menjadi backup atau otomatis tersedia di perangkat lain.
- OPFS/File System Access API tidak diperlukan untuk MVP. IndexedDB + backup JSON + download source sudah cukup dan lebih sederhana untuk kebutuhan sekarang.
- Tidak ada share link yang menyisipkan progres/source ke URL karena berisiko membocorkan kode/progres melalui history, referrer, atau log dan memiliki batas panjang URL.

### 4.7 Batas keamanan yang realistis

Keputusan client-only menghilangkan kebutuhan aplikasi menangani token GitHub, OAuth secret, atau kredensial akun pengguna, sehingga mengurangi risiko pada area tersebut. Namun, **tidak ada jaminan risiko keamanan nol**: data IndexedDB tetap dapat diakses oleh JavaScript pada origin yang sama; celah XSS/kompromi dependency pada situs dapat mengakses data lokal; pengguna juga dapat menghapus atau kehilangan data browser. Jangan menyimpan rahasia, password, atau token dalam progres/solusi.

---

## 5. Model data yang diusulkan

### 5.1 Challenge definition

```js
{
  schemaVersion: 1,
  id: "py-basic-001",
  version: 1,
  slug: "jumlah-dua-angka",
  difficulty: "beginner",
  problemStatement: "...",
  instructions: ["...", "..."],
  starterCode: "...",
  testCases: [
    {
      id: "sample-1",
      label: "Contoh 1",
      stdin: ["2", "3"],
      expectedOutput: "5\\n"
    }
  ]
}
```

`id` stabil; `version` dinaikkan ketika definisi/penilaian challenge berubah secara tidak kompatibel. Copy `problemStatement` dan `instructions` dapat memiliki pasangan ID/EN, tetapi test case dan expected output mempunyai satu sumber data.

### 5.2 Progress record

```js
{
  challengeId: "py-basic-001",
  challengeVersion: 1,
  status: "completed",
  attemptCount: 3,
  lastAttemptAt: "2026-12-04T00:00:00.000Z",
  completedAt: "2026-12-04T00:00:00.000Z"
}
```

Status minimal: `not_started`, `in_progress`, `completed`. Tidak ada status `synced` karena tidak ada sync ke remote. Solusi terakhir disimpan terpisah dalam object store `solutions` agar progress metadata tetap ringan.

Ketika versi challenge berubah, UI perlu memutuskan apakah completion versi lama tetap ditampilkan sebagai riwayat atau meminta pengerjaan ulang. Jangan menghapus completion lama tanpa migrasi/keputusan eksplisit.

---

## 6. Arsitektur ringkas

```text
GitHub Pages — Static Astro site
  └─ Browser (semua fitur client-side)
      ├─ Python Challenge UI — halaman/nav tersendiri
      ├─ Challenge catalog — data soal publik
      ├─ CodeMirror — editor kode
      ├─ Skulpt 1.2.0 — runtime Python yang sama
      ├─ Challenge Runner — stdin/stdout dan test result
      ├─ IndexedDB — progress + solutions
      ├─ Export/Import — progress backup JSON
      └─ Source Export — .py individual / ZIP bundle

Tidak ada:
  - OAuth / GitHub App / PAT / token
  - GitHub API / automatic sync
  - backend / serverless broker / hosted database
  - hidden test / anti-cheat / server-side validation
```

---

## 7. Risiko dan mitigasi

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Browser storage dibersihkan/ter-evict | Progres hilang | Export/restore JSON, pengingat backup, opsional `navigator.storage.persist()` |
| Pengguna berganti browser/perangkat | Data tidak otomatis ikut | Restore backup JSON pada browser/perangkat baru |
| IndexedDB gagal/kuota habis | Data gagal disimpan | Tangani exception, beri status gagal dan instruksi export/retry; jangan klaim saved |
| Test case diekspos | Bisa dilihat/dimodifikasi melalui DevTools | Diterima sebagai desain pembelajaran; tidak ada hidden test atau sertifikasi |
| Test case saling mencemari state | Hasil tidak deterministik | Uji isolasi; instance/context, input queue, dan output collector per case |
| Loop/kode panjang menahan UI | Browser tidak responsif | Pertahankan batas durasi/output dan cooperative cancellation untuk stabilitas |
| Skulpt tidak identik dengan CPython | Sebagian library/sintaks tidak tersedia | Publikasikan batas runtime dan pilih materi yang didukung |
| Backup file malformed/versi baru | Data lokal rusak/tertimpa | Schema version, parse/validate, preview, merge default, recovery eksplisit |
| ZIP dependency menambah bundle | JS transfer lebih besar | Evaluasi library dan ukuran; mulai dari `.py` individual bila perlu |
| Risiko XSS/dependency compromise | Script satu origin dapat mengakses IndexedDB | Minimalkan dependency, audit update, sanitasi konten, jangan simpan rahasia |

---

## 8. Tahapan implementasi

1. **Tahap 1 — Analisis dan keputusan arsitektur:** selesai. Ruang lingkup belajar, local-first, tanpa backend/auth, dan portabilitas manual telah diputuskan.
2. **Tahap 2 — Kontrak teknis:** finalisasi schema Challenge/Progress, model IndexedDB, aturan perbandingan output, isolasi Skulpt per test, batas eksekusi, backup merge/restore, serta strategi ZIP.
3. **Tahap 3 — Fondasi UI lokal:** route ID/EN, menu tersendiri, katalog, halaman detail, editor, panel daftar test dan hasil.
4. **Tahap 4 — Skulpt Challenge Runner:** adapter, stdin injection, stdout collector, isolasi case, status completed otomatis, feedback per test.
5. **Tahap 5 — Local persistence:** IndexedDB repository, autosave solusi, progress records, migrasi/schema version, tests.
6. **Tahap 6 — Portabilitas:** backup/restore JSON, download `.py`, ZIP semua solusi, validasi import dan dokumentasi pengguna.
7. **Tahap 7 — QA dan rilis:** test, Astro check/build, browser desktop/mobile, accessibility, storage failure, backup recovery, dan PR ke `main` tanpa deployment dari branch fitur.

---

## 9. Kandidat file yang mungkin disentuh

Ini perkiraan perencanaan, bukan perubahan aktual. Lokasi akhir ditetapkan setelah Tahap 2.

| Area | Kandidat lokasi |
|---|---|
| Route ID/EN | `src/pages/python-challenge.astro`, `src/pages/en/python-challenge.astro` |
| Route registry/sitemap | `src/i18n/routes.ts` |
| Navigasi desktop/mobile | `src/components/Header.astro`, dictionary navigasi ID/EN |
| Page adapter/UI | `src/components/python-challenge/` |
| Challenge data/schema | `src/config/challenges/python/` atau content collection khusus |
| Runtime/test runner | `src/scripts/python-challenge.js`, `src/scripts/challenges/`, adapter khusus |
| IndexedDB/progress | repository dan codec baru pada namespace Challenge |
| Backup/restore | modul export/import JSON dan validasi schema |
| Source export | modul `.py`/ZIP export; dependency ZIP bila disetujui |
| Tests | challenge schema/catalog, runner/isolation, IndexedDB, export/import, route/i18n |
| Docs | `docs/PYTHON_CHALLENGE_LOG.md`, panduan pengguna dan dokumen teknis bila perlu |

### Aturan perubahan

- Jangan memodifikasi `src/scripts/python-playground.js`, key/codec workspace Python, atau tampilan Python Playground kecuali kebutuhan teknis tidak dapat dipenuhi melalui reuse adapter; setiap pengecualian harus dijelaskan dan diuji.
- Jangan menambahkan OAuth, token, client secret, private key, GitHub App, backend, database server, atau endpoint sync ke ruang lingkup ini.
- Jangan memasukkan solusi/progres pengguna ke Git repository situs secara otomatis.
- Gunakan branch pengembangan `feat/python-challenge`; tidak commit/push langsung ke `main` atau `production`. Gunakan PR sebagai gerbang pemeriksaan.
- Jangan mengubah `status` katalog menjadi tersedia sebelum runtime, storage, backup/restore, dan QA utama berfungsi.

---

## 10. Daftar perubahan dan status progres

### Tahap 1 — Analisis dan keputusan arsitektur

- [x] Audit baseline remote `main` dan static deployment.
- [x] Audit runtime Skulpt, adapter, konfigurasi asset, batas eksekusi, dan tests.
- [x] Audit route, nav, i18n, sitemap, direktori Playground, serta pola testing.
- [x] Audit storage workspace dan pola codec/versioning.
- [x] Evaluasi kelayakan spesifikasi awal.
- [x] Putuskan tujuan belajar mandiri tanpa anti-cheat/hidden test/server-side validation.
- [x] Batalkan OAuth, GitHub sync, backend/serverless, Gist, serta repository otomatis.
- [x] Putuskan local-first dengan IndexedDB dan progres/solusi terpisah.
- [x] Putuskan backup/restore JSON dan download source `.py`/ZIP.
- [x] Catat keterbatasan storage browser dan progressive enhancement file picker.
- [x] Perbarui log agar mencerminkan keputusan final yang baru.

**File kode yang diubah:** tidak ada.
**File dokumentasi yang disiapkan:** `docs/PYTHON_CHALLENGE_LOG.md`.
**Branch/commit/push:** belum dibuat.

### Tahap berikutnya

- [ ] Tahap 2 — kontrak data, IndexedDB repository, runner contract, output comparison, backup/import semantics.
- [ ] Tahap 3 — UI Challenge lokal.
- [ ] Tahap 4 — Skulpt test runner.
- [ ] Tahap 5 — progress/solution persistence.
- [ ] Tahap 6 — backup/restore dan source export.
- [ ] Tahap 7 — QA, docs, dan PR.

---

## 11. Keputusan final yang telah diselaraskan

| Area | Keputusan |
|---|---|
| Tujuan | Latihan dan pembelajaran mandiri |
| Anti-cheat | Tidak dibuat |
| Test case | Public, client-side |
| Runtime | Skulpt 1.2.0, sama dengan Python Playground |
| Navigasi | Halaman/menu Python Challenge terpisah |
| Penyimpanan | IndexedDB browser-native untuk progress dan solutions |
| Backup | Export/import JSON dengan schema version, preview, merge default |
| Download source | `.py` per challenge dan opsi ZIP semua solusi |
| GitHub | Manual upload oleh pengguna; tidak ada integrasi API/OAuth |
| Backend/database server | Tidak ada |
| Biaya infrastruktur tambahan | Target nol |
| Token/kredensial | Tidak dikumpulkan/disimpan |
| Status selesai | `completed` setelah semua public test case lolos |

**Status:** Tahap 1 selesai. Tahap 2 dapat dimulai setelah pemilik proyek membuat/memilih branch pengembangan. Tidak ada coding fitur, branch, commit, atau push yang dilakukan pada tahap ini.

---

## 12. Sumber teknis eksternal

- [MDN — IndexedDB API](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API): storage terstruktur/asynchronous untuk data browser.
- [MDN — Web Storage API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Storage_API): localStorage/sessionStorage; operasi synchronous dan terikat origin.
- [MDN — Storage quotas and eviction criteria](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria): kuota berbeda antar browser, best-effort storage dapat dihapus, dan private browsing memiliki perilaku berbeda.
- [MDN — StorageManager.persist()](https://developer.mozilla.org/en-US/docs/Web/API/StorageManager/persist): permintaan persistent storage; browser dapat menerima atau menolak.
- [MDN — HTMLAnchorElement.download](https://developer.mozilla.org/en-US/docs/Web/API/HTMLAnchorElement/download): mekanisme download file melalui anchor.
- [MDN — Window.showSaveFilePicker()](https://developer.mozilla.org/en-US/docs/Web/API/Window/showSaveFilePicker): progressive enhancement; API secure-context dan belum didukung merata.
- [MDN — Compression Streams API](https://developer.mozilla.org/en-US/docs/Web/API/Compression_Streams_API): mendukung gzip/deflate, bukan format ZIP.
