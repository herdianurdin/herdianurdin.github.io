# Panduan Menambah Playground

Panduan ini menjelaskan alur dari fitur yang sudah siap dipublikasikan sampai muncul pada direktori Playground dalam bahasa Indonesia dan Inggris. Registry bukan plugin loader: setiap tool tetap memiliki route Astro dan page adapter eksplisit.

## 1. Tetapkan kontrak tool lebih dulu

Sebelum membuat file, tentukan:

- ID stabil dengan format lowercase kebab-case, misalnya `web` atau `sql`.
- Nama, deskripsi, kategori, teknologi, dan bahasa antarmuka yang benar-benar tersedia.
- Route ID dan EN yang eksplisit.
- Bentuk workspace dan panel yang dibutuhkan: editor, explorer, terminal, preview, atau query results.
- Editor/runtime yang digunakan serta batas keamanan dan kegagalannya.

Jangan menambahkan entry berstatus tersedia sebelum halaman dan runtime utamanya benar-benar dapat digunakan.

## 2. Tambahkan dictionary fitur dan copy kartu

Buat dictionary fitur untuk setiap locale:

```text
src/i18n/dictionaries/id/features/<feature>.mjs
src/i18n/dictionaries/en/features/<feature>.mjs
```

Setiap dictionary menyimpan teks khusus fitur. Sediakan juga properti `catalog` dengan key yang sama pada kedua bahasa, minimal:

```js
catalog: {
  title: "Nama Playground",
  description: "Deskripsi singkat",
  category: "Programming",
  interfaceLanguage: "Interface: Indonesian and English",
  cta: "Open Playground",
}
```

Daftarkan dictionary pada `src/i18n/index.ts`:

1. Import dictionary ID dan EN.
2. Masukkan dictionary ke `messages.id.features` dan `messages.en.features`.
3. Tambahkan copy kartu ke `playgroundMessages.id` dan `playgroundMessages.en` dengan key yang sama seperti ID katalog, masing-masing menunjuk ke `<featureDictionary>.catalog`.

Pertahankan key dan placeholder yang sepadan pada kedua bahasa. Jalankan `node --test tests/i18n-dictionaries.test.mjs` setelah mengubah dictionary.

## 3. Daftarkan metadata katalog

Tambahkan satu entry ke `src/config/playgrounds.mjs`:

```js
{
  id: "web",
  status: "available",
  technologies: ["HTML", "CSS", "JavaScript"],
}
```

Katalog hanya menyimpan ID, status publikasi, dan teknologi. Jangan memasukkan judul, deskripsi, kategori, CTA, teks bahasa, route, komponen Astro, atau runtime ke file ini.

## 4. Daftarkan route ID dan EN

Tambahkan pasangan route eksplisit di `localizedRoutes.playgrounds` pada `src/i18n/routes.ts`:

```ts
web: {
  id: "/web-playground/",
  en: "/en/web-playground/",
},
```

Buat file route Astro yang sesuai, misalnya:

```text
src/pages/web-playground.astro
src/pages/en/web-playground.astro
```

Masing-masing route cukup mengimpor page adapter dan mengirim locale yang benar. Jangan membentuk route EN dengan menambahkan prefix secara otomatis.

Setelah route masuk ke `localizedRoutes.playgrounds`, sitemap dan status aktif menu navigasi membaca seluruh pasangan route tersebut dari registry. Tidak perlu menambahkan route tool satu per satu di `sitemapRoutes` atau membuat kondisi `id === "web"` pada `Header.astro`.

## 5. Buat page adapter dan UI

Buat page adapter khusus, misalnya:

```text
src/components/playground/WebPlaygroundPage.astro
```

Page adapter bertanggung jawab memilih dictionary, metadata SEO, komponen UI, dan script/runtime yang dibutuhkan. Route ID/EN menggunakan adapter yang sama dengan properti locale berbeda.

Jika layout cocok dengan kebutuhan tool, gunakan `PlaygroundShell.astro`. Kontrak slotnya:

- `primary` wajib.
- `explorer` opsional, tetapi jika digunakan harus disertai `explorer-resizer`.
- `secondary` opsional, tetapi jika digunakan harus disertai `secondary-resizer` dan `mobile-tabs`.
- `overlay` opsional.
- Panel yang diatur responsive CSS shell memberi root element `data-workspace-panel="primary"` atau `"secondary"`.

Shell mengurus komposisi/layout, bukan state interaksi tool. Adapter tetap mengelola perubahan tab mobile, focus management, drawer, splitter, editor, dan runtime. Jangan menambahkan terminal hanya agar bentuknya sama dengan Python: pilih panel sesuai kebutuhan tool.

Letakkan kebijakan file, editor, runtime, codec, dan project serializer di adapter masing-masing. Core workspace tidak boleh bergantung pada CodeMirror, Skulpt, SQL engine, atau kode preview web. Gunakan kontrak core hanya jika perilakunya memang sesuai; jangan memaksakan semua fitur memiliki autosave atau ZIP.

## 6. Tambahkan pengujian

Minimal periksa:

- `tests/playground-catalog.test.mjs`: ID katalog cocok dengan route dan copy kartu ID/EN, nilai metadata lengkap, serta file route tersedia.
- `tests/i18n-routes.test.mjs`: pasangan route aman, unik, memiliki file Astro, dan dapat dialihkan ke locale pasangan.
- `tests/i18n-route-seo.test.mjs`: seluruh route Playground masuk sitemap dan route noindex tidak ikut.
- `tests/i18n-dictionaries.test.mjs`: key serta placeholder ID/EN konsisten.
- Test khusus adapter/runtime untuk kebijakan file, state workspace, persistence, error, batas runtime, serta perilaku import/export yang memang disediakan.

Tambahkan test baru bila fitur mempunyai kontrak yang belum tercakup. Test source/kontrak tidak menggantikan pengujian browser.

## 7. Verifikasi SEO dan UI

Pastikan kedua route memiliki title dan description yang tepat dalam bahasanya. `SeoHead.astro` menggunakan pasangan route dari `getLocalizedRoute()` untuk alternate link; sitemap dibangun dari `sitemapRoutes`.

Jalankan:

```bash
npm test
npm run build
```

Script `npm run build` menjalankan validasi, `astro check`, `astro build`, dan verifikasi akhir. Setelah lulus, uji secara manual:

- Direktori Playground ID dan EN serta tautan masing-masing kartu.
- Route langsung ID dan EN, language switch, canonical/hreflang, serta sitemap hasil build.
- Layout desktop dan mobile, keyboard/focus, accessible names, dan status/error.
- Alur utama tool, termasuk penyimpanan/pemulihan atau import/export jika fitur memilikinya.

## 8. Pertimbangan keamanan sebelum publikasi

Jika Playground menjalankan kode pengguna, lakukan threat model sesuai runtime-nya. HTML/JavaScript pengguna tidak boleh dieksekusi pada origin utama situs; desain sandbox iframe, permission minimum, kebijakan jaringan/resource, dan komunikasi parent/iframe harus ditinjau tersendiri. Untuk SQL, pisahkan query source dari state database/session dan tentukan engine/persistensinya sebelum implementasi.

Jangan menandai tool sebagai tersedia hanya karena halaman statis berhasil dibangun. Runtime, isolasi, pesan error, batas eksekusi, serta QA pengguna harus siap.
