# Python Challenge — Log Pengembangan

**Status:** Stage 7.4 telah di-commit pada branch `feat/python-challenge` (commit `e99e8c4ad8d21c995db3efa5c8f362062ee28fdd`). Audit kualitas menyeluruh masih menjadi pekerjaan backlog.
**Terakhir diperbarui:** 6 Desember 2026
**Repository:** `herdianurdin/herdianurdin.github.io`
**Checkpoint Stage 6:** branch `feat/python-challenge`, commit `c0f6ce14469fcf5c99df6feb57b92e8e1a9f890f` (dipush oleh pemilik proyek)
**Baseline audit:** remote `main`, commit `2fd65377c4264e647276ff460781b8ca1293460e` (`refactor(scripts): process page enhancements through Astro`)
**Baseline patch Stage 6:** branch `feat/python-challenge`, commit `755d0938a5d5b941e78bf588b69cf57e67a267b2`

> Arsip ini mempertahankan spesifikasi awal, keputusan, dan rincian tahapan historis. Jangan gunakan status lama di bagian tengah dokumen sebagai status pekerjaan saat ini. Peta dokumentasi aktif ada di `docs/python-challenge/README.md`, sedangkan pekerjaan tertunda ada di `backlog/python-challenge/`.

---

## 1. Tujuan dan ruang lingkup

Python Challenge adalah modul latihan mandiri Python di dalam direktori umum Challenges, terpisah dari Python Playground. Direktori Challenges hanya menampilkan kategori yang sudah siap digunakan. SQL Challenge masuk backlog dan baru dikembangkan setelah SQL Playground tersedia sebagai dasar untuk merancang ruang kerja, schema soal, serta runtime SQL. Pengguna membaca problem statement dan instruksi, menulis kode, menjalankan test case, melihat hasil setiap test, dan memperoleh status `completed` jika semua test case lolos.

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
- [`docs/project/DEPLOYMENT.md`](https://github.com/herdianurdin/herdianurdin.github.io/blob/main/docs/project/DEPLOYMENT.md)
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
- [`PYTHON-ADAPTERS.md`](https://github.com/herdianurdin/herdianurdin.github.io/blob/main/docs/python-playground/PYTHON-ADAPTERS.md)

### 2.3 Navigasi dan lokalisasi

- `src/i18n/routes.ts` menyimpan pasangan route ID/EN dan daftar route sitemap.
- `src/components/Header.astro` merender navigasi desktop dan mobile secara eksplisit.
- `src/config/playgrounds.mjs` dan `PlaygroundsDirectory.astro` membentuk katalog/direktori Playground.
- Dictionary UI berada pada `src/i18n/dictionaries/<locale>/` dan key ID/EN harus konsisten.

Implikasi: navigasi utama hanya memiliki satu item Challenges/Tantangan. Halaman direktori umum berada di `/challenges/` dan `/en/challenges/`; katalog Python berada di `/challenges/python/` dan `/en/challenges/python/`, dengan detail di bawah route kategori tersebut. Direktori hanya menampilkan kategori yang benar-benar sudah tersedia. SQL Challenge tidak ditampilkan sampai SQL Playground selesai; setelah itu, SQL Challenge dirancang sebagai kategori dengan schema, editor, dan runtime yang sesuai. Route direktori dan kategori didaftarkan di registry, sitemap, language switch, serta active-state navigasi.

Rujukan repository:
- [`routes.ts`](https://github.com/herdianurdin/herdianurdin.github.io/blob/main/src/i18n/routes.ts)
- [`Header.astro`](https://github.com/herdianurdin/herdianurdin.github.io/blob/main/src/components/Header.astro)
- [`CATALOG.md`](https://github.com/herdianurdin/herdianurdin.github.io/blob/main/docs/python-playground/CATALOG.md)
- [`ADDING-PLAYGROUND.md`](https://github.com/herdianurdin/herdianurdin.github.io/blob/main/docs/python-playground/ADDING-PLAYGROUND.md)

### 2.4 Penyimpanan dan pengujian

- Workspace Python tersimpan di localStorage dengan key `jurnal-it:python-playground:workspace:v1`.
- Storage workspace memakai codec, validasi schema, status error, dan perlindungan agar payload malformed/versi tidak dikenal tidak tertimpa.
- Generic workspace repository dan autosave controller tersedia di `src/scripts/playground/core/`.
- Test proyek menggunakan `node:test`; `npm test` menjalankan `tests/*.test.mjs`.

Implikasi: progres dan solusi Challenge harus memakai namespace, schema, dan repository sendiri. Jangan mengubah format/key workspace Python yang sudah ada.

Rujukan repository:
- [`STORAGE.md`](https://github.com/herdianurdin/herdianurdin.github.io/blob/main/docs/python-playground/STORAGE.md)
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
Database final pada Tahap 2 menggunakan dua object store (`progress` dan `solutions`); schema database dikelola oleh versi IndexedDB, sedangkan versi format backup berada di file JSON. Progress Challenge memiliki namespace tersendiri dan tidak menyentuh `jurnal-it:python-playground:workspace:v1`.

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

ZIP dibuat sepenuhnya di browser menggunakan `fflate` (MIT, tanpa runtime dependency). Import library dilakukan secara lazy hanya ketika pengguna meminta ZIP, sehingga tidak menambah beban awal halaman. API `CompressionStream` browser hanya menyediakan gzip/deflate, bukan pembuat ZIP.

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

## 5. Model data ilustratif dari Tahap 1 (digantikan kontrak Tahap 2)

Contoh berikut hanya gambaran awal. Implementasi harus mengikuti kontrak final pada Bagian 13, khususnya nama field, lokalisasi, key IndexedDB, dan status progres.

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
2. **Tahap 2 — Kontrak teknis:** rancangan kontrak telah disusun; implementasi hanya dimulai setelah pemilik proyek menyetujui schema Challenge/Progress, model IndexedDB, aturan output, runner Skulpt, serta format backup/export.
3. **Tahap 3 — Fondasi UI lokal:** direktori Challenges ID/EN, route kategori Python, katalog, halaman detail, editor, panel daftar test dan hasil. Halaman pengerjaan menggunakan shell layar penuh terpisah seperti Python Playground.
4. **Tahap 4 — Skulpt Challenge Runner:** adapter, stdin injection, stdout collector, isolasi case, status completed otomatis, feedback per test.
5. **Tahap 5 — Local persistence:** IndexedDB repository, autosave solusi, progress records, migrasi/schema version, tests.
6. **Tahap 6 — Portabilitas:** backup/restore JSON, download `.py`, ZIP semua solusi, validasi import dan dokumentasi pengguna.
7. **Tahap 7 — QA dan rilis:** test, Astro check/build, browser desktop/mobile, accessibility, storage failure, backup recovery, dan PR ke `main` tanpa deployment dari branch fitur.

---

## 9. Kandidat file yang mungkin disentuh

Ini perkiraan perencanaan, bukan perubahan aktual. Lokasi akhir ditetapkan setelah Tahap 2.

| Area | Kandidat lokasi |
|---|---|
| Route ID/EN | `src/pages/challenges/` dan `src/pages/en/challenges/`, termasuk route kategori Python |
| Route registry/sitemap | `src/i18n/routes.ts` |
| Navigasi desktop/mobile | Satu item Challenges/Tantangan di `src/components/Header.astro`, dictionary navigasi ID/EN |
| Page adapter/UI | `src/components/python-challenge/` |
| Challenge data/schema | `src/content/python-challenges/*.json`, collection `pythonChallenges` yang divalidasi di `src/content.config.ts` |
| Runtime/test runner | `src/scripts/python-challenge/` (runner, stdin, output comparison, runtime loader) |
| IndexedDB/progress | `src/scripts/python-challenge/storage/indexeddb-repository.mjs` dan validasi record/backup |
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
**Branch:** `feat/python-challenge` dibuat oleh pemilik proyek.
**Commit dokumentasi:** `a5b8ddd docs(python-challenge): finalize local-first development plan` (lokal).
**Push:** belum dilakukan.
**Source code fitur:** belum diubah.

### Tahap 2 — kontrak teknis

- [x] Lima keputusan kontrak disetujui pemilik proyek pada 4 Desember 2026.
- [x] Kontrak schema bilingual, test case stdin/stdout, exact output, dua object store IndexedDB, dan ZIP lazy-loaded ditetapkan.
- [x] Audit source Skulpt 1.2.0 mengonfirmasi `importMainWithBody()` me-reset `sysmodules` dan compiler; eksekusi test tetap harus sequential.

### Tahap 3 — fondasi UI lokal

- [x] Collection `pythonChallenges` dan schema Zod khusus ditambahkan.
- [x] Tiga contoh challenge bilingual ditambahkan sebagai JSON terpisah.
- [x] Direktori Challenges ID/EN serta route katalog dan detail kategori Python ditambahkan.
- [x] Satu menu Challenges/Tantangan ditambahkan pada navigasi desktop dan mobile; kategori Python dan kategori mendatang berada di bawahnya.
- [x] Dictionary UI ID/EN ditambahkan.
- [x] Katalog, detail kasus, instruksi, editor CodeMirror, test case publik, dan panel hasil dibuat.
- [x] Sitemap mencakup katalog serta detail challenge yang dipublikasikan.
- [x] Tes schema/content, route, i18n, navigasi, dan sitemap ditambahkan/diperbarui.
- [x] Validasi awal sebelum revisi direktori: `npm test` 140/140 lulus; `npx astro check` 0 errors, 0 warnings, 4 hints.
- [x] Setelah revisi direktori pada bagian 14.4: repository lokal pemilik menjalankan `npm test` 141/141 lulus, `npx astro check` 0 errors/0 warnings/4 hints, dan melaporkan build tanpa error.
- [ ] QA visual browser untuk direktori, katalog, detail, locale, dan tampilan mobile.

**File implementasi:** tercatat pada bagian 14.
**Batas tahap:** progres dan solusi belum disimpan; IndexedDB, backup/restore, dan source export belum diimplementasikan.

### Tahap 4 — Skulpt Challenge Runner

- [x] Runner sequential satu adapter per rangkaian.
- [x] Input fixture, output prompt, dan pemetaan `input_exhausted`.
- [x] Exact output comparison setelah normalisasi line ending.
- [x] Status per case, lanjut setelah error/wrong output, Stop dan suite timeout.
- [x] Lazy load Skulpt 1.2.0 + standard library memakai asset pinned/SRI.
- [x] UI Run All Tests/Stop dan feedback bilingual.
- [x] 24 tes fokus runner/runtime-loader lulus pada snapshot.
- [ ] Terapkan patch Tahap 4 dan jalankan seluruh `npm test`, `npx astro check`, serta `npm run build` pada repository lokal.
- [ ] QA browser dengan runtime Skulpt aktual dan seluruh contoh challenge.

### Tahap 5 — IndexedDB progress/solution persistence

- [x] Repository IndexedDB native menggunakan database `jurnal-it-python-challenge` dengan object store `progress` dan `solutions`.
- [x] Record memakai compound key `challengeId` + `challengeVersion` dan validasi sebelum baca/tulis.
- [x] Autosave solusi debounce 500 ms, restore saat halaman dibuka, serta flush sebelum Run dan ketika halaman disembunyikan.
- [x] Progress attempt/completion disimpan; completion bersifat sticky untuk challenge version yang sama.
- [x] Dashboard katalog membaca status challenge dan jumlah percobaan setiap challenge dari IndexedDB.
- [x] Tes repository, merge record, progress controller, dan dashboard telah tersedia di branch.

**Catatan verifikasi:** pemilik proyek melaporkan seluruh tes Stage 6 lulus pada working tree lokal; jumlah percobaan akan ditampilkan per challenge, bukan sebagai total agregat di dashboard.

### Tahap 6 — Backup, restore, dan source export

- [x] Patch menambahkan JSON backup dengan format `jurnal-it-python-challenge-backup`, `schemaVersion: 1`, `exportedAt`, `progress`, dan `solutions`.
- [x] Patch menambahkan validasi ukuran file, bentuk record, timestamp, jumlah record, duplikasi key, dan ukuran source sebelum import.
- [x] Patch menambahkan preview jumlah record, konflik, versi arsip, dan dampak Replace terhadap data lokal.
- [x] Merge menjadi default; Replace memerlukan checkbox konfirmasi dan mengganti kedua object store dalam satu transaksi.
- [x] Patch menambahkan download source `.py` dari editor aktif dan ZIP seluruh solusi tersimpan dengan README serta manifest.
- [x] ZIP memakai `fflate` `0.8.3` melalui dynamic import saat pengguna meminta ekspor ZIP.
- [x] Tes unit untuk backup/preview/ZIP, transaksi merge/replace/rollback, UI, dan kesetaraan dictionary ID/EN ditambahkan.
- [x] Patch diterapkan pada branch lokal; dependency `fflate@0.8.3` terpasang.
- [x] `npm test`: 223/223 tes lulus setelah perbaikan transaksi import.
- [x] `npx astro check`: 0 errors, 0 warnings, 0 hints; `npm run build` lulus.
- [x] QA browser: backup JSON, import merge, import Replace, file invalid, ZIP, `.py`, locale ID/EN, desktop dan mobile — pemilik proyek melaporkan seluruh skenario berhasil.

**Status aktual:** Stage 6 selesai, diverifikasi lokal, dan dipush oleh pemilik proyek sebagai checkpoint `c0f6ce14469fcf5c99df6feb57b92e8e1a9f890f`.

### Tahap 7 — Final QA & release

- [ ] Perbaiki temuan dari final code audit dan QA browser.
- [x] Terapkan revisi UI pertama dashboard/detail; `npm test` 223/223, Astro check, dan production build lulus.
- [ ] Verifikasi revisi Stage 7.2: 10 challenge tambahan, paginasi, pemisahan progres selesai/belum, dan layout tablet/mobile.
- [ ] Periksa accessibility, storage unavailable/quota, backup recovery, serta regresi Python Playground.
- [ ] Lengkapi dokumentasi pengguna dan catatan batasan local-first.
- [ ] Review diff, commit pada branch fitur, lalu buka PR ke `main` setelah pemilik proyek menyetujui.

**Backlog setelah dependensi siap:** SQL Challenge — mulai setelah SQL Playground selesai. Gunakan pengalaman workspace SQL Playground untuk merancang editor, eksekusi query, fixture database, expected result, dan batas runtime khusus SQL. Jangan tampilkan kategori SQL pada direktori sebelum implementasi tersebut tersedia.

---

## 11. Keputusan final yang telah diselaraskan

| Area | Keputusan |
|---|---|
| Tujuan | Latihan dan pembelajaran mandiri |
| Anti-cheat | Tidak dibuat |
| Test case | Public, client-side |
| Runtime | Skulpt 1.2.0, sama dengan Python Playground |
| Navigasi | Satu direktori Challenges/Tantangan; hanya kategori yang siap digunakan ditampilkan. SQL Challenge menunggu SQL Playground. |
| Penyimpanan | IndexedDB browser-native untuk progress dan solutions |
| Backup | Export/import JSON dengan schema version, preview, merge default |
| Download source | `.py` per challenge dan opsi ZIP semua solusi |
| GitHub | Manual upload oleh pengguna; tidak ada integrasi API/OAuth |
| Backend/database server | Tidak ada |
| Biaya infrastruktur tambahan | Target nol |
| Token/kredensial | Tidak dikumpulkan/disimpan |
| Status selesai | `completed` setelah semua public test case lolos |

**Status:** Tahap 1 selesai dan terdokumentasi pada commit lokal `a5b8ddd`. Lima keputusan Tahap 2 disetujui. Implementasi Tahap 3 disiapkan sebagai patch; belum ada commit/push implementasi. Tidak ada push yang dilakukan.

---

## 13. Tahap 2 — kontrak teknis final untuk persetujuan

**Status tahap:** kontrak teknis final disusun berdasarkan codebase dan dokumentasi resmi; seluruh lima keputusan disetujui pemilik proyek sebelum Tahap 3 dimulai.

### 13.1 Sumber data dan schema Challenge

Gunakan Astro Content Collection khusus bernama `pythonChallenges`, dengan satu file JSON per challenge:

```text
src/content/python-challenges/
  py-basic-001-jumlah-dua-angka.json
  py-basic-002-....json
```

Collection didaftarkan di `src/content.config.ts` dengan `glob()` loader untuk JSON dan schema Zod. Ini memanfaatkan pola yang sudah digunakan repository, memvalidasi data saat build, dan tidak mencampur Challenge dengan collection artikel `id`/`en`.

Kontrak satu entri:

```json
{
  "schemaVersion": 1,
  "challengeId": "py-basic-001",
  "challengeVersion": 1,
  "slug": "jumlah-dua-angka",
  "order": 10,
  "difficulty": "beginner",
  "tags": ["input-output", "arithmetic"],
  "title": {
    "id": "Jumlah Dua Angka",
    "en": "Sum Two Numbers"
  },
  "problemStatement": {
    "id": "Buat program yang membaca dua angka dan menampilkan jumlahnya.",
    "en": "Write a program that reads two numbers and prints their sum."
  },
  "instructions": {
    "id": ["Gunakan input() untuk membaca kedua angka.", "Tampilkan hasil penjumlahan."],
    "en": ["Use input() to read both numbers.", "Print their sum."]
  },
  "starterCode": "angka_pertama = input()\nangka_kedua = input()\n",
  "testCases": [
    {
      "id": "sample-1",
      "label": { "id": "Contoh 1", "en": "Example 1" },
      "stdin": ["2", "3"],
      "expectedOutput": "5\n"
    },
    {
      "id": "sample-2",
      "label": { "id": "Contoh 2", "en": "Example 2" },
      "stdin": ["10", "20"],
      "expectedOutput": "30\n"
    }
  ]
}
```

Ketentuan schema:

- `schemaVersion` adalah versi bentuk data collection; `challengeVersion` adalah versi definisi/penilaian sebuah challenge. Keduanya memiliki fungsi berbeda.
- `challengeId` stabil dan unik. `slug` juga unik. `challengeVersion` bilangan bulat positif.
- Naikkan `challengeVersion` jika problem, starter code, instruksi yang memengaruhi interpretasi, stdin contract, test case, atau expected output berubah secara semantik. Perbaikan ejaan/terjemahan yang tidak mengubah tugas tidak wajib menaikkan versi.
- `title`, `problemStatement`, `instructions`, dan label test case mempunyai pasangan `id` dan `en`. `starterCode`, `stdin`, dan `expectedOutput` satu sumber bersama karena program yang diuji tetap Python yang sama.
- `testCases` berisi minimal satu case; `id` tiap case unik di dalam challenge. Semua case bersifat publik dan ditampilkan di UI. Tidak ada field `hidden` atau test rahasia.
- `difficulty` menggunakan enum `beginner`, `easy`, `intermediate`, atau `advanced`. `order` bilangan bulat untuk pengurutan; `tags` adalah string lowercase kebab-case.
- Problem statement dan instruksi v1 berupa plain text, bukan HTML bebas. Ini menjaga rendering sederhana dan menghindari injeksi markup.
- `stdin` adalah array string: setiap elemen dipakai untuk satu pemanggilan `input()`; array kosong berarti program tidak memerlukan input; string kosong `""` berarti satu baris input kosong.
- `expectedOutput` adalah stdout yang diharapkan dalam bentuk string. String kosong valid. Line ending akan dinormalisasi oleh runner, tetapi spasi dan newline terminal tetap bermakna.

### 13.2 Kontrak eksekusi Skulpt dan Challenge Runner

**Runtime:** gunakan Skulpt `1.2.0` yang sudah dipakai Python Playground, CodeMirror `5.65.16`, URL asset, dan SRI yang sudah didefinisikan di `src/config/integrations/python-playground.ts`. Jangan memuat versi Skulpt lain dan jangan menambahkan controller Challenge ke `python-playground.js`.

Audit versi tepat mengonfirmasi `Sk.importMainWithBody()` pada tag Skulpt `1.2.0` mereset `Sk.sysmodules`, `Sk.realsyspath`, dan compiler melalui `Sk.resetCompiler()` sebelum mengimpor program utama. Dengan demikian, satu instance adapter dapat dipakai kembali untuk beberapa test case **secara berurutan**. Referensi: [Skulpt 1.2.0 `src/import.js`](https://github.com/skulpt/skulpt/blob/1.2.0/src/import.js).

Aturan runner:

1. Buat satu runtime adapter untuk satu rangkaian Run All Tests.
2. Jalankan test case satu demi satu dengan `for...of` + `await`; jangan gunakan `Promise.all` karena `Sk.configure()` dan objek `Sk` bersifat shared/global.
3. Untuk setiap case, siapkan input queue, stdout collector, dan timer baru. Jalankan source solution yang sama melalui `runtime.execute()`.
4. `requestInput(promptText)` mengambil satu nilai dari queue. Jika prompt tidak kosong, prompt ditambahkan ke stdout; nilai stdin yang dikirim ke program tidak di-echo ke stdout. Ini meniru perilaku `input(prompt)` yang mengeluarkan prompt sebelum membaca masukan.
5. Jika kode meminta input melebihi jumlah nilai pada `stdin`, case mendapat hasil `input_exhausted` yang spesifik. Jangan diam-diam mengembalikan string kosong. Implementasi harus menguji pemetaan marker ini melalui adapter Skulpt.
6. Setiap case mempunyai output collector baru. Output case sebelumnya tidak pernah digabung ke output case berikutnya.
7. Error/timeout/wrong output pada satu case dicatat lalu runner melanjutkan case berikutnya agar pengguna mendapatkan umpan balik menyeluruh. Tombol Stop atau batas waktu seluruh suite menghentikan sisa case dan menandainya `skipped/cancelled`.
8. Challenge dinyatakan lolos hanya jika seluruh test case memiliki status `passed`.

Kontrak hasil per test case:

- `passed`: stdout sesuai expected output.
- `wrong_output`: program selesai tetapi stdout berbeda.
- `runtime_error`: Skulpt mengembalikan error Python/JavaScript yang tidak dikategorikan khusus.
- `input_exhausted`: program meminta lebih banyak input daripada fixture menyediakan.
- `timeout`: batas waktu eksekusi case tercapai.
- `output_limit`: output melewati batas yang ditentukan.
- `cancelled` atau `skipped`: eksekusi dihentikan pengguna/batas suite sebelum case selesai.

Perbandingan output v1:

- Normalisasi `\r\n` dan `\r` menjadi `\n` pada kedua string.
- Setelah normalisasi, gunakan exact string equality.
- Jangan memakai `.trim()`, menghapus spasi, meruntuhkan baris kosong, atau membuang trailing newline.
- Karena `print()` menghasilkan newline, expected output pada contoh normal biasanya diakhiri `\n`. Pengguna dapat melihat expected/actual output dalam panel hasil.

Batas stabilitas awal:

- Pertahankan batas eksekusi Skulpt 10 detik per case dari Python Playground.
- Maksimal 20 test case per challenge pada schema MVP.
- Batas total satu rangkaian test: 30 detik. Saat batas suite tercapai, minta cooperative cancellation dan tandai sisa case belum dijalankan.
- Maksimal 100.000 karakter stdout per case, memakai baseline batas terminal Python Playground.
- Batas ini untuk responsivitas browser, bukan anti-cheat. UI harus menerangkan bahwa Skulpt tidak identik dengan CPython dan tidak semua modul tersedia.

### 13.3 Model Progress dan Solution

Progres dan source code disimpan terpisah. Tidak memakai key atau codec `jurnal-it:python-playground:workspace:v1`.

Progress record (key: `challengeId` + `challengeVersion`):

```json
{
  "challengeId": "py-basic-001",
  "challengeVersion": 1,
  "status": "completed",
  "attemptCount": 3,
  "firstAttemptAt": "2026-12-04T00:00:00.000Z",
  "lastAttemptAt": "2026-12-04T00:05:00.000Z",
  "lastRunStatus": "passed",
  "passedTestCount": 2,
  "totalTestCount": 2,
  "completedAt": "2026-12-04T00:05:00.000Z",
  "updatedAt": "2026-12-04T00:05:00.000Z"
}
```

Solution record (key: `challengeId` + `challengeVersion`):

```json
{
  "challengeId": "py-basic-001",
  "challengeVersion": 1,
  "source": "angka_pertama = int(input())\\nangka_kedua = int(input())\\nprint(angka_pertama + angka_kedua)\\n",
  "updatedAt": "2026-12-04T00:05:00.000Z"
}
```

Aturan:

- Simpan `status` eksplisit dengan nilai `in_progress` atau `completed`. Jika record belum ada, UI menampilkan `not_started` tanpa membuat record kosong.
- `attemptCount` bertambah satu untuk setiap rangkaian Run All Tests yang dimulai.
- Ketika semua test case lolos, set `status: "completed"` dan isi `completedAt` jika belum ada. Completion untuk challenge version yang sama bersifat sticky: run gagal berikutnya memperbarui `lastRunStatus`, tetapi tidak mengubah `status` kembali ke `in_progress` dan tidak menghapus riwayat penyelesaian.
- Jika `challengeVersion` naik, record versi baru menggunakan key baru dan memulai progres baru. Record versi lama dipertahankan sebagai riwayat.
- Satu solution record menyimpan satu source file Python per challenge-version. Multi-file workspace tidak termasuk MVP.
- Autosave source memakai debounce 500 ms; flush sebelum Run, ketika berpindah challenge, dan saat halaman menjadi hidden sebagai best-effort. Status `saved` hanya boleh muncul setelah transaksi IndexedDB `complete`.
- Bila penyimpanan gagal, hasil run tetap dapat ditampilkan untuk sesi tersebut tetapi UI harus menyatakan progres/solusi belum tersimpan. Jangan mengklaim persistensi berhasil.

### 13.4 IndexedDB repository

Kontrak database MVP:

- Database name: `jurnal-it-python-challenge`.
- Database version: `1`.
- Object store `progress`, keyPath `['challengeId', 'challengeVersion']`.
- Object store `solutions`, keyPath `['challengeId', 'challengeVersion']`.
- Tidak memerlukan object store `metadata`; database version mengelola schema, sedangkan format backup memiliki `schemaVersion` sendiri.
- Challenge definitions tetap menjadi konten build-time Astro, bukan disalin ke IndexedDB.

API repository yang direncanakan:

- `open()` — membuka database, membuat object store saat `onupgradeneeded`, menangani `blocked`, dan menutup koneksi pada `versionchange`.
- `getProgress(challengeId, challengeVersion)` / `listProgress()`.
- `saveProgress(record)`.
- `getSolution(challengeId, challengeVersion)` / `listSolutions()`.
- `saveSolution(record)`.
- `readSnapshot()` — membaca progress + solutions dalam satu readonly transaction untuk backup.
- `importSnapshot(snapshot, strategy)` — menulis dua object store dalam satu readwrite transaction sehingga import berhasil seluruhnya atau rollback seluruhnya.

Gunakan API IndexedDB native, dependency runtime database tidak diperlukan. Transaksi harus singkat; jangan menunggu operasi jaringan/timer di dalam transaksi. Tangani `blocked`, `versionchange`, `QuotaExceededError`, abort, dan storage unavailable. Upgrade versi berikutnya tidak boleh menghapus record lama tanpa migrasi eksplisit.

Setelah data pertama berhasil disimpan, aplikasi boleh memeriksa `navigator.storage.persisted()` dan meminta `navigator.storage.persist()` satu kali sebagai perlindungan tambahan. Hasil `false`, API tidak tersedia, atau exception tidak boleh menggagalkan save. Backup JSON tetap menjadi mekanisme recovery utama.

### 13.5 Backup/restore JSON

Format v1:

```json
{
  "format": "jurnal-it-python-challenge-backup",
  "schemaVersion": 1,
  "exportedAt": "2026-12-04T00:00:00.000Z",
  "progress": [],
  "solutions": []
}
```

Export default menyertakan progress dan solutions agar backup dapat memulihkan status sekaligus source code. UI boleh menyediakan opsi untuk mengecualikan source code jika pengguna hanya ingin backup progres.

Import:

- Baca file, validasi ukuran, JSON parse, `format`, `schemaVersion`, setiap record, timestamp, ID, versi, status, dan batas ukuran source sebelum membuka readwrite transaction.
- Tampilkan preview jumlah progress/solutions, record duplikat, konflik source, serta record yang berasal dari challenge/version yang tidak ada di katalog saat ini.
- Merge adalah default. Replace hanya melalui pilihan eksplisit dan konfirmasi; replace menghapus record yang tidak ada dalam backup.
- Record challenge yang sudah tidak ada di katalog tetap disimpan sebagai data arsip; jangan dibuang otomatis.
- Backup dengan schema lebih baru yang tidak dikenal ditolak tanpa mengubah data lokal. Schema lebih lama hanya diterima jika migrasi eksplisit tersedia.
- Merge progress untuk key yang sama: `status` menjadi `completed` jika salah satu sumber sudah completed; `completedAt` dipertahankan jika salah satu sumber sudah memiliki waktu completion (pilih waktu paling awal); `attemptCount` memakai nilai maksimum, bukan dijumlahkan karena backup tidak membawa riwayat event untuk menghindari hitung ganda; `lastAttemptAt`/`updatedAt` memakai timestamp terbaru dan `lastRunStatus`/jumlah test mengikuti record terbaru.
- Merge solution memilih `updatedAt` paling baru; jika timestamp sama, data lokal yang sudah ada menang agar restore tidak menimpa draft secara diam-diam.
- Seluruh perubahan import dilakukan dalam satu transaction untuk `progress` dan `solutions`. Bila salah satu write gagal, transaction abort dan data lokal tetap utuh.

### 13.6 Download source dan ZIP

- `Download .py`: unduh source solusi challenge yang sedang dibuka dengan nama file aman berdasarkan slug.
- `Download All Solutions .zip`: berisi `README.md`, `manifest.json`, dan satu folder per challenge-version dengan `solution.py`.
- Gunakan `fflate` versi `0.8.3` (MIT, tanpa runtime dependency) untuk ZIP. Muat secara lazy hanya setelah pengguna menekan tombol ZIP; jangan memasukkannya ke bundle awal Challenge.
- Export menggunakan Blob/Object URL dan anchor `download` sebagai fallback umum; File System Access API bukan syarat MVP.
- Source yang diunduh tidak memuat token, kredensial, atau data tersembunyi. Pengguna mengunggah file ke GitHub sendiri.

### 13.7 Navigasi dan struktur halaman

- Header hanya menampilkan satu item Challenges/Tantangan; Python, SQL, dan kategori teknologi lain menjadi pilihan di direktori tersebut.
- Direktori utama: `/challenges/` dan `/en/challenges/`.
- Katalog Python: `/challenges/python/` dan `/en/challenges/python/`. Detail: `/challenges/python/{slug}/` dan `/en/challenges/python/{slug}/`; slug sama dipakai pada kedua bahasa, sedangkan title/problem/instructions dilokalisasi melalui field `id`/`en`.
- Direktori dan route kategori didaftarkan pada `localizedRoutes` agar language switch dan sitemap mengenal pasangan route. Route detail dibuat oleh dynamic Astro route berbasis collection dan language switch mempertahankan slug yang sama.
- Status navigasi aktif mengenali seluruh route di bawah `/challenges/` tanpa menandai Python Playground sebagai aktif. Runtime dan content collection tetap spesifik kategori; SQL tidak dipaksa menggunakan schema atau runtime Python.

### 13.8 Struktur file dan pengujian yang menjadi acuan

Kandidat lokasi implementasi setelah kontrak disetujui:

```text
src/content.config.ts
src/content/python-challenges/*.json
src/pages/challenges/index.astro
src/pages/en/challenges/index.astro
src/pages/challenges/python/index.astro
src/pages/challenges/python/[slug].astro
src/pages/en/challenges/python/index.astro
src/pages/en/challenges/python/[slug].astro
src/components/python-challenge/
src/scripts/python-challenge/
  runner.mjs
  output-comparator.mjs
  runtime-loader.mjs
  storage/indexeddb-repository.mjs
  backup-codec.mjs
  source-export.mjs
src/i18n/routes.ts
src/components/Header.astro
src/i18n/dictionaries/id/...
src/i18n/dictionaries/en/...
tests/python-challenge-*.test.mjs
```

Pengujian minimum:

- Schema/collection: data kosong, locale hilang, ID/slug/test ID duplikat, stdin kosong vs baris kosong, expected output newline/whitespace.
- Runner: semua case lolos, output mismatch termasuk whitespace, prompt, stdin queue, input exhausted, Python exception, timeout, output limit, cancellation, dan isolasi dua case dengan nama modul yang sama.
- IndexedDB: create/open, CRUD, key compound, transaksi atomik, upgrade tanpa kehilangan data, blocked/versionchange, unavailable, quota/abort.
- Backup: valid, malformed JSON, format/schema salah, versi baru, unknown challenge, merge conflict, replace confirmation, rollback bila write gagal.
- Browser QA: runtime Skulpt 1.2.0 aktual dari asset pinned, bukan mock saja; desktop/mobile; reload/persist; import/export; download `.py` dan ZIP.

**Dependency testing:** repository native IndexedDB tetap tanpa dependency runtime. Untuk unit test Node, evaluasi `fake-indexeddb` sebagai devDependency agar transaksi dan upgrade dapat dites; tidak masuk bundle/deployment. Jika tidak ditambahkan, wajib ada browser integration test yang mencakup transaksi nyata.

### 13.9 File/proyek yang tidak boleh berubah tanpa alasan

- Jangan memindahkan atau menulis ulang `src/scripts/python-playground.js`.
- Jangan mengganti key/codec localStorage Python Playground, komponen editor, tampilan, autosave, import/export ZIP, atau konfigurasi runtime saat ini.
- Pemakaian adapter Skulpt bersama boleh dilakukan dari page loader Challenge dengan dependency injection. Perubahan shared adapter hanya jika prototipe membuktikan kontrak yang dibutuhkan tidak dapat dicapai tanpa perubahan; seluruh test Python Playground wajib tetap lulus.
- Tidak ada backend, OAuth, GitHub API, akun, token, hidden test, anti-cheat, atau server validation.

### 13.10 Keputusan Tahap 2 yang disetujui

1. Setujui model data bilingual satu file JSON per challenge dan semua test case publik.
2. Setujui input fixture sebagai array baris untuk `input()`, dengan prompt menjadi stdout dan input tidak di-echo.
3. Setujui exact output match setelah normalisasi line ending saja.
4. Setujui dua object store IndexedDB dan aturan merge yang dijelaskan di atas.
5. Setujui `fflate` lazy-loaded untuk ZIP, bukan dependency pada load awal halaman.

Seluruh lima keputusan pada bagian ini disetujui pemilik proyek pada 4 Desember 2026. Tahap 3 kemudian dimulai pada branch lokal `feat/python-challenge`.

---

## 14. Tahap 3 — fondasi UI lokal

**Tujuan:** menyediakan halaman katalog/detail dan editor Challenge yang terpisah dari Python Playground. Tahap ini tidak menjalankan kode dan tidak mengubah controller/runtime Playground.

### 14.1 File yang ditambahkan

- `src/config/challenges/python/schema.mjs` — schema Zod untuk definisi Challenge, bilingual copy, difficulty/tags/order, starter code, dan test case.
- `src/content/python-challenges/py-basic-001-hello-python.json` — challenge output pertama.
- `src/content/python-challenges/py-basic-002-sum-two-numbers.json` — challenge input dan penjumlahan.
- `src/content/python-challenges/py-basic-003-rectangle-area.json` — challenge input dan luas persegi panjang.
- `src/i18n/dictionaries/id/features/python-challenge.mjs` dan `src/i18n/dictionaries/en/features/python-challenge.mjs` — dictionary UI ID/EN.
- `src/components/python-challenge/PythonChallengeCatalogPage.astro` — katalog.
- `src/components/python-challenge/PythonChallengeDetailPage.astro` — detail, editor, test case publik, dan panel hasil.
- `src/scripts/python-challenge-editor.js` — adapter UI editor Challenge yang memakai CodeMirror adapter eksisting.
- `src/components/challenges/ChallengesDirectoryPage.astro` — halaman induk untuk memilih kategori tantangan.
- `src/pages/challenges/index.astro` dan `src/pages/en/challenges/index.astro` — route direktori utama.
- `src/pages/challenges/python/` dan `src/pages/en/challenges/python/` — route katalog dan detail Python di bawah direktori umum.
- `tests/python-challenge-content.test.mjs` — tes schema, content, route, dan kontrak UI.

### 14.2 File existing yang diperbarui

- `src/content.config.ts` — registrasi collection `pythonChallenges`.
- `src/i18n/routes.ts` — route direktori Challenges, route kategori Python ID/EN, dan sitemap registry.
- `src/i18n/index.ts` — registrasi dictionary direktori Challenges dan feature dictionary Python Challenge.
- `src/i18n/dictionaries/id/navigation.mjs` dan `src/i18n/dictionaries/en/navigation.mjs` — satu label menu Challenges/Tantangan.
- `src/i18n/dictionaries/id/features/challenges.mjs` dan `src/i18n/dictionaries/en/features/challenges.mjs` — copy direktori umum dan kategori yang tersedia.
- `src/components/Header.astro` — menu desktop/mobile dan active state.
- `src/components/header/LanguageSwitcher.astro` — menerima alternate path eksplisit untuk detail dinamis.
- `src/components/SeoHead.astro` dan `src/layouts/BaseLayout.astro` — meneruskan alternate path untuk hreflang detail dinamis.
- `src/pages/sitemap.xml.ts` — menambahkan seluruh detail Challenge dalam dua bahasa; seluruh JSON pada collection v1 dianggap terbit.
- `tests/i18n-dictionaries.test.mjs`, `tests/i18n-routes.test.mjs`, `tests/i18n-ui-copy.test.mjs`, `tests/i18n-route-seo.test.mjs`, dan `tests/i18n-route-consumers.test.mjs` — coverage navigasi, dictionary, route, dan sitemap.

### 14.3 Batas dan status verifikasi

- Tombol Run sengaja disabled sampai Tahap 4.
- Test case dan expected output ditampilkan publik. Data v1 menggunakan `order`, `difficulty`, dan `tags` sesuai kontrak Tahap 2; tidak menambahkan field publication/category/estimated-time yang tidak ada pada kontrak.
- CodeMirror menggunakan URL/SRI versi yang sama dengan konfigurasi Python Playground; controller `python-playground.js` tidak disentuh.
- Editor Challenge menggunakan entry script tersendiri dan adapter CodeMirror reusable.
- Semua detail challenge menerima `translationHref` eksplisit agar language switcher dan hreflang menuju pasangan locale yang benar.
- Patch dibuat berdasarkan snapshot lokal yang diunggah.

**Verifikasi pada snapshot:** seluruh `.js`/`.mjs` lolos `node --check`; tiga JSON lolos pemeriksaan struktur/keunikan sesuai kontrak; 38 string dictionary ID/EN cocok termasuk placeholder; enam tes route SEO/UI yang dependensinya tersedia lulus; `git apply --check`, penerapan patch, dan `git diff --check` lulus pada salinan bersih dengan `core.autocrlf=true`.

**Verifikasi pada repository pemilik sebelum revisi direktori:** `npm test` menghasilkan 140/140 tes lulus; `npx astro check` menghasilkan 0 errors, 0 warnings, dan 4 hints. Hasil tersebut berlaku untuk struktur route sebelum revisi pada bagian 14.4.

**Belum diverifikasi setelah revisi direktori:** `npm test`, `npx astro check`, `npm run build`, dan QA browser perlu dijalankan ulang pada repository lokal pemilik. Snapshot penyusunan patch tidak memuat seluruh repository dan `node_modules`.

---

### 14.4 Revisi penempatan fitur — 4 Desember 2026

Setelah pemeriksaan lokal (`npm test`: 140/140 lulus; `astro check`: 0 errors, 0 warnings, 4 hints), penempatan fitur direvisi agar dapat menampung kategori teknologi lain pada masa mendatang. Perubahan ini adalah revisi struktur navigasi/route, bukan penggabungan runtime:

- Header memakai satu tautan `Challenges` / `Tantangan`.
- `/challenges/` menjadi direktori kategori yang sudah tersedia; saat ini hanya Python yang ditampilkan. SQL tidak ditampilkan dan dicatat sebagai backlog setelah SQL Playground tersedia.
- `/challenges/python/` menjadi katalog Python; halaman detail berada pada `/challenges/python/{slug}/`. Versi Inggris berada di bawah `/en/challenges/`.
- Collection, schema, editor, dan runner tetap khusus Python. SQL Challenge kelak dapat menggunakan schema, editor, serta runtime tersendiri, tetapi pengembangannya menunggu SQL Playground.
- Katalog Python menyediakan tautan kembali ke direktori utama. Halaman detail tetap kembali ke katalog Python.
- Python Challenge lama pada `/python-challenge/` belum pernah dirilis sebagai bagian dari commit publik Tahap 3; route baru menggantikan route lokal sebelumnya.

**Verifikasi revisi pada snapshot:** seluruh `.js`/`.mjs` lolos `node --check`; enam tes SEO/UI yang dependensinya tersedia lulus; dictionary direktori dan Python memiliki key ID/EN yang sepadan; `git diff --check` lulus.

**Verifikasi repository lokal pemilik setelah revisi direktori:**

- `npm test`: 141/141 lulus.
- `npx astro check`: 0 errors, 0 warnings, 4 hints. Hints sama seperti sebelumnya; dua pada Python Playground lama dan dua pada stylesheet Python Challenge.
- Pemilik melaporkan `npm run build` tidak menunjukkan error dan hints tetap sama.
- QA visual browser belum dilaporkan.

---

### 14.5 Tahap 4 — Skulpt Challenge Runner

Tahap 4 mengaktifkan eksekusi solusi pada halaman detail Python Challenge. Implementasi dibuat sebagai runner khusus Challenge dan memakai Skulpt 1.2.0 melalui adapter runtime bersama. Controller `src/scripts/python-playground.js`, adapter runtime bersama, konfigurasi asset, penyimpanan, dan UI Python Playground tidak diubah pada patch ini.

Perilaku yang diimplementasikan:

- Tombol **Run All Tests** menjalankan seluruh test case berurutan dengan satu runtime adapter per rangkaian. `Promise.all` tidak digunakan karena objek Skulpt bersifat shared/global.
- Skulpt dan standard library dimuat secara lazy saat tombol Run pertama kali ditekan. Asset menggunakan URL versi-pinned dan SRI yang telah ada pada konfigurasi integrasi Python Playground; script runtime dan standard library dimuat berurutan.
- Setiap test case mendapat input queue, stdout collector, dan statusnya sendiri. Eksekusi menerima source yang sama tetapi tidak membawa input/output case sebelumnya.
- Prompt dari `input(prompt)` ditulis ke stdout. Nilai fixture stdin diteruskan ke program dan tidak di-echo kembali ke stdout. Jika program meminta input melebihi fixture, statusnya `input_exhausted`.
- Perbandingan output hanya menormalkan `CRLF`/`CR` menjadi `LF`, kemudian memakai exact equality. Spasi, baris kosong, dan trailing newline tetap diperhitungkan.
- Satu case yang menghasilkan runtime error, timeout, atau output berbeda tidak menghentikan case berikutnya. Tombol Stop atau batas seluruh suite menghentikan rangkaian dan menandai case tersisa `skipped`.
- Batas stabilitas: 10 detik per case (mengikuti adapter Skulpt), 30 detik satu rangkaian termasuk pemuatan runtime, maksimal 20 test case, dan stdout maksimal 100.000 karakter per case.
- Pesan dan status hasil tersedia dalam dictionary Indonesia/Inggris. UI menampilkan output aktual dan keterangan setiap case.
- Jika pengguna menghentikan saat runtime masih dimuat, UI dapat menyelesaikan rangkaian tanpa menunggu proses load; runtime yang datang terlambat langsung di-dispose dan tidak dieksekusi.

File baru:

- `src/scripts/python-challenge/runner.mjs` — validasi kasus, input queue, stdout collector, output comparator, status, cancellation, dan batas suite.
- `src/scripts/python-challenge/runtime-loader.mjs` — pemuatan lazy Skulpt dan standard library dengan SRI.
- `src/scripts/python-challenge/runner-controller.mjs` — penghubung UI Challenge dengan editor dan runtime adapter.
- `tests/python-challenge-runner.test.mjs` — tes unit kontrak runner.
- `tests/python-challenge-runtime-loader.test.mjs` — tes pemuatan runtime.

File diperbarui:

- `src/scripts/python-challenge-editor.js` — menginisialisasi runner untuk halaman Challenge, dengan fallback textarea tetap berfungsi.
- `src/components/python-challenge/PythonChallengeDetailPage.astro` — mengaktifkan kontrol Run/Stop, menyediakan fixture publik ke controller, dan menambahkan terjemahan runner.
- `src/i18n/dictionaries/id/features/python-challenge.mjs` dan `src/i18n/dictionaries/en/features/python-challenge.mjs` — label status dan pesan hasil runner bilingual.
- `tests/python-challenge-content.test.mjs` — verifikasi wiring UI dan dictionary runner.

Batas Tahap 4:

- Semua test case tetap publik dan dijalankan client-side. Ini alat latihan, bukan anti-cheat, sertifikasi, atau validasi server-side.
- Skulpt menjalankan loop/input secara kooperatif untuk Stop. Operasi yang memblokir main thread atau tidak melakukan yield dapat menunda respons tombol Stop; batas ini disampaikan di UI.
- Status `completed` saat ini hanya ditandai pada halaman yang sedang terbuka. Progress dan source belum disimpan; IndexedDB adalah pekerjaan Tahap 5.
- Backup/restore JSON, download `.py`/ZIP, dan progres lintas reload belum dibuat.

**Verifikasi pada snapshot implementasi Tahap 4:** 24/24 tes runner dan runtime-loader lulus; seluruh `.js`/`.mjs` lolos `node --check`; dictionary Python Challenge memiliki 66 key sepadan dan placeholder ID/EN cocok. Tes konten Astro tidak dapat dijalankan pada snapshot ini karena dependency `astro`/`node_modules` tidak tersedia. Eksekusi Skulpt CDN aktual dan UI browser juga belum diuji; keduanya wajib diperiksa di repository lokal sebelum Tahap 4 dinyatakan selesai.

### 14.6 Revisi antarmuka dan backlog — 4 Desember 2026

Menanggapi review pemilik setelah Tahap 4 berjalan:

- Kartu SQL di `/challenges/` dihapus. Direktori hanya menampilkan kategori yang siap dipakai; saat ini Python. SQL Challenge tidak ditampilkan sebagai kategori yang seolah-olah sudah tersedia.
- SQL Challenge masuk backlog dengan dependensi eksplisit: dikembangkan setelah SQL Playground selesai, agar desain editor, query execution, fixture database, dan runtime dapat diturunkan dari pengalaman SQL Playground.
- Halaman pengerjaan Python Challenge menggunakan `PlaygroundLayout`, bukan `BaseLayout`. Dengan demikian halaman berjalan pada tinggi viewport penuh, tanpa header/footer situs global, dan memiliki toolbar sendiri untuk kembali ke katalog serta berpindah bahasa.
- Area kerja desktop memakai dua kolom: problem/instruksi dan editor di sisi utama; test cases dan hasil di panel samping. Panel memiliki scroll internal agar editor dan hasil tetap berada dalam ruang layar. Pada layar kecil, panel ditumpuk dan halaman dapat digulir secara vertikal.
- `PlaygroundLayout` menerima `alternatePath` opsional agar hreflang detail Challenge tetap menuju pasangan bahasa dengan slug yang sama. Pemakaian lama oleh Python Playground tidak berubah.
- Hint TypeScript pada test runner akibat destructuring parameter `requestInput` yang tidak dipakai dibersihkan.

**Batas perubahan:** tidak ada perubahan pada controller Python Playground, runtime adapter bersama, konfigurasi Skulpt, atau penyimpanan workspace Python Playground.

### 14.7 Katalog Python Challenge sebagai dashboard mandiri — 4 Desember 2026

Menanggapi review pemilik setelah halaman detail memakai ruang kerja khusus:

- Halaman katalog `/challenges/python/` dan `/en/challenges/python/` juga menggunakan `PlaygroundLayout`, bukan `BaseLayout`. Katalog memiliki viewport penuh, toolbar sendiri, tautan kembali ke direktori Challenges, dan language switcher.
- Area utama menampilkan daftar challenge; panel samping menampilkan ringkasan progres dan panduan alur latihan. Pada layar kecil, panel disusun vertikal dan halaman dapat digulir.
- Jumlah challenge tersedia dihitung dari content collection. Jumlah challenge selesai dan percobaan belum ditampilkan sebagai angka nol karena IndexedDB belum diimplementasikan; UI menyatakan bahwa metrik tersebut menunggu tahap persistence.
- Katalog tidak menulis atau membaca progres tiruan dari localStorage/sessionStorage. Tahap 5 tetap bertanggung jawab menghubungkan panel ke object store `progress` dan `solutions` yang sudah disetujui.

**Batas perubahan:** tidak ada perubahan pada Python Playground, runtime Skulpt, runner detail, atau kontrak IndexedDB. Tahap ini menyiapkan shell dashboard katalog; persistence tetap pekerjaan Tahap 5.

---

### 14.8 Tahap 6 — backup, restore, dan source export

Patch Stage 6 menambahkan kemampuan portabilitas data tanpa backend, akun, kredensial, maupun GitHub API.

**Komponen implementasi:**

- `src/scripts/python-challenge/backup.mjs` — pembuatan/serialisasi backup JSON, parser dan validator, preview import, serta generator ZIP.
- `src/scripts/python-challenge/download.mjs` — helper download Blob untuk JSON, ZIP, dan source `.py` dengan filename aman.
- `src/scripts/python-challenge/portability-controller.mjs` — wiring UI katalog untuk export/import, preview, strategi merge/replace, dan status.
- `src/scripts/python-challenge/storage/indexeddb-repository.mjs` — `importSnapshot()` untuk menerapkan snapshot lintas dua object store dalam satu readwrite transaction.
- `src/scripts/python-challenge-download.js` dan `PythonChallengeDetailPage.astro` — download source dari editor terkini melalui getter editor yang sudah ada, dengan fallback textarea.
- `PythonChallengeCatalogPage.astro` — panel export/import/preview di dashboard katalog.
- Dictionary ID/EN — seluruh kontrol dan feedback portabilitas.

**Aturan implementasi:**

- Backup JSON menggunakan format `jurnal-it-python-challenge-backup`, schema version `1`, timestamp ekspor, dan dua array record.
- Ekspor menyertakan solusi secara default; checkbox dapat mengecualikan source code.
- File backup dibatasi 10 MiB, masing-masing array maksimal 1.000 record, dan setiap source maksimal 512 KiB ketika source disertakan. Ekspor progres tanpa source tetap dapat berjalan meskipun ada draft source yang terlalu besar.
- ZIP dibatasi maksimal 50 MiB total source tak terkompresi. Generator juga menolak dua challenge ID yang berubah menjadi path ZIP aman yang sama.
- Import memvalidasi semua data sebelum transaksi tulis. Challenge/version yang tidak ada pada katalog aktif tetap diterima sebagai arsip.
- Merge menjadi default. `attemptCount` memakai maksimum; completion dipertahankan; solusi lokal menang bila `updatedAt` sama.
- Replace membersihkan kedua object store dan hanya dapat dijalankan setelah checkbox konfirmasi dicentang. Operasi clear/write untuk dua store berada dalam satu transaksi agar gagal berarti rollback.
- ZIP berisi `README.md`, `manifest.json`, dan satu `solution.py` untuk setiap challenge-version. `fflate@0.8.3` dimuat dengan dynamic import hanya setelah pengguna menekan tombol ZIP.
- Download `.py` memakai source editor terkini, tidak hanya data yang telah tersimpan. Backup JSON dan ZIP memakai snapshot IndexedDB.

**File yang diperkirakan berubah pada patch:** `package.json`, `package-lock.json`, repository IndexedDB, helper fake IndexedDB, dua komponen Astro, dua browser entry/controller, dua dictionary, modul backup/download/portability, dan tes terkait.

**Verifikasi:** patch menambahkan tes unit backup parser/preview/ZIP, merge/replace/rollback IndexedDB, UI, dan dictionary. Pemeriksaan runtime Skulpt tidak berubah. Belum ada `npm test`, `astro check`, `npm run build`, atau QA browser yang dijalankan pada working tree lokal; semuanya masih menjadi checklist penerapan.

---

### 14.9 Perbaikan transaksi import Stage 6 — 4 Desember 2026

Hasil `npm test` setelah penerapan Stage 6: 219 lulus, 4 gagal. Seluruh kegagalan berasal dari `importSnapshot()`:

- Operasi import sebelumnya menunggu Promise request di tengah transaksi, kemudian baru menjadwalkan `put()`/`clear()` lanjutan. Fake IndexedDB mengakhiri transaksi saat antrean request kosong, sehingga operasi berikutnya menerima `InvalidStateError`.
- Import sekarang menjadwalkan operasi tulis secara sinkron di callback `onsuccess` request `getAll()`, ketika transaksi masih aktif. Strategi `replace` mengantrekan `clear()` dan seluruh `put()` langsung dalam transaksi yang sama.
- `importSnapshot()` ditandai `async` agar kesalahan validasi awal (strategi tidak dikenal/record duplikat) menjadi Promise rejection seperti kontrak API yang diuji, tanpa membuka database atau transaksi.

**Status:** diterapkan dan diverifikasi lokal: `npm test` 223/223, Astro check 0 errors/0 warnings/0 hints, build dan QA fungsional Stage 6 berhasil menurut laporan pemilik.

### 14.10 Revisi UI pertama — Stage 7.1 — 5 Desember 2026

Menindaklanjuti review pemilik terhadap dashboard dan halaman detail Python Challenge:

- Dashboard: menghapus subjudul `RUANG LATIHAN PYTHON` pada toolbar dan judul/eyebrow katalog yang mengulang nama halaman.
- Dashboard: menghapus metrik agregat `Total Percobaan`; jumlah percobaan ditampilkan pada kartu masing-masing challenge.
- Progress: menjalankan ulang test setelah challenge berstatus `completed` tidak menambah `attemptCount` atau mengubah `lastAttemptAt`.
- Detail: menghapus subjudul ID challenge, label Python, dan status completion di bawah judul.
- Detail: menyatukan Run All Tests dan Stop menjadi satu tombol yang berganti label dan gaya saat eksekusi berlangsung.
- Responsif: prioritas konten challenge didahulukan di layar kecil dan overflow halaman detail dipertahankan hingga breakpoint desktop besar.
- Tidak mengubah schema IndexedDB, backup/restore, ekspor `.py`/ZIP, runtime Skulpt, atau controller Python Playground.

**Baseline:** checkpoint Stage 6 branch `feat/python-challenge`, commit `c0f6ce14469fcf5c99df6feb57b92e8e1a9f890f`.

**File revisi:** komponen katalog/detail, runner controller, progress controller, progress page controller, dictionary ID/EN, tes katalog/content/progress, dan development log.

**Status patch:** diterapkan pada working tree lokal; `npm test` lulus 223/223. Pemeriksaan Astro, build, dan QA visual masih menunggu.

**Verifikasi:** `npm test` 223/223 lulus dan `git diff --check` bersih. Belum ada hasil `npx astro check`, `npm run build`, atau QA visual desktop/mobile. QA harus memastikan jumlah percobaan per challenge tidak bertambah setelah completion dan tombol Run/Stop dapat menghentikan runner yang aktif.

### 14.11 Sepuluh challenge tambahan, paginasi, dan perapian dashboard — Stage 7.2 — 5 Desember 2026

Menindaklanjuti QA visual pemilik pada dashboard Python Challenge:

- Menambahkan 10 latihan bilingual baru (ID/EN), sehingga katalog berisi 13 challenge.
- Menambahkan paginasi client-side sebanyak 9 challenge per halaman dengan tombol Sebelumnya/Berikutnya dan ringkasan rentang item.
- Memisahkan challenge selesai ke daftar ringkas satu kolom dengan pemisah visual agar kelompok selesai tidak tampak seperti sisa grid kartu aktif.
- Mengelompokkan challenge belum selesai lebih dahulu dan challenge selesai pada bagian terpisah; perubahan status dari IndexedDB akan menyegarkan urutan serta halaman aktif.
- Memindahkan panel progres dan backup/restore ke kolom kiri; pada layar kecil panel tersebut tampil lebih dahulu sebelum daftar challenge.
- Menumpuk kontrol checkbox dan tombol ekspor backup dalam satu kolom agar tidak timpang pada lebar tablet.
- Menyederhanakan metadata kartu dengan menghilangkan ID internal yang tidak diperlukan pada tampilan.
- Menambahkan 10 tes unit untuk batas halaman, navigasi, pengelompokan status, dan pembaruan setelah challenge selesai.

**Status:** implementasi disiapkan melalui skrip lokal; penerapan, tes, Astro check, build, dan QA browser Stage 7.2 masih menunggu verifikasi pemilik proyek.

### 14.12 Audit kartu selesai dan handoff Stage 7.3 — 6 Desember 2026

Hasil penerapan Stage 7.2 dan QA visual terakhir:

- Pemilik proyek melaporkan skrip Stage 7.2 lolos validasi dan diterapkan: 7 file lama diperbarui dan 12 file baru dibuat (10 data challenge, 1 controller tampilan katalog, dan 1 file tes katalog).
- Katalog bertambah dari 3 menjadi 13 challenge. Paginasi disesuaikan menjadi 9 challenge per halaman; grid kartu belum selesai tetap responsif (2 kolom pada ukuran menengah dan 3 kolom pada layar sangat lebar).
- Challenge belum selesai dan selesai dipisahkan. Panel progres serta backup/restore berada di kolom kiri; tombol ekspor disusun vertikal untuk menghindari layout timpang di tablet.
- Perbaikan tampilan challenge selesai diterapkan melalui skrip layout fix v2. Skrip melaporkan 3 file diperbarui dan 3 file sudah sesuai sehingga dilewati. Perubahan mengarahkan kelompok selesai ke daftar satu kolom yang lebih ringkas.
- Sebelum layout fix v2 diterapkan, pemilik menjalankan `npm test`: 235 tes, 234 lulus dan 1 gagal. Kegagalan ada pada assertion regex kelas Tailwind arbitrary grid di `tests/python-challenge-catalog.test.mjs:47`; skrip layout fix v2 juga memperbaiki assertion tersebut. Tes belum dilaporkan ulang setelah skrip v2 diterapkan.
- `npx astro check` setelah penerapan awal Stage 7.2 menghasilkan 0 errors, 0 warnings, dan 0 hints pada 186 file Astro. Pemeriksaan ini dilakukan sebelum layout fix v2; perlu diulang.
- `npm run build` belum dilaporkan setelah perubahan Stage 7.2. Hasil build 76 halaman yang tercatat sebelumnya berasal dari verifikasi Stage 7.1, bukan verifikasi Stage 7.2.
- Screenshot terakhir menunjukkan kelompok `SUDAH SELESAI` sudah terpisah dan kartu menjadi horizontal, tetapi tombol `BUKA TANTANGAN` terlalu besar/tinggi sehingga menjadi bidang hijau dominan. Proporsi kartu selesai masih perlu diperbaiki.

**Spesifikasi UX Stage 7.3 — belum diimplementasikan:**

- Pertahankan daftar challenge selesai satu kolom; jangan kembalikan ke grid tiga kolom.
- Perkecil CTA desktop menjadi tinggi sekitar 44–48 px dan lebar intrinsik sekitar 180–200 px, bukan meregang mengisi tinggi kartu.
- Pusatkan CTA secara vertikal di sisi kanan kartu desktop; rapatkan padding dan jarak internal agar tinggi kartu lebih proporsional.
- Perjelas status selesai dengan aksen hijau secara terukur, tanpa menambah dekorasi yang tidak diperlukan.
- Pada mobile, letakkan CTA di bawah konten dan boleh dibuat selebar kartu, tetapi pertahankan tinggi tombol tetap ringkas.
- Jangan mengubah runner, IndexedDB, backup/restore, atau logika paginasi untuk pekerjaan UI ini kecuali audit menemukan kebutuhan nyata.

**Urutan kerja untuk percakapan berikutnya:**

1. Jalankan ulang `npm test`, `npx astro check`, dan `npm run build` pada kondisi setelah layout fix v2.
2. Implementasikan Stage 7.3 secara terisolasi pada komponen kartu selesai dan style terkait; dokumentasikan setiap patch.
3. QA visual desktop, tablet, dan mobile, termasuk 1, 3, dan seluruh challenge selesai.
4. Periksa `git diff --check`, `git status --short`, dan seluruh diff. Pastikan helper `.mjs` sementara serta backup log lokal tidak ikut commit.
5. Jangan commit/push sebelum pemilik proyek menyetujui hasil QA.

### 14.13 Patch Stage 7.3 — proporsi kartu selesai — 6 Desember 2026

Patch UI Stage 7.3 memperbaiki proporsi kartu challenge yang telah selesai tanpa mengubah struktur katalog, controller paginasi, runner, atau persistence.

**Perubahan implementasi:**

- CTA desktop tidak lagi meregang mengikuti tinggi konten. Tombol dipusatkan secara vertikal di kolom kanan, menggunakan lebar intrinsik dengan minimum 180 px serta tinggi minimum 48 px.
- Padding horizontal dan vertikal CTA diringkas.
- Pada mobile, CTA tetap berada setelah konten, menggunakan lebar kartu dan mempertahankan tinggi yang ringkas.
- Label status `completed` menggunakan aksen hijau brand.
- Aksen border kiri dan shadow kartu tetap dipertahankan.

**File yang berubah:**

- `src/components/python-challenge/PythonChallengeCatalogPage.astro`
- `tests/python-challenge-catalog.test.mjs`
- `docs/PYTHON_CHALLENGE_LOG.md`

**Batas perubahan:** tidak mengubah runner Skulpt, adapter runtime, IndexedDB, backup/restore, ekspor `.py`/ZIP, data challenge, atau logika paginasi.

**Hasil verifikasi lokal berdasarkan laporan pemilik proyek:**

- `npm test`: 235 tes lulus sebelum regression test khusus Stage 7.3 ditambahkan kembali.
- `npx astro check`: dilaporkan aman.
- `npm run build`: berhasil.
- `git diff --check`: bersih.
- QA visual desktop: CTA berada di sisi kanan, proporsional, dan tidak stretch.
- QA visual tablet: susunan dua kolom tetap terjaga.
- QA visual mobile: satu kolom, CTA full-width, dan tinggi tombol tetap ringkas.

**Cakupan QA:** variasi satu challenge selesai sudah diperiksa. Variasi tiga dan seluruh 13 challenge selesai belum dilaporkan diuji secara terpisah.

**Status:** implementasi dan QA visual utama Stage 7.3 selesai. Regression test khusus dan pencatatan final ini ditambahkan untuk melengkapi checkpoint. Belum dilakukan commit atau push.

**Tindak lanjut:** jalankan ulang `npm test` setelah regression test ditambahkan, lalu periksa `git diff --check`, `git status --short`, dan seluruh diff. Minta persetujuan pemilik proyek sebelum membuat checkpoint commit.


### 14.14 Accessibility follow-up — nama link katalog — 6 Desember 2026

Audit aksesibilitas menemukan bahwa CTA pada setiap kartu katalog memakai accessible name generik yang sama (`Buka Tantangan` / `Open Challenge`). Nama tersebut tidak mengidentifikasi challenge ketika link dibaca terpisah dari konteks kartu.

**Perbaikan:**

- Tambahkan `aria-label` pada link CTA yang menggabungkan label aksi dengan judul challenge dalam bahasa aktif.
- Teks visual, ukuran tombol, layout, dan URL tidak berubah.
- Tambahkan assertion pada regression test katalog untuk menjaga nama link tetap deskriptif.

**Batas perubahan:** hanya komponen katalog, assertion test katalog, dan development log. Tidak mengubah runner, IndexedDB, backup/restore, source export, atau paginasi.

**Verifikasi:** menunggu `npm test`, `npx astro check`, dan production build lokal setelah patch diterapkan.

### 14.15 Revisi dashboard, sequential unlock, dan feedback hasil — Stage 7.4 — 6 Desember 2026

Stage 7.4 menindaklanjuti review UX dashboard dan halaman detail setelah Stage 7.3 dipush pada checkpoint `a22052d9459f9933cb3adf1c30ec1cf9a0047c35`.

**Dashboard:**

- Semua challenge menggunakan satu pola kartu horizontal satu kolom; CTA berada di sisi kanan desktop dan berpindah ke bawah pada mobile.
- Filter `Belum selesai` / `Selesai` menggantikan dua kelompok yang selalu ditumpuk. Hitungan tiap filter berasal dari progres versi challenge aktif.
- Paginasi mengikuti kelompok yang sedang dipilih dan kembali ke halaman pertama saat filter berubah. Pada mobile, ringkasan halaman menempati baris atas dan tombol Sebelumnya/Berikutnya berdampingan dengan lebar seimbang.
- Kartu yang belum lolos prasyarat menampilkan status terkunci. SSR menggunakan default fail-closed: hanya challenge dengan `order` paling awal yang aktif sebelum IndexedDB dibaca.

**Sequential unlock dan kompatibilitas progres:**

- Challenge yang belum selesai hanya terbuka setelah seluruh challenge dengan `order` lebih kecil memiliki record `completed` untuk pasangan `challengeId` + `challengeVersion` aktif.
- Halaman detail melakukan pemeriksaan yang sama, sehingga membuka URL langsung tidak melewati gate katalog.
- Challenge yang sudah tercatat selesai pada versi aktif tetap bisa dibuka untuk review meskipun progres lama memiliki celah.
- Jika IndexedDB tidak tersedia, hanya challenge pertama yang tetap dapat dijalankan; challenge selanjutnya gagal-tertutup. Ini adalah pengaturan alur latihan client-side, bukan anti-cheat atau validasi server-side.
- Unlock diturunkan dari object store progres yang sudah ada. Tidak ada perubahan schema IndexedDB atau format backup JSON.

**Halaman detail dan feedback runner:**

- Notice runtime panjang dipindahkan ke dialog informasi native yang dibuka melalui tombol info. Status penyimpanan di footer editor dan dialog diperbarui dari status IndexedDB aktual.
- Dialog hasil membedakan tes lulus dengan progres tersimpan, tes lulus tetapi progres gagal tersimpan, tes gagal/timeout/runtime error, dan pengujian yang dihentikan.
- Tombol ke challenge berikutnya hanya ditampilkan ketika `finishAttempt()` mengonfirmasi status `saved` dan progres `completed`. Tujuan berikutnya dihasilkan dari urutan collection; challenge terakhir kembali ke katalog.
- Tombol Coba Lagi menjalankan ulang source pada editor, sedangkan hasil detail tetap tersedia pada panel pengujian.

**File utama yang berubah:** komponen katalog/detail, route statis ID/EN, controller katalog/progres/runner, bootstrap editor, dictionary ID/EN, tes controller/UI, dan development log.

**Verifikasi yang tersedia pada paket patch:** 22 tes terisolasi untuk progression, filter/pagination, dan access gate lulus pada Node test harness. `git apply --numstat` mem-parsing seluruh patch. Ini belum menggantikan `git apply --check` terhadap working tree pemilik, `npm test` penuh, `npx astro check`, production build, atau QA browser.

**Status:** patch Stage 7.4 disiapkan terhadap baseline remote `a22052d`. Belum diterapkan atau diverifikasi pada checkout lokal pemilik proyek. Jangan commit sebelum tes penuh dan QA desktop/tablet/mobile.

## 15. Sumber teknis eksternal

- [MDN — IndexedDB API](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API): storage terstruktur/asynchronous untuk data browser.
- [MDN — Web Storage API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Storage_API): localStorage/sessionStorage; operasi synchronous dan terikat origin.
- [MDN — Storage quotas and eviction criteria](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria): kuota berbeda antar browser, best-effort storage dapat dihapus, dan private browsing memiliki perilaku berbeda.
- [MDN — StorageManager.persist()](https://developer.mozilla.org/en-US/docs/Web/API/StorageManager/persist): permintaan persistent storage; browser dapat menerima atau menolak.
- [MDN — HTMLAnchorElement.download](https://developer.mozilla.org/en-US/docs/Web/API/HTMLAnchorElement/download): mekanisme download file melalui anchor.
- [MDN — Window.showSaveFilePicker()](https://developer.mozilla.org/en-US/docs/Web/API/Window/showSaveFilePicker): progressive enhancement; API secure-context dan belum didukung merata.
- [MDN — Compression Streams API](https://developer.mozilla.org/en-US/docs/Web/API/Compression_Streams_API): mendukung gzip/deflate, bukan format ZIP.
- [Astro — Content collections](https://docs.astro.build/en/guides/content-collections/): `glob()` loader mendukung data JSON/YAML/TOML dan schema validasi Zod.
- [Astro — Content Loader API](https://docs.astro.build/en/reference/content-loader-reference/): rincian `glob()` dan schema untuk content collection.
- [MDN — Using IndexedDB](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API/Using_IndexedDB): transaksi `readonly`/`readwrite`/`versionchange` dan operasi object store.
- [MDN — IndexedDB Basic Terminology](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API/Basic_Terminology): transaksi harus singkat dan dapat di-abort.
- [Skulpt 1.2.0 — `src/import.js`](https://github.com/skulpt/skulpt/blob/1.2.0/src/import.js): `importMainWithBody()` reset import modules/compiler sebelum setiap run.
- [fflate 0.8.3 — npm](https://www.npmjs.com/package/fflate): library ZIP/decompression MIT tanpa runtime dependency; akan di-load secara lazy.
