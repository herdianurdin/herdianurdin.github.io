# Dokumentasi Teknis Jurnal IT

Dokumentasi dibagi berdasarkan domain agar panduan umum tidak bercampur dengan rincian implementasi fitur. Source code, schema, konfigurasi, dan perintah dalam `package.json` tetap menjadi sumber kebenaran implementasi.

## Mulai dari sini

| Kebutuhan | Mulai dari |
|---|---|
| Memahami struktur dan aturan teknis situs | [Dokumentasi proyek](project/README.md) |
| Menulis dan meninjau artikel | [Dokumentasi blog](blog/README.md) |
| Mengembangkan workspace Python Playground | [Dokumentasi Python Playground](python-playground/README.md) |
| Mengembangkan soal dan runner Python Challenge | [Dokumentasi Python Challenge](python-challenge/README.md) |
| Memahami metadata dan distribusi pencarian | [Dokumentasi SEO](seo/README.md) |
| Menemukan pekerjaan yang belum selesai | [Backlog proyek](../backlog/README.md) |

## Struktur domain

| Folder | Cakupan |
|---|---|
| `project/` | Arsitektur umum, development, deployment, design system, i18n, lisensi, dan template setup |
| `blog/` | Panduan artikel dan standar editorial |
| `python-playground/` | Core workspace, adapter, storage, autosave, katalog, dan UI composition |
| `python-challenge/` | Katalog soal, runner, progres, penyimpanan, authoring, QA, dan changelog |
| `seo/` | Standar SEO lintas halaman dan distribusi konten |
| `examples/` | Template frontmatter dan contoh artikel ID/EN |

## Sumber kebenaran implementasi

- Schema koleksi: `src/content.config.ts` dan schema khusus pada `src/config/`.
- Route dan locale: `src/pages/` dan `src/i18n/`.
- Konfigurasi build: `astro.config.mjs` dan `package.json`.
- Komponen dan browser controller: `src/components/` dan `src/scripts/`.
- Unit test: `tests/`.
- Validator source/build: `scripts/`.
- Deployment: `.github/workflows/`.

## Aturan pemeliharaan

1. Perbarui dokumen domain saat kontrak atau perilaku fiturnya berubah.
2. Pekerjaan yang belum dilakukan, temuan audit, dan acceptance criteria disimpan di `backlog/`, bukan di panduan teknis.
3. Perubahan yang sudah diterapkan dicatat di changelog domain terkait.
4. Dokumen historis tetap dipertahankan sebagai arsip, tetapi harus diberi label jika status atau hasil QA-nya tidak lagi mewakili kondisi terkini.
5. Perbarui tautan pada indeks ini saat dokumen ditambah, dipindah, atau dihapus.
