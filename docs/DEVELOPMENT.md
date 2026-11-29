# Development, Scripts, dan Troubleshooting

## 1. Environment

- Node.js 24.x (CI menggunakan Node 24)
- npm yang disertakan dengan Node
- Git
- Editor teks/IDE, misalnya VS Code

Gunakan dependency persis dari lockfile:

```bash
npm ci
```

Jangan menghapus `package-lock.json`. `npm ci` membutuhkan lockfile yang selaras dengan `package.json`.

## 2. Konfigurasi TypeScript

File `tsconfig.json` di root repository saat ini berisi:

```json
{
  "extends": "astro/tsconfigs/strict",
  "compilerOptions": {
    "jsx": "preserve",
    "jsxImportSource": "astro"
  }
}
```

Arti konfigurasi:

- `extends: "astro/tsconfigs/strict"` mewarisi konfigurasi TypeScript strict yang disediakan Astro. Tujuannya menangkap kesalahan tipe lebih awal, termasuk pada file `.astro` yang diperiksa melalui `astro check`.
- `jsx: "preserve"` mempertahankan JSX agar pemrosesan JSX ditangani oleh toolchain Astro/Vite.
- `jsxImportSource: "astro"` menetapkan sumber tipe/runtime JSX yang sesuai dengan integrasi Astro.

Pedoman perubahan:

1. Pertahankan preset strict sebagai basis.
2. Definisikan tipe `Props` pada komponen Astro yang memiliki input.
3. Gunakan tipe collection Astro dan schema Zod yang sudah ada; hindari `any` hanya untuk membungkam diagnostic.
4. Bila perlu menambah `compilerOptions`, pastikan opsi tersebut kompatibel dengan versi Astro/TypeScript pada lockfile dan jalankan `npx astro check` serta `npm run build`.
5. Jangan menyalin konfigurasi `tsconfig.json` generik dari proyek React/Vite lain tanpa mengecek kebutuhan Astro.

## 3. Perintah utama

```bash
npm run dev       # Astro dev server; host 0.0.0.0
npm run test      # Unit test Node.js di folder tests/
npm run validate  # Test + validasi konten + validasi link artikel
npm run build     # validate + astro check + astro build + verify
npm run preview   # Preview dist hasil build
```

Alur yang disarankan saat mengubah proyek:

1. Jalankan `npm run test` ketika mengubah helper atau fungsi yang memiliki unit test.
2. Jalankan `npm run validate` setelah mengubah artikel, metadata konten, atau relasi terjemahan.
3. Jalankan `npm run build` sebelum meninjau hasil akhir. Perintah ini menjalankan seluruh pemeriksaan otomatis utama.
4. Jalankan `npm run preview`, lalu lakukan QA visual dan interaksi.

## 4. Pembagian pemeriksaan

Pemeriksaan dibagi berdasarkan objek yang diuji, bukan berdasarkan setiap komponen UI.

### A. Unit test dan validasi source

| Perintah | File | Tujuan |
|---|---|---|
| `npm run test` | `tests/*.test.mjs` | Menjalankan unit test dengan Node.js test runner |
|  | `tests/markdown-wrappers.test.mjs` | Memastikan wrapper tabel Markdown tetap aksesibel dan tidak menggandakan wrapper |
|  | `tests/related-articles.test.mjs` | Memastikan pemilihan artikel terkait stabil dan maksimal tiga artikel |
|  | `tests/playground-catalog.test.mjs` | Memastikan ID, route, metadata dua bahasa, dan direktori Playground konsisten |
| `npm run validate:content` | `scripts/check-content-relations.mjs` | File collection, content ID, relasi terjemahan dua arah, dan status draft |
| `npm run validate:article-links` | `scripts/check-internal-links.mjs` | Link artikel internal pada artikel terbit harus menuju content ID yang terbit |
| `npm run validate` | Gabungan perintah di atas | Menjalankan unit test dan dua validasi source sebelum build |

`npm run validate` tidak menguji seluruh detail desain visual atau semua interaksi browser. Pemeriksaan visual, keyboard, responsivitas, serta alur interaksi tetap perlu dilakukan melalui preview.

### B. Pemeriksaan hasil build

`npm run verify` dijalankan setelah `astro build` dan menjalankan pemeriksaan berikut:

| Perintah | File | Tujuan |
|---|---|---|
| `npm run check:seo` | `scripts/check-seo.mjs` | robots.txt, sitemap, canonical, noindex, trailing slash, dan hreflang dua arah |
| `npm run check:metadata` | Dua pemeriksaan metadata | Menggabungkan pemeriksaan title/description unik dengan Open Graph dan Twitter Card |
| `npm run check:routes` | `scripts/check-route-links.mjs` | Link lokal di HTML hasil build menuju file/route yang tersedia dan canonical |
| `npm run check:structured-data` | `scripts/check-structured-data.mjs` | JSON-LD Person, ProfilePage, BlogPosting, dan BreadcrumbList |
| `npm run check:images` | `scripts/check-image-assets.mjs` | File gambar output, dimensi, format, srcset, alt, dan social preview |
| `npm run check:onpage` | `scripts/check-onpage.mjs` | Satu H1 per halaman, heading kosong, accessible link name, dan teks anchor generik |

Perintah pemeriksaan yang lebih spesifik tetap dapat dipanggil sendiri, misalnya `npm run check:images` atau `npm run check:structured-data`.

### C. Pemeriksaan opsional

| Perintah | Tujuan |
|---|---|
| `npm run check:production-seo` | Smoke test HTTP/SEO terhadap situs live. Tidak dijalankan otomatis saat build lokal. |
| `npm run report:build-size` | Ringkasan ukuran HTML, CSS, dan gambar dalam `dist/`. |

Jalankan pemeriksaan production hanya ketika memang ingin menguji website yang sedang dipublikasikan. Pemeriksaan ini mengakses situs live, bukan sekadar file lokal.

## 5. Urutan kerja konten lokal

1. Buat file baru dengan `isDraft: true` saat belum siap terbit.
2. Simpan gambar artikel/cover di `src/assets/images/`; gunakan path relatif dari file Markdown.
3. Gunakan `public/assets/` atau subfolder `public/` lain hanya untuk aset statis yang perlu URL tetap.
4. Jalankan `npm run validate`.
5. Jalankan `npm run build`.
6. Jalankan `npm run preview`.
7. Periksa artikel, link, gambar, TOC, tabel, code block, dan layout mobile.
8. Ubah status draft menjadi false saat siap, lalu build ulang dan pastikan sitemap/RSS memiliki item yang sesuai.

## 6. Menangani gambar

Jika pemeriksaan gambar menyatakan file output hilang atau dimensinya tidak terbaca:

- Pastikan sumber lokal ada di `src/assets/images/`.
- Pastikan path pada Markdown/frontmatter relatif terhadap file `.md`/`.mdx`; untuk artikel root koleksi biasanya diawali `../../assets/images/`.
- Pastikan file yang dirujuk benar-benar ada dan kapitalisasi nama file tepat; production Linux case-sensitive.
- Hindari spasi/karakter khusus pada nama aset.
- Untuk favicon, ikon manifest, grafis SVG statis, dan sertifikat, periksa folder `public/` sesuai jenisnya.
- Periksa `src/content.config.ts`, `astro.config.mjs`, `SeoHead.astro`, dan komponen `Image` bila mengubah pipeline transformasi gambar.

`check:images` memeriksa hasil yang benar-benar dihasilkan di `dist/`. Ia tidak mengunci setiap nilai konfigurasi sumber ke angka tertentu; perubahan breakpoint atau kandidat ukuran perlu dievaluasi melalui hasil build dan pengujian visual/performa.

## 7. Tipe data dan schema

Jika `astro check` atau build melaporkan frontmatter:

- periksa field yang required,
- `description` tidak boleh kurang dari 10 karakter,
- format tanggal dapat diparse,
- `updatedDate` tidak boleh lebih awal dari `pubDate`,
- `enSlug` hanya di collection `id`, `idSlug` hanya di collection `en`,
- slug harus lowercase kebab-case.

Jangan mengatasi schema error dengan menurunkan tipe atau menambah `any` tanpa alasan.

## 8. Tautan internal

`validate:article-links` hanya mengecek link artikel internal yang ditemukan pada konten artikel terbit. Ia mengabaikan teks di fenced code dan inline code, serta melewatkan draft. Pastikan path artikel benar-benar sesuai content ID yang terbit.

`check:routes` memeriksa tautan pada HTML hasil build, termasuk tautan navigasi dan tautan komponen. Dua pemeriksaan ini berbeda: yang pertama memvalidasi link Markdown terhadap collection, sedangkan yang kedua memvalidasi target yang dirender.

Route artikel Indonesia diawali `/blog/`, Inggris `/en/blog/`. URL internal harus menggunakan trailing slash.

## 9. Troubleshooting umum

### `npm ci` gagal karena lockfile tidak selaras

Pastikan `package-lock.json` di root repo dan tracked oleh Git. Jangan mematikan cache setup-node sebagai cara mengatasi lockfile hilang. Perubahan dependency harus memperbarui `package.json` dan `package-lock.json` bersama-sama.

### Dependency audit menemukan kerentanan

Jalankan `npm audit` dan `npm ls <package>`. Periksa jalur dependency sebelum melakukan perubahan. Hindari `npm audit fix --force` tanpa review perubahan major. Repository menggunakan override untuk `postcss-selector-parser` pada `@tailwindcss/typography`; tinjau kompatibilitasnya sebelum mengubah override.

### Astro check menghasilkan error tipe

Perbaiki tipe prop/collection di sumber. Periksa definisi `Props`, schema Zod, dan binding `Astro.props`. Hindari cast ke `any` sebagai jalan pintas.

### CSS tidak terlihat di preview

Pastikan `npm run build` selesai, lihat `dist/`, periksa request CSS di Network, dan pastikan URL aset sesuai. Konfigurasi `inlineStylesheets: "auto"` mengeluarkan stylesheet besar sebagai file aset dan membiarkan yang kecil inline.

### Checker on-page menyebut link tanpa teks

Periksa apakah tautan benar-benar memiliki accessible name. Tautan dekoratif yang sengaja disembunyikan dari accessibility tree menggunakan kombinasi `aria-hidden="true"` dan `tabindex="-1"` saja yang dikecualikan checker. Jangan menambahkan pengecualian global untuk tautan kosong.

### Build gagal di GitHub tetapi lulus lokal

Periksa Node version, lockfile tracked, case-sensitive path, command yang sama dengan `npm run build`, dan log job GitHub Actions. CI berjalan pada Linux.

## 10. File yang tidak boleh di-commit

`.gitignore` mengecualikan `node_modules/`, `dist/`, `.astro/`, log npm, file environment, dan file sementara editor/OS. Jangan menambahkan `.env` atau kredensial ke repository.
