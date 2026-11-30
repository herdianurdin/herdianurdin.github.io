# Katalog dan Route Playground

Dokumen ini menjelaskan kontrak registry publik Playground setelah generalisasi Fase G.

## Tujuan dan batas tanggung jawab

`src/config/playgrounds.mjs` adalah sumber metadata untuk direktori Playground. Registry dipakai untuk menampilkan nama, ringkasan, kategori, teknologi, bahasa antarmuka, status, dan tautan menuju tool yang benar-benar tersedia.

Registry **bukan** sistem plugin dan tidak mengimpor komponen Astro, editor, runtime, atau factory adapter. Implementasi sebuah Playground tetap dimiliki oleh page adapter dan route Astro yang eksplisit.

## Bentuk entry katalog

Setiap entry memiliki bentuk berikut:

```js
{
  id: "python",
  title: {
    id: "Python Playground",
    en: "Python Playground",
  },
  description: {
    id: "Deskripsi bahasa Indonesia.",
    en: "English description.",
  },
  href: {
    id: "/python-playground/",
    en: "/en/python-playground/",
  },
  status: "available",
  category: {
    id: "Pemrograman",
    en: "Programming",
  },
  technologies: ["Python", "CodeMirror", "Skulpt"],
  interfaceLanguage: {
    id: "Antarmuka: Bahasa Indonesia dan Inggris",
    en: "Interface: Indonesian and English",
  },
  cta: {
    id: "Buka Playground",
    en: "Open Playground",
  },
}
```

Kontrak field:

| Field | Aturan |
|---|---|
| `id` | ID stabil, huruf kecil, angka, dan tanda hubung; unik di seluruh katalog |
| `title` | Nama tool dalam bahasa Indonesia dan Inggris |
| `description` | Ringkasan fungsi tool dalam kedua bahasa |
| `href` | Route lokal eksplisit untuk `id` dan `en`; jangan membentuk route Inggris dengan menambahkan prefix secara otomatis |
| `status` | Saat ini hanya `available`; jangan tampilkan tool yang belum sungguh-sungguh tersedia |
| `category` | Label kategori yang dilokalkan |
| `technologies` | Daftar teknologi yang benar-benar digunakan oleh implementasi |
| `interfaceLanguage` | Keterangan bahasa antarmuka yang dilokalkan; metadata ini milik entry, bukan kondisi di komponen berdasarkan ID |
| `cta` | Label tautan aksi dalam kedua bahasa |

Setiap nilai lokal harus berupa string non-kosong untuk `id` dan `en`. Route harus dimulai dengan satu `/`, diakhiri `/`, tidak mengandung query, hash, backslash, atau segmen traversal, dan harus memiliki file route Astro yang sesuai.

## Kontrak route dan page adapter

Route tetap eksplisit. Untuk tool yang menyediakan dua bahasa, buat route ID dan EN yang masing-masing mengimpor page adapter yang benar. Registry menunjuk ke route tersebut melalui `href.id` dan `href.en`.

Direktori menggunakan `playground.href[language]` secara langsung. Dengan demikian:

- struktur URL tidak bergantung pada pola prefix `/en`;
- slug bahasa Inggris dapat berbeda ketika memang diperlukan;
- route tetap dapat diperiksa Astro, validator SEO, sitemap, canonical, dan hreflang;
- metadata katalog tidak menentukan atau memuat implementasi runtime.

## Pemisahan terjemahan

Ada dua cakupan terjemahan yang berbeda:

1. `siteTranslation[language]` menyimpan teks situs dan teks umum yang dibutuhkan lintas Playground, termasuk judul/deskripsi direktori dan `playgroundSkipLink` untuk shell halaman Playground.
2. `siteTranslation[language].pythonPlayground` menyimpan teks yang hanya dibutuhkan adapter Python, seperti label editor Python, file `.py`, Skulpt, terminal Python, dan panduan Python.

`PlaygroundLayout.astro` tidak boleh membaca namespace Python. Sebaliknya, komponen yang memang khusus Python tetap boleh membaca `pythonPlayground`; jangan memindahkan istilah runtime atau pesan Python ke kamus global hanya demi menyamakan struktur.

## Menambahkan entry baru

1. Pastikan page adapter dan route Astro untuk bahasa yang didukung sudah tersedia.
2. Tambahkan satu entry metadata bilingual ke `src/config/playgrounds.mjs`.
3. Isi `href.id` dan `href.en` dengan route aktual, bukan hasil tebakan/prefix otomatis.
4. Isi `interfaceLanguage` sesuai bahasa antarmuka yang benar-benar tersedia.
5. Pastikan `technologies` hanya mencantumkan teknologi yang digunakan.
6. Jalankan `npm test` dan `npm run build`.
7. Periksa kedua halaman direktori dan tautan detail pada desktop serta mobile.

## Validasi

`tests/playground-catalog.test.mjs` memeriksa ID dan route unik, metadata bilingual, keberadaan route Astro untuk setiap bahasa, label skip-link global, serta tidak adanya kondisi khusus Python pada direktori atau shared layout.

Perubahan pada registry tidak menggantikan pemeriksaan browser. Pastikan setiap route tujuan benar-benar menampilkan page adapter yang sesuai dan metadata SEO mengikuti bahasa route tersebut.
