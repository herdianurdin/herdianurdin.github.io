# Katalog dan Route Playground

Dokumen ini menjelaskan batas tanggung jawab metadata fitur, terjemahan direktori, dan route lokal Playground.

## Tujuan dan batas tanggung jawab

Registry `src/config/playgrounds.mjs` hanya menyimpan metadata yang tidak bergantung pada bahasa: ID fitur, status publikasi, dan daftar teknologi.

Tiga jenis data dipisahkan:

| Data | Lokasi |
|---|---|
| ID, status, dan teknologi yang digunakan | `src/config/playgrounds.mjs` |
| Nama, deskripsi, kategori, bahasa antarmuka, dan CTA kartu | `src/i18n/dictionaries/<locale>/features/<feature>.mjs`, di dalam properti `catalog` |
| URL halaman per bahasa | `src/i18n/routes.ts`, di bawah `localizedRoutes.playgrounds` |

Registry bukan sistem plugin dan tidak mengimpor komponen Astro, editor, runtime, atau factory adapter. Implementasi setiap Playground tetap dimiliki oleh page adapter dan route Astro yang eksplisit.

## Bentuk metadata katalog

```js
{
  id: "python",
  status: "available",
  technologies: ["Python", "CodeMirror", "Skulpt"],
}
```

`id` harus stabil, unik, dan menggunakan lowercase kebab-case. `status` saat ini hanya boleh `available`; jangan tampilkan tool yang belum benar-benar tersedia. `technologies` hanya mencantumkan teknologi yang digunakan implementasi.

## Terjemahan kartu

Metadata tampilan kartu berada di dictionary milik fitur, bukan di config katalog. Contoh:

```js
catalog: {
  title: "Python Playground",
  description: "Deskripsi fitur...",
  category: "Programming",
  interfaceLanguage: "Interface: Indonesian and English",
  cta: "Open Playground",
}
```

Semua field teks harus berupa string non-kosong dan memiliki pasangan dengan key yang sama pada dictionary `id` serta `en`. `tests/i18n-dictionaries.test.mjs` memeriksa kesetaraan key dan placeholder antarlocale.

Teks umum direktori dan shell tetap berada di `messages[locale].playgrounds`. Teks khusus editor, runtime, terminal, dan panduan Python tetap berada di `messages[locale].features.pythonPlayground`.

## Route lokal

Pasangan URL didefinisikan eksplisit di `src/i18n/routes.ts`:

```ts
export const localizedRoutes = {
  playgrounds: {
    python: {
      id: "/python-playground/",
      en: "/en/python-playground/",
    },
  },
} as const;
```

Jangan membentuk route bahasa Inggris dengan menambahkan prefix `/en` secara otomatis. Route harus dimulai dengan satu `/`, diakhiri `/`, tidak mengandung query, hash, backslash, atau segmen traversal, dan harus memiliki file route Astro yang sesuai.

Direktori menggabungkan metadata katalog dengan copy dari dictionary dan href dari route registry. Jika sebuah ID tidak memiliki dictionary atau pasangan route, pengujian harus gagal dan proses build tidak boleh diam-diam menyembunyikan entry tersebut. Header membaca seluruh route dari registry untuk menentukan menu Playground yang aktif, sedangkan `sitemapRoutes` memasukkan seluruh pasangan route tool yang terdaftar.

## Menambahkan Playground

Gunakan [Panduan Menambah Playground](PLAYGROUND-ADDING.md) untuk urutan implementasi lengkap, termasuk dictionary, registry, route Astro, page adapter, komposisi UI, test, SEO, dan QA. Ringkasan registrasi katalog tetap:

1. Tambahkan metadata bahasa-netral ke `src/config/playgrounds.mjs`.
2. Tambahkan pasangan route ID/EN di `localizedRoutes.playgrounds` pada `src/i18n/routes.ts`.
3. Tambahkan dictionary fitur ID/EN serta copy `catalog`.
4. Daftarkan dictionary pada `messages[locale].features` dan copy kartu pada `playgroundMessages[locale]` di `src/i18n/index.ts`.
5. Buat route Astro ID/EN dan page adapter yang benar-benar bekerja.
6. Jalankan test serta build, lalu periksa direktori dan route di desktop/mobile.

## Validasi

`tests/playground-catalog.test.mjs` memeriksa ID unik, metadata bahasa-netral, pasangan dictionary dan route per bahasa, keamanan bentuk URL, serta keberadaan file route Astro. Pengujian dictionary memeriksa key ID/EN dan placeholder.

Perubahan pada registry tidak menggantikan pemeriksaan browser. Pastikan setiap route tujuan benar-benar menampilkan page adapter yang sesuai dan metadata SEO mengikuti bahasa route tersebut.
