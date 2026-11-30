# Komposisi UI Playground

Dokumen ini menjelaskan batas penggunaan shell dan splitter yang mulai diterapkan pada Fase F.

## Komponen bersama

### `PlaygroundShell.astro`

Shell hanya mengurus kerangka workspace: grid desktop, susunan panel responsif, slot tabs mobile, styling splitter, drawer Explorer, dan overlay. Shell tidak mengimpor `siteTranslation`, namespace Python, CodeMirror, atau Skulpt.

Slot yang dikenali:

| Slot | Wajib | Fungsi |
|---|---:|---|
| `primary` | Ya | Panel kerja utama, biasanya editor |
| `explorer` | Tidak | Panel file/project navigator |
| `explorer-resizer` | Bersyarat | Splitter setelah Explorer; wajib bila slot `explorer` dipakai |
| `secondary` | Tidak | Panel pendamping, misalnya terminal, preview, atau hasil query |
| `secondary-resizer` | Bersyarat | Splitter sebelum panel `secondary`; wajib bila slot `secondary` dipakai |
| `mobile-tabs` | Bersyarat | Navigasi panel mobile; wajib bila panel `secondary` dipakai |
| `overlay` | Tidak | Elemen overlay seperti backdrop drawer |

Shell menentukan layout dari panel yang diberikan. Layout yang tersedia: `explorer-primary-secondary`, `explorer-primary`, `primary-secondary`, dan `primary`.

Shell melakukan validasi komposisi saat render. Komposisi yang kehilangan panel utama, splitter pasangan, atau tabs mobile untuk panel secondary akan menghasilkan error daripada merender grid yang salah secara diam-diam.

### `WorkspaceResizer.astro`

Komponen ini hanya merender separator yang dapat diakses: `role="separator"`, orientasi, label, nilai minimum/maksimum/saat ini, keyboard focus, dan title. Komponen tidak menangani pointer drag, keyboard resizing, batas ukuran, atau penyimpanan ukuran. Perilaku itu tetap menjadi tanggung jawab controller adapter sampai dipisahkan pada tahap berikutnya.

### Kontrak panel

Panel yang perlu diatur oleh responsive CSS shell harus memberi atribut pada elemen root:

```astro
<div data-workspace-panel="primary">...</div>
<div data-workspace-panel="secondary">...</div>
```

Nilai `primary` dan `secondary` adalah posisi dalam komposisi, bukan tipe runtime. Shell tidak mengasumsikan panel secondary selalu terminal.

## Integrasi Python saat ini

`PlaygroundWorkspace.astro` bertindak sebagai komposer Python:

- slot `explorer` memuat file explorer dan input impor ZIP Python;
- slot `primary` memuat `CodeEditor.astro`;
- slot `secondary` memuat `Terminal.astro`;
- dua splitter memakai ID lama agar tetap ditemukan oleh `python-playground.js`;
- tabs mobile tetap memakai ID lama agar logika pemilihan editor/terminal tidak berubah;
- backdrop Explorer tetap menjadi slot `overlay`.

ID yang dipertahankan untuk kompatibilitas meliputi `playground-workspace`, `mobile-workspace-tabs`, `mobile-editor-tab`, `mobile-terminal-tab`, `file-explorer`, `project-import-input`, `resize-explorer`, `code-editor-panel`, `code-editor`, `resize-editor-terminal`, `terminal-panel`, `output-terminal`, dan `file-explorer-backdrop`.

Atribut `data-workspace-panel` ditambahkan pada root CodeEditor dan Terminal. Selector ID yang dipakai skrip lama tidak diganti.

## Hal yang sengaja belum digeneralisasi

- Isi dan kebijakan file explorer tetap Python-specific, termasuk import/export ZIP.
- Toolbar Run dan status penyimpanan masih bagian dari CodeEditor Python.
- Terminal tetap adapter tampilan khusus output/input Python.
- Perubahan tab mobile, pembukaan drawer, drag splitter, dan keyboard resizing masih dikendalikan `python-playground.js`.
- Header halaman, panduan, modal tambah/rename/hapus, dan i18n halaman belum dipindah ke shell.

Pemisahan ini disengaja. Shell adalah infrastruktur layout, bukan aplikasi universal yang mengambil alih perilaku setiap Playground.

## Verifikasi

Tes kontrak sumber:

```bash
node --test tests/playground-ui-composition.test.mjs
```

Suite penuh:

```bash
npm test
```

`astro check` dan `astro build` tetap diperlukan untuk validasi komponen dan hasil render. Tes sumber tidak menggantikan QA browser: periksa desktop, tablet/mobile, resize Explorer/editor, tabs mobile, drawer Explorer, import/export ZIP, dan eksekusi Python.
