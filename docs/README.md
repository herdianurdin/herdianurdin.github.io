# Dokumentasi Teknis Jurnal IT

Dokumentasi ini menjelaskan struktur proyek dan alur kerja pengembangan. Source code, konfigurasi Astro, schema konten, dan perintah pada `package.json` merupakan sumber kebenaran implementasi. Perbarui dokumen terkait saat struktur, script, atau alur build berubah.

## Mulai dari sini

- Baru ingin memahami proyek? Baca [Arsitektur Proyek](ARCHITECTURE.md).
- Ingin menulis artikel? Ikuti [Panduan Artikel](ARTICLES.md), lalu salin [template](examples/article-template.id.md).
- Ingin mengubah warna, font, shadow, atau komponen? Baca [Design System](DESIGN_SYSTEM.md).
- Ingin menguji atau menjalankan proyek? Baca [Development](DEVELOPMENT.md).
- Ingin menambah tool Playground? Mulai dari [Panduan Menambah Playground](PLAYGROUND-ADDING.md), lalu baca [Arsitektur Playground](PLAYGROUND-ARCHITECTURE.md), [Katalog dan Route Playground](PLAYGROUND-CATALOG.md), [Penyimpanan Workspace Playground](PLAYGROUND-STORAGE.md), [Autosave Playground](PLAYGROUND-AUTOSAVE.md), [Adapter Python](PLAYGROUND-PYTHON-ADAPTERS.md), dan [Komposisi UI Playground](PLAYGROUND-UI-COMPOSITION.md).
- Ingin memahami metadata pencarian dan social share? Baca [SEO](SEO.md).
- Ingin memahami bahasa, terjemahan UI, dan integrasi layanan? Baca [Audit i18n](I18N-AUDIT.md) dan [Arsitektur i18n](I18N-ARCHITECTURE.md).
- Ingin memahami proses publish? Baca [Deployment](DEPLOYMENT.md).
- Ingin mengadaptasi proyek untuk situs baru? Ikuti [Setup Template](TEMPLATE-SETUP.md).
- Ingin memahami hak penggunaan dan izin? Baca [Lisensi](LICENSING.md) dan `LICENSE.md` di root repository.

## Dokumen

| File | Pembaca | Isi |
|---|---|---|
| `ARCHITECTURE.md` | Developer | Struktur repo dan alur rendering |
| `I18N-AUDIT.md` | Developer | Inventaris konfigurasi, dictionary, integrasi, dan string UI multibahasa |
| `I18N-ARCHITECTURE.md` | Developer | Batas tanggung jawab konfigurasi situs, integrasi, locale, dictionary, dan route bahasa |
| `PLAYGROUND-ADDING.md` | Developer | Langkah implementasi, registrasi, route, i18n, pengujian, dan QA untuk Playground baru |
| `PLAYGROUND-ARCHITECTURE.md` | Developer | Kontrak core, adapter, storage, runtime, UI, dan tahapan refaktor Playground |
| `PLAYGROUND-CATALOG.md` | Developer | Field katalog bilingual, route per bahasa, page adapter, dan pemisahan terjemahan global/adapter |
| `PLAYGROUND-STORAGE.md` | Developer | Codec Python v1, repository localStorage, status, dan perlindungan data tersimpan |
| `PLAYGROUND-AUTOSAVE.md` | Developer | Kontrak autosave generik, debounce, flush, status, scheduler, dan lifecycle |
| `PLAYGROUND-PYTHON-ADAPTERS.md` | Developer | Kontrak adapter editor CodeMirror dan runtime Skulpt khusus Python |
| `PLAYGROUND-UI-COMPOSITION.md` | Developer | Kontrak shell, slot panel opsional, splitter, dan integrasi UI Python |
| `DESIGN_SYSTEM.md` | Developer/designer | Fondasi visual, token, komponen |
| `ARTICLES.md` | Penulis/editor | Proses penulisan manual dan publikasi |
| `SEO.md` | Penulis/developer | Metadata, canonical, hreflang, JSON-LD |
| `DEVELOPMENT.md` | Developer | Instalasi, unit test, validasi, build, debugging |
| `DEPLOYMENT.md` | Maintainer | GitHub Actions dan GitHub Pages |
| `TEMPLATE-SETUP.md` | Maintainer/developer | Checklist setup untuk mengadaptasi proyek menjadi situs baru |
| `LICENSING.md` | Pemilik/developer | Penjelasan proprietary notice dan batasan repository publik |
| `examples/` | Penulis | Template dan contoh artikel |

## Sumber kebenaran

Jika dokumentasi berbeda dari implementasi, periksa sumber berikut:

- Schema konten: `src/content.config.ts`
- Konfigurasi Astro: `astro.config.mjs`
- Token dan styling global: `src/styles/global.css`
- Identitas situs: `src/config/site.ts`
- Locale dan kamus UI: `src/i18n/`
- Konfigurasi integrasi layanan dan endpoint: `src/config/integrations/`
- Layout artikel: `src/layouts/BlogLayout.astro`
- Metadata SEO: `src/components/SeoHead.astro`
- Route artikel: `src/pages/blog/[...slug].astro` dan `src/pages/en/blog/[...slug].astro`
- Unit test: `tests/*.test.mjs`
- Validator hasil build dan helper Markdown: `scripts/*.mjs`
- TypeScript: `tsconfig.json`
- Lisensi: `LICENSE.md` dan `docs/LICENSING.md`
- CI/CD: `.github/workflows/deploy.yml`

## Batasan dokumentasi

Dokumentasi ini tidak mengklaim semua dependensi eksternal, CDN, atau layanan pihak ketiga selalu tersedia. Perilaku tersebut bergantung pada layanan upstream dan konfigurasi masing-masing.
