# Arsitektur Playground Jurnal IT

**Status:** Refaktor Python Playground selesai — Fase A–G; Definition of Done terpenuhi berdasarkan test, build, CI, dan QA browser
**Versi:** 0.5
**Tanggal:** 2 Desember 2026
**Basis audit:** branch `main` pada commit `9c897645f194c7f18dcb9a00fdd3c08bb18b09e3`, diperbarui 2 Desember 2026

Dokumen ini menetapkan batas tanggung jawab dan kontrak awal untuk refaktor Playground Jurnal IT. Targetnya bukan membuat satu aplikasi universal yang memaksakan Python, Web, dan SQL memakai UI/runtime yang sama. Targetnya adalah menyediakan **core kecil yang stabil**, lalu setiap jenis Playground menyusun UI dan adapter sesuai kebutuhannya.

Dokumen ini merupakan spesifikasi dan catatan implementasi refaktor Python Playground. Fase A–G telah diintegrasikan: workspace core dan policy Python, kompatibilitas storage, autosave controller, adapter CodeMirror/Skulpt, shared UI shell, registry/i18n, cleanup, serta panduan penambahan Playground. P1 menambahkan diagnostik error Python yang terlokalisasi untuk bahasa Indonesia dan Inggris; audit integrasi P2 tidak menemukan defect integrasi yang terbukti pada alur runtime/workspace yang ditinjau. Per 2 Desember 2026, pengembang melaporkan 123 unit test lulus dan `npm run build` berhasil; GitHub Actions Run #73 juga menyelesaikan test/build dan deployment dengan sukses. QA browser desktop/mobile serta smoke test import ZIP (batal, konfirmasi, eksekusi, dan pemulihan setelah reload) dinyatakan berhasil oleh pengembang. Catatan ini merangkum hasil verifikasi yang dilaporkan, bukan pengujian yang dijalankan oleh pembaca dokumen ini.

---

## 1. Tujuan dan ruang lingkup

### 1.1 Tujuan

1. Mempertahankan seluruh perilaku Python Playground yang sudah berjalan.
2. Memisahkan fungsi workspace umum dari kebijakan dan runtime khusus Python.
3. Menghindari duplikasi pengelolaan file, autosave, status, dan komponen UI ketika Playground baru ditambahkan.
4. Memungkinkan setiap Playground memilih panel sendiri: terminal, live preview, query results, atau panel lain.
5. Menjaga data lokal pengguna dan arsip Python lama tetap dapat dibaca.
6. Menyediakan struktur yang mudah dipahami dan dipelihara oleh pengembang proyek.

### 1.2 Target jenis Playground

| Jenis | Editor | Panel pendamping | Runtime |
|---|---|---|---|
| Python | Editor kode Python | Terminal / output dan input | Skulpt |
| Web (HTML/CSS/JS) | Editor HTML, CSS, JavaScript | Live Preview dan Console | Browser sandbox |
| SQL | Editor SQL | Query Results dan opsional Database Explorer | SQL engine yang ditentukan kemudian |

Ketiganya berbagi beberapa kebutuhan, tetapi tidak harus memiliki bentuk workspace yang sama.

### 1.3 Bukan tujuan fase ini

- Membangun Web Playground atau SQL Playground.
- Mengganti Skulpt, CodeMirror, atau library editor yang sudah ada.
- Menentukan engine SQL atau mengimplementasikan database browser.
- Menambahkan backend, akun pengguna, sinkronisasi cloud, atau kolaborasi.
- Mengubah desain visual Python Playground.
- Menulis ulang seluruh `python-playground.js` dalam satu perubahan besar.

---

## 2. Temuan baseline repository

Audit dilakukan terhadap branch `main` pada commit yang tercantum di metadata dokumen ini.

### 2.1 Bagian yang sudah tersedia

- `src/config/playgrounds.mjs`: katalog metadata Playground.
- `src/layouts/PlaygroundLayout.astro`: layout halaman khusus Playground.
- `src/components/playground/`: komponen editor, workspace, terminal, modal, dan halaman Python.
- `src/scripts/python-playground.js`: controller utama interaksi Python.
- `src/scripts/python-playground-storage.mjs`: penyimpanan workspace lokal.
- `src/scripts/python-playground-archive.mjs`: validasi dan pembuatan ZIP project Python.
- `src/pages/python-playground.astro` dan `src/pages/en/python-playground.astro`: route ID dan EN.
- `src/components/playgrounds/PlaygroundsDirectory.astro`: direktori yang menggunakan katalog.
- `tests/playground-catalog.test.mjs`, `tests/python-playground-storage.test.mjs`, dan `tests/python-playground-archive.test.mjs`: test awal.

### 2.2 Coupling yang perlu dihilangkan

| Lokasi pada baseline | Coupling yang ditemukan | Pemisahan yang dituju |
|---|---|---|
| `python-playground.js` | DOM, file operations, autosave, modal, splitter, CodeMirror, Skulpt, terminal, ZIP | Pecah menjadi controller/core dan adapter Python secara bertahap |
| `python-playground-storage.mjs` | Hanya menerima `.py` dan mewajibkan `main.py` | Pertahankan sebagai codec/adapter legacy Python; core memakai workspace generik |
| `python-playground-archive.mjs` | Manifest, nama file, dan reserved names khusus Python | Tetap dimiliki adapter Python sampai ada kebutuhan serializer lain |
| `PlaygroundWorkspace.astro` | Explorer, editor, dan terminal diwajibkan satu layout | Shell/layout menjadi komposisi slot/panel opsional |
| `PlaygroundLayout.astro` | Sebelumnya mengambil `siteTranslation[language].pythonPlayground` hanya untuk skip link | Menggunakan `messages[language].playgrounds.playgroundSkipLink` yang bersifat global |
| Komponen Playground | Komponen adapter Python membaca namespace Python; layout shared sebelumnya ikut membacanya | Layout shared memakai teks global; komponen khusus Python tetap memakai namespace adapter |
| `playgrounds.mjs` + direktori | Route katalog sebelumnya hanya menyimpan path ID dan direktori membentuk route EN dengan prefix serta kondisi khusus ID `python` | Katalog menyimpan metadata netral bahasa; dictionary fitur menyimpan copy bilingual; route registry menyimpan pasangan ID/EN; direktori tidak memiliki cabang berdasarkan ID tool |
| `Toolbar.astro` | Komponen lama tidak dirujuk; tombol Run dan status penyimpanan sekarang berada di `CodeEditor.astro` | Dihapus pada cleanup Fase G setelah pencarian import dan referensi tidak menemukan pemakai |

### 2.3 Perilaku yang wajib dipertahankan

- Tampilan dan perilaku desktop/mobile yang sekarang.
- Bahasa Indonesia dan Inggris, termasuk route, label, modal, status, dan panduan.
- Membuat, memilih, mengganti nama, dan menghapus modul Python; `main.py` tetap dilindungi sesuai aturan sekarang.
- Eksekusi Python, `import` antarmodul, input interaktif, output terminal, penanganan error, dan batas eksekusi.
- Autosave lokal, pemulihan workspace, status penyimpanan, dan penanganan data invalid/quota.
- Export/import ZIP, termasuk validasi format, path, ukuran, checksum, dan konfirmasi sebelum workspace diganti.
- Responsivitas, splitter keyboard/pointer, drawer file explorer mobile, modal, dan aksesibilitas.

---

## 3. Prinsip arsitektur

1. **Core tidak mengetahui bahasa pemrograman.** Core tidak boleh mengimpor Skulpt, CodeMirror, SQL engine, atau kode preview web.
2. **Adapter memiliki aturan domain spesifik.** Aturan ekstensi, entry file, reserved names, runtime, dan format project berada pada adapter.
3. **UI disusun berdasarkan kebutuhan halaman.** Tidak ada asumsi bahwa semua Playground mempunyai terminal atau file explorer.
4. **Registry adalah metadata, bukan dependency injection container.** Katalog tidak mengimpor script runtime atau komponen Astro.
5. **Storage dan project archive adalah dua kontrak berbeda.** Autosave lokal tidak sama dengan export/import arsip.
6. **Backward compatibility didahulukan.** Refaktor tidak boleh menghilangkan kemampuan membaca data Python yang sudah tersimpan.
7. **Ekstraksi bertahap.** Perubahan dilakukan dalam irisan kecil, dites, lalu diintegrasikan.
8. **Abstraksi harus punya minimal dua kebutuhan yang nyata.** Jangan membuat framework plugin yang rumit untuk satu pemakai.
9. **Failure harus eksplisit.** Core mengembalikan status/error terstruktur, bukan menyamarkan kegagalan dengan fallback diam-diam.
10. **Tidak ada eksekusi kode pengguna di origin utama situs.** Isolasi runtime adalah tanggung jawab adapter dan harus ditinjau tersendiri.

---

## 4. Pembagian lapisan

```text
Route Astro
   │
   ▼
Adapter Page (Python / Web / SQL)
   ├── mengambil metadata dan terjemahan
   ├── memilih panel yang diperlukan
   ├── menghubungkan editor dan runtime
   └── menyediakan konfigurasi file / project
          │
          ├──────────────► Shared UI (shell, panel, explorer, dialogs)
          │
          ▼
       Core
       ├── Workspace model dan file operations
       ├── Autosave controller
       ├── Storage contract
       └── Project serializer contract
          │
          ▼
       Ports / injected adapters
       ├── Browser storage
       ├── Editor adapter
       ├── Runtime adapter
       └── Project codec
```

### 4.1 Core

Berisi model dan operasi workspace generik. Kode core sebaiknya berupa modul JavaScript murni yang tidak membutuhkan DOM agar dapat dites dengan Node.js.

### 4.2 Adapter

Menerapkan aturan tiap Playground. Adapter boleh menggunakan library atau browser API sesuai kebutuhan. Adapter menghubungkan core ke editor, runtime, penyimpanan, dan project format.

### 4.3 Shared UI

Komponen visual yang dapat digunakan ulang tanpa memaksakan panel atau perilaku. Komponen menerima props/slot dan tidak membaca `pythonPlayground` secara langsung.

### 4.4 Registry dan route

Registry mendeskripsikan tool untuk direktori dan metadata. Route Astro tetap eksplisit dan tipis; route mengimpor page adapter yang sesuai.

---

## 5. Kontrak domain workspace

### 5.1 Model workspace generik

Model awal yang diusulkan:

```js
{
  schemaVersion: 1,
  playgroundId: "python",
  files: {
    "main.py": "print('Hello')",
    "helpers.py": "message = 'Hello'"
  },
  activeFile: "main.py",
  updatedAt: "2026-11-30T00:00:00.000Z"
}
```

Ketentuan:

- `playgroundId` menjadi namespace logical project, bukan nama runtime.
- `files` adalah kumpulan file teks dengan key berupa relative path POSIX (`/` sebagai separator).
- `activeFile` harus menunjuk file yang ada.
- `updatedAt` adalah metadata penyimpanan, bukan sumber kebenaran untuk konflik sinkronisasi.
- Model core **tidak** mewajibkan `main.py`, `index.html`, atau `main.sql`.
- Model v1 hanya mendukung konten teks. Dukungan binary asset tidak ditambahkan sebelum Web Playground membuktikan bahwa hal itu diperlukan.

### 5.2 File path dan normalisasi

Core hanya menerima relative path yang telah dinormalisasi. Pemeriksaan keamanan generik minimal:

- tidak boleh kosong;
- tidak boleh diawali `/` atau `\\`;
- tidak boleh mengandung drive prefix seperti `C:`;
- tidak boleh mengandung segmen `.` atau `..`;
- tidak boleh mengandung NUL atau control characters;
- backslash ditolak, bukan diam-diam diubah menjadi separator;
- tidak boleh ada path duplikat setelah normalisasi;
- batas panjang path dan jumlah segmen diberlakukan melalui batas umum, lalu dapat diperketat adapter.

Contoh path:

| Playground | Path contoh | Kebijakan |
|---|---|---|
| Python | `main.py`, `helpers.py` | Root-only, ekstensi `.py`, reserved modules tetap berlaku |
| Web | `index.html`, `styles/main.css`, `scripts/app.js` | Nested relative paths diperbolehkan |
| SQL | `main.sql`, `queries/report.sql` | Ditentukan adapter; database state bukan file query biasa |

### 5.3 File policy milik adapter

Core memanggil policy, tetapi tidak menulis aturan ekstensi atau entry point sendiri.

Kontrak konseptual:

```js
const filePolicy = {
  validatePath(path, workspace) {
    // return { valid: true } atau { valid: false, code, messageKey }
  },
  getInitialFiles() {
    // object berisi file awal
  },
  getInitialActiveFile(files) {
    // nama file awal yang pasti ada
  },
  canRename(path, workspace) {},
  canDelete(path, workspace) {},
  limits: {
    maxFiles: 100,
    maxFileBytes: 512 * 1024,
    maxTotalBytes: 1024 * 1024,
  },
};
```

Batas di atas hanya contoh kontrak. Nilai final harus ditentukan berdasarkan kebutuhan masing-masing adapter dan tidak otomatis disalin ke Web/SQL.

### 5.4 Operasi workspace

Core menyediakan operasi murni yang menerima state dan policy, lalu menghasilkan state baru atau error terstruktur:

- `createWorkspace(config)`
- `addFile(workspace, path, content, policy)`
- `updateFile(workspace, path, content, policy)`
- `renameFile(workspace, from, to, policy)`
- `deleteFile(workspace, path, policy)`
- `setActiveFile(workspace, path)`
- `replaceWorkspace(current, next, policy)`

Ketentuan operasi:

- Input tidak dimutasi.
- File aktif tidak boleh menunjuk file yang sudah dihapus.
- Operasi delete/rename terhadap entry file mengikuti keputusan policy.
- Import workspace baru harus divalidasi penuh sebelum menggantikan workspace aktif.
- Kesalahan mengembalikan `code` stabil untuk test dan pemetaan pesan terjemahan.

---

## 6. Kontrak storage dan autosave

### 6.1 Storage adalah port

Core bergantung pada kontrak, bukan langsung pada `window.localStorage`.

```js
const workspaceRepository = {
  async load() {
    // empty | restored | invalid | unsupported_version | unavailable
  },
  async save(workspace) {
    // saved | blocked | invalid | failed | unavailable
  },
  async reset() {
    // cleared | failed | unavailable; explicit recovery action
  },
};
```

Implementasi localStorage menerima dependency `storage`, key, codec, dan policy sebagai input. Ini membuat unit test tidak membutuhkan browser.

### 6.2 Ownership format penyimpanan

- Core hanya memahami model workspace generik.
- Codec adapter mengubah model generik ke/dari format persisten.
- Key dan format tidak dibentuk dari string bebas di banyak tempat.
- Namespace storage setiap Playground harus terisolasi agar tidak saling menimpa.

### 6.3 Kompatibilitas Python wajib

Implementasi Python saat ini memakai key:

```text
jurnal-it:python-playground:workspace:v1
```

Format saat ini menyimpan `version`, `savedAt`, `activeFile`, dan object `files`, dengan aturan `.py` dan `main.py`.

Keputusan:

1. Jangan menghapus atau mengganti key tersebut pada refaktor awal.
2. Buat `PythonWorkspaceCodec` yang dapat membaca format lama dan mengubahnya ke model core.
3. Saat menyimpan, pertahankan format lama selama tidak ada kebutuhan migrasi yang disetujui.
4. Jangan menghapus data invalid atau versi yang lebih baru secara otomatis.
5. Jangan menjalankan migrasi destructive saat halaman baru dimuat.
6. Bila migrasi versi suatu saat diperlukan, lakukan read-old → validate → write-new → verify-new. Hapus key lama hanya pada fase terpisah setelah verifikasi berhasil dan ada keputusan eksplisit.

**Temuan audit baseline dan penyelesaian Fase C:** `readSavedWorkspace()` mempertahankan payload malformed/versi lebih baru saat membaca. Repository generik melakukan preflight sebelum menulis; data existing yang invalid atau memakai versi yang belum didukung menghasilkan status `blocked`, serta menyediakan `reset()` sebagai operasi eksplisit untuk pemulihan. Helper `writeSavedWorkspace()` lama juga memiliki preflight, tetapi runtime tidak lagi menggunakannya.

Implementasi yang ditambahkan:

- `src/scripts/playground/adapters/python/python-workspace-codec.mjs`: menerjemahkan workspace generik ke/dari format Python localStorage v1 tanpa mengganti key atau struktur payload.
- `src/scripts/playground/core/storage/local-storage-workspace-repository.mjs`: menyediakan port `load()`, `save()`, dan `reset()` dengan dependency storage, key, codec, serta clock yang diinjeksi.
- `src/scripts/python-playground-storage.mjs`: mempertahankan reader sinkron `readSavedWorkspace()` untuk pemulihan awal; helper writer legacy tidak lagi menjadi jalur tulis runtime.

Status `unsupported_version` dibedakan oleh repository agar adapter dapat menjelaskan data versi mendatang. Pada jalur import, status `blocked` dipetakan menjadi `invalid` untuk UI. `reset()` hanya menghapus key setelah dipanggil secara eksplisit; tidak ada reset otomatis saat halaman dimuat.

### 6.4 Autosave controller

Autosave dipisahkan dari event handler DOM. Controller menerima fungsi pembaca workspace, repository, scheduler/debounce, dan callback status.

Kontrak konseptual:

```js
const autosave = createAutosaveController({
  getWorkspace,
  repository,
  delayMs: 500,
  onStatus,
});

autosave.schedule();
await autosave.flush();
autosave.dispose();
```

`dispose()` harus membatalkan timer/listener milik controller. Event `pagehide` dan `visibilitychange` tetap diintegrasikan pada entrypoint browser, bukan menjadi ketergantungan domain.

Pada implementasi Python saat ini, `pagehide` dan `visibilitychange` digunakan untuk melakukan flush autosave. Jangan menjalankan `editor.destroy()` atau `runtime.dispose()` secara otomatis dari handler `pagehide`: halaman dapat masuk ke Back/Forward Cache (BFCache) dan dipulihkan kembali dengan state JavaScript yang sama. Teardown editor/runtime dilakukan hanya ketika adapter benar-benar di-unmount secara eksplisit. Jika kelak digunakan navigasi client-side atau mount/unmount dinamis, lifecycle tersebut harus menangani cleanup dan pemulihan BFCache secara terpisah.

---

## 7. Kontrak editor dan runtime

### 7.1 Editor adapter

Shared UI menyediakan container dan area panel. Adapter editor menghubungkan library editor aktual ke container tersebut.

Kontrak konseptual:

```js
const editorHandle = editorAdapter.mount({
  container,
  initialValue,
  onChange,
  options,
});

editorHandle.getValue();
editorHandle.setValue(nextValue);
editorHandle.focus();
editorHandle.refresh();
editorHandle.destroy();
```

Ketentuan:

- Core tidak mengimpor CodeMirror.
- Editor adapter boleh menentukan mode, theme, shortcut, linting, dan opsi khusus bahasa.
- Shared editor panel mengurus layout, label, toolbar slot, dan status; bukan mode bahasa.
- Satu adapter dapat memakai satu editor multi-mode atau lebih dari satu instance; itu keputusan adapter.
- `destroy()` adalah operasi teardown untuk unmount eksplisit, bukan tindakan yang otomatis dijalankan pada `pagehide`. Pada halaman statis saat ini, browser mengelola pelepasan konteks ketika navigasi penuh benar-benar meninggalkan halaman.

### 7.2 Runtime adapter

Runtime bukan bagian dari workspace domain. Kontrak runtime harus kecil dan tidak memaksa semua tool mengirim output berbentuk teks.

Kontrak konseptual:

```js
const runtime = {
  async initialize(context) {},
  async execute(request) {},
  async cancel() {},
  async dispose() {},
};
```

`request` berisi snapshot workspace yang sudah divalidasi dan entry point yang dipilih oleh adapter. Hasil runtime boleh berupa struktur khusus adapter, misalnya terminal events, preview result, atau tabular query result.

Keputusan penting:

- Python adapter memiliki input prompt, output terminal, error mapping, import resolution, execution timeout, dan cooperative cancellation.
- Adapter Skulpt memakai `killableWhile`, `killableFor`, dan `breakpoints` untuk membatalkan loop yang suspendable, serta `AbortSignal` untuk membatalkan prompt input. Ini bukan hard-kill untuk operasi yang memblokir thread atau bagian runtime yang tidak yield; batas waktu 10 detik tetap aktif.
- Web adapter mengelola preview/console dan isolasi iframe.
- SQL adapter mengelola query request dan result rows/schema.
- Core tidak memiliki `printToTerminal`, `Sk.configure`, `importMainWithBody`, browser iframe, ataupun SQL database API.
- Jangan meratakan semua hasil runtime menjadi string. Query results adalah data terstruktur.

### 7.3 Isolasi runtime Web

Web Playground harus memperlakukan HTML/JS pengguna sebagai kode tidak tepercaya. Preview tidak boleh dijalankan pada origin/context utama Jurnal IT.

Sebelum Web Playground dibangun, desain teknis terpisah harus menetapkan:

- sandbox iframe dan permission minimum;
- kebijakan akses jaringan dan resource eksternal;
- pembatasan navigasi, popup, form submission, dan download;
- komunikasi parent/iframe melalui message protocol dengan validasi origin/source;
- batas ukuran source dan frekuensi refresh;
- penanganan error console dan runtime.

Default awal yang disarankan untuk dikaji adalah iframe sandbox dengan permission minimum (`allow-scripts` saja bila cukup). Jangan menambahkan `allow-same-origin` atau permission lain tanpa analisis threat model. CSP preview juga perlu dirancang terpisah karena sandbox iframe saja tidak otomatis memblokir semua permintaan jaringan.

### 7.4 SQL tidak boleh disamakan dengan file editor

Source `.sql` dapat disimpan sebagai file workspace. Database state (schema dan data) adalah objek terpisah yang dimiliki runtime/provider.

Kontrak SQL nanti harus memisahkan setidaknya:

- query source;
- database/session state;
- execute request;
- result columns dan rows;
- error/diagnostic;
- import/export database bila fitur tersebut disediakan.

Engine dan persistensi database belum diputuskan dalam fase ini.

---

## 8. Kontrak import/export project

Import/export arsip bukan bagian wajib dari core storage.

Adapter yang mendukung project archive menyediakan serializer sendiri:

```js
const projectSerializer = {
  async exportProject(workspace) {
    // Blob atau Uint8Array
  },
  async importProject(input) {
    // workspace tervalidasi + metadata preview
  },
};
```

Ketentuan:

- Import menghasilkan workspace kandidat; tidak langsung menimpa workspace aktif.
- UI menampilkan preview file/ukuran/metadata sebelum konfirmasi.
- Workspace baru divalidasi dan disimpan sebelum state aktif diganti.
- Serializer harus memvalidasi file count, ukuran, path, encoding, struktur, dan checksum/integritas sesuai formatnya.
- Batas dekompresi harus mencegah decompression bomb.
- ZIP Python sekarang tetap menggunakan format `jurnal-it-python-playground`, versi `1`, dan harus tetap bisa diimpor.
- Jangan membuat satu format ZIP lintas semua Playground hanya demi keseragaman. Format dapat berbeda bila kebutuhan project berbeda.

---

## 9. Kontrak shared UI dan layout

### 9.1 Shell berbasis komposisi

`PlaygroundLayout.astro` menangani kerangka dokumen/SEO/font/global styles/skip link. Skip link memakai namespace global `messages[language].playgrounds`; komponen layout tidak bergantung pada namespace fitur Python.

`PlaygroundShell.astro` sekarang menjadi kerangka workspace responsif dan hanya mengetahui susunan panel. Shell tidak mengimpor konfigurasi Python, CodeMirror, atau Skulpt. Komposisi saat ini menggunakan slot:

```astro
<PlaygroundShell ariaLabel="Workspace label">
  <Fragment slot="mobile-tabs">...</Fragment>
  <Fragment slot="explorer">...</Fragment>
  <WorkspaceResizer slot="explorer-resizer" ... />
  <Fragment slot="primary">...</Fragment>
  <WorkspaceResizer slot="secondary-resizer" ... />
  <Fragment slot="secondary">...</Fragment>
  <Fragment slot="overlay">...</Fragment>
</PlaygroundShell>
```

`primary` wajib tersedia. `explorer` dan `secondary` opsional. Bila panel Explorer atau secondary digunakan, pasangan splitter masing-masing wajib diberikan. Komposisi yang mempunyai panel `secondary` juga harus memberikan slot `mobile-tabs`; adapter yang bertanggung jawab atas perubahan panel aktif dan pembaruan `aria-pressed`. `overlay` opsional. Header halaman dan dialog tetap diletakkan di luar shell.

Shell memilih preset layout dari slot yang tersedia (`explorer-primary-secondary`, `explorer-primary`, `primary-secondary`, atau `primary`). Panel yang ingin diatur oleh shell menandai elemen root dengan `data-workspace-panel="primary"` atau `data-workspace-panel="secondary"`.

### 9.2 Komponen bersama yang layak diekstrak

Sudah diekstrak pada Fase F:

- `PlaygroundShell.astro`: kerangka workspace responsif dan komposisi panel opsional.
- `WorkspaceResizer.astro`: markup splitter yang dapat digunakan antar panel; implementasi drag/keyboard aktual masih berada pada controller adapter yang memakainya.

Kandidat untuk fase berikutnya, bukan komponen shared yang harus dibuat sekarang:

- `PanelFrame.astro`: border/header/body panel generik.
- `FileExplorer.astro`: tampilan daftar file dan tombol aksi melalui props/slot.
- `EditorPanel.astro`: panel editor dan toolbar slot, bukan implementasi mode editor.
- `StatusBar.astro`: status umum seperti saving/saved/error.
- Dialog primitives untuk konfirmasi dan input nama.

Explorer, editor, terminal, dan dialog Python saat ini tetap berada di komposisi Python. Jangan memindahkannya menjadi shared hanya karena tampilannya serupa; tunggu sampai ada implementasi kedua dengan kontrak dan perilaku yang betul-betul sama.

Komponen yang **tidak otomatis menjadi shared**:

- `Terminal.astro` (saat ini merupakan panel terminal Python).
- `WebPreview.astro`.
- `WebConsole.astro`.
- `SqlResults.astro`.
- `DatabaseExplorer.astro`.
- Guide/tutorial yang menjelaskan runtime tertentu.

Komponen spesifik baru diekstrak bila ada dua pemakai dengan perilaku dan kontrak yang sama.

### 9.3 Panel opsional dan layout preset

Jangan menetapkan panel sebagai daftar wajib. Halaman adapter dapat memilih preset, misalnya:

| Preset | Panel |
|---|---|
| `code-terminal` | Explorer + Editor + Terminal |
| `code-preview` | Explorer + Editor + Preview |
| `sql-results` | Editor + Results + optional Database Explorer |

Preset hanya membantu komposisi layout. Implementasi tiap panel tetap berada pada adapter atau shared component yang sesuai.

### 9.4 Mobile dan aksesibilitas

Tanggung jawab yang sudah dipisahkan pada Fase F:

- Shell menempatkan tabs dan panel pada grid mobile; adapter mengubah panel aktif dan atribut `aria-pressed`.
- Shell menyediakan posisi drawer/backdrop Explorer; adapter mengatur buka/tutup, atribut dialog, dan focus management.
- `WorkspaceResizer.astro` menyediakan markup separator yang dapat difokuskan; adapter tetap menangani pointer drag dan keyboard resizing.
- Adapter menentukan label terjemahan, urutan panel mobile, batas ukuran, dan perilaku fokus.

Dengan demikian, shell belum mengklaim menyediakan state machine aksesibilitas lengkap. Perilaku tersebut harus menjadi bagian kontrak adapter atau komponen interaksi tersendiri pada fase berikutnya.

---

## 10. Registry dan internasionalisasi

### 10.1 Registry hanya metadata katalog

`src/config/playgrounds.mjs` tetap menjadi sumber metadata katalog yang tidak bergantung pada bahasa. Bentuk aktualnya:

```js
{
  id: "python",
  status: "available",
  technologies: ["Python", "CodeMirror", "Skulpt"],
}
```

Copy kartu berada pada dictionary fitur ID/EN di properti `catalog`; route lokal berada pada `localizedRoutes.playgrounds` di `src/i18n/routes.ts`. Lihat `PLAYGROUND-CATALOG.md` untuk pemetaan ketiga sumber tersebut.

Aturan:

- `id` stabil, unik, dan menggunakan lowercase kebab-case.
- `status` hanya menampilkan tool yang benar-benar tersedia kepada publik.
- `technologies` hanya mencantumkan teknologi yang digunakan implementasi.
- Nama, deskripsi, kategori, bahasa antarmuka, dan CTA berada pada properti `catalog` di dictionary fitur ID/EN.
- URL ID/EN berada pada `localizedRoutes.playgrounds` di `src/i18n/routes.ts`; setiap route lokal harus aman dan memiliki file route Astro yang sesuai.
- Registry tidak memuat import runtime, factory, komponen Astro, atau teks terjemahan.

### 10.2 Pemisahan terjemahan

Cakupan terjemahan yang sudah diterapkan dibagi menjadi:

1. **Teks situs/global:** navigasi dan metadata direktori, termasuk `playgroundSkipLink` yang dipakai `PlaygroundLayout.astro`.
2. **Adapter UI:** starter code, panduan Python, runtime error Python, input prompt Python, dan istilah spesifik adapter lainnya. String khusus Python kini berada di `messages[language].features.pythonPlayground`.

`PlaygroundLayout.astro` dan komponen direktori tidak membaca namespace `pythonPlayground`. Komponen yang memang khusus Python tetap boleh menggunakannya; jangan memindahkan istilah runtime Python ke teks global. Kontrak field dan route katalog dijelaskan di `PLAYGROUND-CATALOG.md`.

### 10.3 Route tetap eksplisit

Route ID/EN tetap file Astro tipis yang mengimpor page adapter. Registry tidak digunakan untuk membuat route runtime dinamis. Ini memudahkan pemeriksaan build, SEO, canonical/hreflang, dan kontrol halaman.

---

## 11. Struktur direktori target

Struktur berikut adalah target bertahap, bukan daftar file yang harus dibuat sekaligus.

```text
src/
├── config/
│   ├── site.ts
│   └── playgrounds.mjs                 # metadata direktori saja
│
├── components/
│   └── playground/
│       ├── shared/
│       │   ├── PlaygroundShell.astro
│       │   ├── PanelFrame.astro
│       │   ├── FileExplorer.astro
│       │   ├── EditorPanel.astro
│       │   ├── WorkspaceResizer.astro
│       │   ├── StatusBar.astro
│       │   └── dialogs/
│       │
│       └── adapters/
│           └── python/
│               ├── PythonPlaygroundPage.astro
│               ├── PythonWorkspace.astro
│               ├── PythonTerminal.astro
│               └── PythonGuide.astro
│
├── scripts/
│   └── playground/
│       ├── core/
│       │   ├── workspace-model.mjs
│       │   ├── workspace-files.mjs
│       │   ├── autosave-controller.mjs
│       │   └── project-contract.mjs
│       │
│       └── adapters/
│           └── python/
│               ├── index.mjs
│               ├── python-file-policy.mjs
│               ├── python-editor.mjs
│               ├── python-runtime.mjs
│               ├── python-workspace-codec.mjs
│               └── python-project-archive.mjs
│
└── pages/
    ├── python-playground.astro
    ├── en/python-playground.astro
    ├── playgrounds/index.astro
    └── en/playgrounds/index.astro
```

Catatan:

- Nama dan lokasi final file dapat disederhanakan selama batas tanggung jawab tetap sama.
- `python-playground-storage.mjs` dan `python-playground-archive.mjs` tidak harus langsung diganti nama sebelum implementasi kompatibilitas selesai.
- Web dan SQL adapter ditambahkan nanti, bukan dalam refaktor Python ini.
- Jangan membuat barrel `index.mjs` yang mengimpor semua adapter sekaligus bila itu menyebabkan runtime lain ikut masuk ke bundle Python.

---

## 12. Kontrak inisialisasi adapter

Setiap page adapter bertanggung jawab menginisialisasi kebutuhan spesifik halaman. Tidak perlu membuat plugin loader dinamis.

Kontrak konseptual minimal:

```js
const playgroundAdapter = {
  id: "python",
  filePolicy,
  editorAdapter,
  runtimeAdapter,
  workspaceRepository,
  projectSerializer,
  panels: {
    explorer: true,
    primary: "editor",
    secondary: "terminal",
  },
};
```

Ini adalah bentuk konseptual untuk memperjelas dependency. Bentuk implementasi final boleh berupa factory atau fungsi inisialisasi biasa. Jangan memaksa semua adapter menyediakan `projectSerializer` atau semua panel.

Inisialisasi harus:

- eksplisit per route;
- idempotent atau hanya dipanggil sekali;
- memvalidasi elemen/host yang dibutuhkan adapter;
- menyediakan cleanup untuk observer, listener, timer, editor instance, dan runtime ketika adapter di-unmount secara eksplisit; jangan memanggil teardown tersebut secara membabi buta pada `pagehide` karena pertimbangan BFCache;
- gagal dengan pesan status yang dapat dipahami bila library runtime/editor gagal dimuat.

---

## 13. Strategi migrasi bertahap

Refaktor menggunakan pendekatan *strangler*: implementasi lama tetap berjalan sementara fungsi dipindahkan sedikit demi sedikit ke kontrak baru.

### Tahap A — Baseline dan characterization tests

- Catat seluruh perilaku Python pada bagian 2.3.
- Tambahkan test untuk operasi yang belum teruji sebelum memindahkan kodenya.
- Simpan fixture representatif untuk format autosave dan ZIP lama.

**Status: terintegrasi.** Characterization test dan fixture kompatibilitas menjadi bagian rangkaian pengujian. Laporan pengujian terbaru dari pengembang per 2 Desember 2026: 123 unit test lulus. Angka tersebut adalah hasil suite keseluruhan, bukan jumlah test khusus fase A.

### Tahap B — Workspace model dan file operations

- Implementasikan model workspace generik sebagai fungsi murni.
- Implementasikan file policy Python.
- Pindahkan operasi file satu per satu.
- `python-playground.js` sementara tetap menjadi entrypoint dan consumer core baru.
- Test perilaku lama vs hasil operasi baru.

**Status: selesai.** Workspace model, operasi file generik, dan Python file policy sudah diintegrasikan ke controller Python. Operasi create, rename, dan delete menggunakan operasi workspace yang terpisah; test core menjadi bagian suite keseluruhan.

### Tahap C — Storage compatibility

- [x] Buat codec Python untuk format lama.
- [x] Ubah storage flow agar menggunakan repository contract.
- [x] Pertahankan key dan bentuk data lama.
- [x] Tambahkan round-trip tests terhadap data fixture.
- [x] Uji quota/access failure dan malformed data.
- [x] Gunakan repository generik untuk menyimpan hasil import ZIP sebelum workspace aktif diganti.

**Status: selesai.** Codec Python dan localStorage repository generik digunakan oleh autosave serta import ZIP. Key dan bentuk payload legacy tetap dipertahankan; data invalid atau versi yang tidak dikenal tidak ditimpa otomatis. Import ZIP hanya mengganti workspace aktif setelah repository mengembalikan status `saved`.

### Tahap D — Autosave controller

- [x] Pindahkan debounce/flush/status lifecycle dari controller DOM.
- [x] Scheduler dapat diinjeksi agar test tidak bergantung pada timer real.
- [x] Event browser tetap berada di entrypoint.
- [x] Verifikasi `pagehide`, `visibilitychange`, dan perubahan file aktif.

**Status: selesai.** Autosave controller sudah terintegrasi dan flush tetap dipanggil dari event browser. `pagehide` digunakan untuk menyimpan perubahan terakhir, bukan untuk menghancurkan editor/runtime.

### Tahap E — Python editor dan runtime adapter

- [x] Pindahkan konfigurasi CodeMirror ke adapter Python.
- [x] Pindahkan Skulpt configure/read/input/execute/error mapping ke runtime Python.
- [x] Pastikan import antarmodul, prompt input, output limit, dan timeout tidak berubah.
- [x] Core tidak boleh mengenali objek `window.Sk` atau `window.CodeMirror`.

**Status: selesai.** Adapter CodeMirror dan Skulpt sudah dipisahkan dari controller halaman. Pemeriksaan kompatibilitas runtime Skulpt juga dipusatkan pada adapter. P1 kemudian menambahkan pemetaan jenis error, lokasi sumber saat tersedia, dan pesan diagnostik terlokalisasi untuk ID/EN; uji browser yang dilaporkan pengembang mengonfirmasi pesan pada kedua bahasa dan eksekusi dapat dijalankan kembali setelah error. Pembatalan eksekusi masih belum didukung oleh runtime yang digunakan dan harus tetap dinyatakan secara eksplisit.

### Tahap F — Shared UI composition

- [x] Buat shell berbasis komposisi dan panel opsional.
- [x] Ekstrak markup splitter ke `WorkspaceResizer.astro`.
- [x] Refaktor komposisi Python agar menggunakan named slots.
- [x] Pertahankan ID DOM lama dan tambahkan kontrak `data-workspace-panel`.
- [x] Catat hasil final `npm run build` setelah seluruh patch terintegrasi; pengembang melaporkan berhasil pada 2 Desember 2026 (script build mencakup `astro check`).
- [x] QA manual/browser desktop dan mobile dinyatakan aman oleh pengembang pada 2 Desember 2026.
Catatan ruang lingkup: panel frame/Explorer generik belum diekstrak karena belum ada kebutuhan bersama dari minimal dua Playground yang terbukti. Ekstraksi tetap menjadi kandidat, bukan syarat penyelesaian Fase F.

### Tahap G — Registry, i18n, dokumentasi, cleanup

- [x] Hilangkan kondisi khusus Python dari direktori.
- [x] Pindahkan terjemahan common dari namespace Python.
- [x] Verifikasi route ID/EN, SEO, dan metadata pada level konfigurasi/katalog.
- [x] Audit pemakaian komponen Playground dan hapus `Toolbar.astro` yang terbukti tidak memiliki pemakai.
- [x] Selaraskan dokumentasi arsitektur, autosave, adapter Python, dan storage dengan implementasi aktual.
- [x] Tambahkan panduan langkah demi langkah untuk menambah Playground.
- [x] Jalankan `npm test` dan `npm run build` setelah perubahan Fase G ini.

**Status: selesai.** Registrasi route menjadi sumber untuk menu aktif dan sitemap. Audit komponen menghapus `Toolbar.astro` yang tidak memiliki pemakai; tombol Run dan status telah dimiliki `CodeEditor.astro`. Panduan `PLAYGROUND-ADDING.md` ditambahkan dan dokumentasi diselaraskan dengan implementasi. `npm test` melaporkan 123 test lulus dan `npm run build` berhasil; GitHub Actions Run #73 juga menyelesaikan test/build serta deployment dengan sukses.

---

## 14. Strategi pengujian dan acceptance criteria

### 14.1 Test core

- membuat workspace dari policy;
- add/update/rename/delete file;
- set active file;
- menolak duplicate path dan path traversal;
- menolak ekstensi/filename sesuai policy;
- mengamankan entry file sesuai policy;
- menghormati per-file, total-size, dan file-count limits;
- memastikan input object tidak dimutasi.

### 14.2 Test storage dan kompatibilitas

- membaca format Python lama;
- menulis format Python lama;
- round-trip seluruh file dan active file;
- malformed JSON tidak dihapus;
- format versi lebih baru tidak ditimpa otomatis;
- storage unavailable/quota error ditangani;
- namespace Python tidak bentrok dengan tool lain.

### 14.3 Test adapter Python

- CodeMirror gagal dimuat;
- Skulpt gagal dimuat;
- eksekusi sederhana;
- import modul workspace;
- `input()` menerima input dan mengembalikan output;
- runtime error ditampilkan;
- batas waktu dan batas output dipertahankan;
- eksekusi berulang tidak menggandakan listener atau state.

### 14.4 Test UI dan route

- desktop, tablet, dan mobile;
- Explorer drawer, splitter pointer dan keyboard;
- editor/terminal mobile switch;
- modal create/rename/delete/import/guide;
- focus management dan accessible names;
- ID/EN labels dan language switch;
- route langsung `/python-playground/` dan `/en/python-playground/`;
- layout tidak menghasilkan horizontal overflow.

### 14.5 Gate per fase

Setiap fase harus memenuhi:

1. Test terkait lulus.
2. `npm run build` lulus untuk perubahan yang terintegrasi.
3. Tidak ada diagnostic baru dari `astro check`.
4. Python Playground diuji manual pada area yang terdampak.
5. Diff ditinjau agar tidak mengikutsertakan perubahan yang tidak relevan.

**Catatan verifikasi per 2 Desember 2026:** pengembang melaporkan `npm test` dengan 123 test lulus dan `npm run build` berhasil. Build mencakup validasi konten/link, `astro check` (143 file, 0 error/warning/hint), `astro build` (66 halaman), serta validator SEO, metadata, route, structured data, aset gambar, dan on-page. GitHub Actions Run #73 menyelesaikan job test/build dan deploy dengan sukses. QA browser desktop/mobile serta smoke test import ZIP—membatalkan import tanpa mengubah workspace, mengonfirmasi import, menjalankan program, dan memulihkan workspace setelah reload—dinyatakan berhasil oleh pengembang. Catatan ini didasarkan pada output dan konfirmasi pengembang serta status GitHub Actions, bukan pengujian yang dijalankan oleh pembaca dokumen ini.

### 14.6 Definition of Done refaktor

- Perilaku Python tidak mengalami regresi.
- Core tidak bergantung pada runtime/editor Python.
- File policy dan runtime Python berada di adapter Python.
- Storage key dan format autosave lama masih kompatibel.
- ZIP Python versi 1 masih dapat diimpor.
- Shared UI tidak mewajibkan terminal/preview/results.
- Directory registry dan common UI tidak memiliki kondisi khusus ID Python.
- Route dan metadata ID/EN tetap valid.
- Dokumentasi menambahkan Playground baru tersedia.
- Seluruh unit test, `astro check`, build, dan QA manual lulus.

**Status: terpenuhi per 2 Desember 2026.** Seluruh acceptance criteria refaktor Python yang masuk cakupan Fase A–G telah diverifikasi melalui test, build, CI, serta QA browser yang dilaporkan pengembang. Pembatalan eksekusi Skulpt tetap merupakan keterbatasan runtime yang terdokumentasi, bukan kriteria yang diklaim sudah didukung.

---

## 15. Keputusan yang sengaja ditunda

| Topik | Keputusan sekarang | Kapan diputuskan |
|---|---|---|
| Code editor library | Pertahankan CodeMirror saat ini untuk Python | Saat kebutuhan editor Web/SQL konkret sudah dianalisis |
| SQL engine | Belum dipilih | Sebelum implementasi SQL Playground |
| SQL database persistence | Dipisahkan dari query source; detail belum dipilih | Desain SQL adapter |
| Web preview security | Sandbox dengan permission minimum sebagai baseline kajian | Sebelum implementasi Web Playground |
| Binary project assets | Core v1 menyimpan teks saja | Jika Web Playground butuh upload gambar/font lokal |
| Universal ZIP | Tidak dibuat sekarang | Bila dua adapter nyata membutuhkan format bersama |
| Cloud sync | Di luar cakupan | Bila kebutuhan sinkronisasi lintas perangkat terbukti |
| Dynamic plugin loader | Tidak dibutuhkan | Tidak direncanakan selama route statis Astro cukup |

---

## 16. Urutan pekerjaan berikutnya

Refaktor Python Playground tidak memiliki pekerjaan penyelesaian wajib yang masih terbuka dalam cakupan dokumen ini. Tidak perlu menambah abstraksi atau memecah controller Python lagi hanya untuk mengejar modularitas. Kandidat panel frame/Explorer generik tetap ditunda sampai ada kebutuhan konkret dari minimal dua Playground.

Pekerjaan berikutnya, bila pengembangan Playground baru diputuskan, adalah desain teknis terpisah untuk Web atau SQL Playground. Desain Web harus menuntaskan threat model dan isolasi iframe sebelum runtime pengguna dibuat; desain SQL harus menetapkan engine, model database/session, serta pemisahan query source dari database state. Keduanya berada di luar cakupan refaktor Python ini.

Web Playground dan SQL Playground tetap berada di luar cakupan ini. Masing-masing memerlukan desain adapter, runtime, dan QA tersendiri sebelum implementasi.

---

## 17. Referensi source saat audit

- [Katalog Playground](https://github.com/herdianurdin/herdianurdin.github.io/blob/main/src/config/playgrounds.mjs)
- [Python Playground Page](https://github.com/herdianurdin/herdianurdin.github.io/blob/main/src/components/playground/PythonPlaygroundPage.astro)
- [Workspace UI](https://github.com/herdianurdin/herdianurdin.github.io/blob/main/src/components/playground/PlaygroundWorkspace.astro)
- [Python Controller](https://github.com/herdianurdin/herdianurdin.github.io/blob/main/src/scripts/python-playground.js)
- [Python Storage](https://github.com/herdianurdin/herdianurdin.github.io/blob/main/src/scripts/python-playground-storage.mjs)
- [Python Archive](https://github.com/herdianurdin/herdianurdin.github.io/blob/main/src/scripts/python-playground-archive.mjs)
- [Playground Layout](https://github.com/herdianurdin/herdianurdin.github.io/blob/main/src/layouts/PlaygroundLayout.astro)
- [Playground Directory](https://github.com/herdianurdin/herdianurdin.github.io/blob/main/src/components/playgrounds/PlaygroundsDirectory.astro)
- [Architecture documentation](https://github.com/herdianurdin/herdianurdin.github.io/blob/main/docs/project/ARCHITECTURE.md)
