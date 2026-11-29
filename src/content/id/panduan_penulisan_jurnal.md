---
title: "Panduan Penulisan Konten Jurnal (Markdown Guide)"
description: "Dokumentasi lengkap cara menulis artikel, memformat teks, menyisipkan gambar, hingga menyematkan video YouTube di dalam jurnal Herdi.Dev dengan gaya Neo-Brutalism."
pubDate: 2026-12-20T21:00:00Z
updatedDate: 2026-12-30
coverImage: "https://placehold.co/1200x630/000000/c6ff00.png?text=Markdown+Style+Guide"
tags: ["panduan", "markdown", "dokumentasi"]
isDraft: true
---

Selamat datang di panduan penulisan jurnal! Halaman ini berfungsi sebagai referensi (_cheatsheet_) sekaligus demonstrasi langsung bagaimana mesin Astro dan Tailwind CSS v4 merender elemen-elemen Markdown menjadi desain Neo-Brutalism yang garang.

## Pemformatan Teks Dasar

Anda dapat menggunakan sintaks Markdown standar untuk memberikan penekanan pada teks:

- **Teks Tebal (Bold):** Gunakan bintang ganda seperti **teks ini**.
- _Teks Miring (Italic):_ Gunakan bintang tunggal seperti _teks ini_.
- ~~Teks Coret (Strikethrough):~~ Gunakan tilde ganda seperti ~~teks ini~~.
- `Kode Sebaris (Inline Code)`: Gunakan _backtick_ tunggal untuk menyorot nama variabel atau perintah singkat.

> **Kutipan (Blockquote)**
> Ini adalah contoh blok kutipan. Sangat cocok digunakan untuk mengutip pernyataan penting, menyoroti peringatan, atau sekadar memberikan catatan tambahan di tengah artikel.

---

## Hierarki Judul (Headings)

Gunakan tanda pagar (`#`) untuk membuat struktur dokumen. (Catatan: Hindari penggunaan H1 `#` di dalam konten karena H1 sudah digunakan secara eksklusif untuk judul artikel utama di bagian atas halaman).

### Ini adalah Judul H3

#### Ini adalah Judul H4

##### Ini adalah Judul H5

---

## Daftar (Lists)

Daftar sangat penting untuk memecah informasi kompleks menjadi poin-poin yang mudah dibaca.

**Daftar Tidak Berurutan (Unordered List):**

- Kopi Hitam
- Papan Ketik Mekanis
- Monitor Ultrawide
  - Kabel HDMI (Sub-item)
  - Kabel DisplayPort (Sub-item)

**Daftar Berurutan (Ordered List):**

1. Siapkan secangkir kopi.
2. Buka Visual Studio Code.
3. Jalankan perintah `npm run dev`.
4. Mulai menulis kode tanpa henti.

---

## Blok Kode (Code Blocks)

Karena kita menggunakan integrasi Shiki bawaan Astro dengan tema `dracula`, Anda cukup menggunakan _backtick_ tiga kali diikuti nama bahasanya. Shiki akan memberi sorotan sintaks, sedangkan CSS global di `src/styles/global.css` mengatur tampilan blok kode—termasuk batas putih tebal dan bayangan neon. Anda tidak perlu menambahkan elemen `<pre>` secara manual.

```javascript
// Contoh fungsi JavaScript sederhana
function sapaPengembang(nama) {
  const pesan = `Halo, ${nama}! Selamat datang di zona Neo-Brutalism.`;
  console.log(pesan);
  return pesan;
}

sapaPengembang("Herdi");
```

```css
/* Contoh token warna yang benar-benar dipakai proyek ini */
@import "tailwindcss";

@theme {
  --color-brand-lime: #c6ff00;
  --color-brand-cyan: #00e5ff;
}
```

Nama token tersebut menghasilkan utility seperti `bg-brand-lime` dan `text-brand-cyan`. Saat menambah warna baru, gunakan pola nama `--color-*` agar Tailwind CSS v4 dapat membentuk utility yang sesuai.

---

## Tabel Neo-Brutalism

Plugin `scripts/rehype-content-wrappers.mjs` membungkus tabel Markdown/MDX dengan `.table-scroll` pada tahap kompilasi konten. CSS di `global.css` menangani overflow horizontal, sementara elemen tabel native (`table`, `thead`, `tbody`, `th`, dan `td`) tetap dipertahankan. Tidak ada manipulasi DOM setelah halaman dimuat.

| Nama Properti       |      Tipe Data      | Keterangan                                                                                                   |      Status Wajib       |
| :------------------ | :-----------------: | :----------------------------------------------------------------------------------------------------------- | :---------------------: |
| `title`             |       String        | Judul utama artikel jurnal.                                                                                  |           Ya            |
| `description`       |       String        | Ringkasan artikel; minimal 10 karakter.                                                                      |           Ya            |
| `pubDate`           |        Date         | Tanggal publikasi. Gunakan format tanggal yang dapat dibaca sebagai `Date`.                                  |           Ya            |
| `updatedDate`       |        Date         | Tanggal pembaruan substantif; tidak boleh lebih awal daripada `pubDate`.                                     |          Tidak          |
| `coverImage`        | ImageMetadata / URL | Gambar lokal relatif terhadap file artikel, atau URL gambar yang valid.                                      |          Tidak          |
| `coverImageAlt`     |       String        | Teks alternatif yang menjelaskan informasi visual sampul.                                                    |          Tidak          |
| `tags`              |      String[]       | Daftar tag artikel.                                                                                          |          Tidak          |
| `isDraft`           |       Boolean       | Jika `true`, artikel dikecualikan dari halaman artikel dan arsip publik. Jika tidak diisi, nilainya `false`. | Tidak (default `false`) |
| `enSlug` / `idSlug` |       String        | ID terjemahan dalam format lowercase kebab-case.                                                             |          Tidak          |
| `faq`               |     Array objek     | Daftar pertanyaan dan jawaban (`q` dan `a`).                                                                 |          Tidak          |

---

## Menyisipkan Gambar

Simpan gambar lokal artikel di `src/assets/images/`, lalu gunakan path relatif dari file artikel. Untuk gambar isi Markdown, gunakan sintaks `![]()` dengan path relatif. Konfigurasi `image.layout: "constrained"` dan `responsiveStyles: true` di `astro.config.mjs` membuat gambar Markdown yang diproses Astro memiliki ukuran responsif berdasarkan konfigurasi proyek saat build. **Jangan menganggap semua gambar pasti dikonversi hanya menjadi WebP**; format dan ukuran hasil mengikuti jalur pemrosesan gambar. Pada sampul lokal, `BlogLayout.astro` secara eksplisit meminta format WebP dan beberapa lebar gambar. Sampul berupa URL eksternal ditampilkan sebagai `<img>` biasa dan tidak melalui optimasi komponen Astro tersebut.

Jangan memakai `/images/...` untuk aset baru di `public/` jika gambar itu perlu dioptimalkan: file di `public/` disajikan apa adanya dan tidak memperoleh optimasi atau `srcset` responsif Astro. Gunakan folder `public/` untuk aset yang memang membutuhkan URL publik tetap seperti favicon, ikon aplikasi, atau file unduhan. Tulis alt text yang menjelaskan informasi visual yang benar-benar terlihat; jangan hanya menyalin judul artikel jika gambar berisi diagram, screenshot, atau bukti teknis yang lebih spesifik.

![Ilustrasi dasar komputer untuk pemula](../../assets/images/materi-dasar-komputer-pemula-smk.webp)

---

## Menyematkan Video YouTube Berdasarkan Interaksi

Ini adalah fitur khusus di blog ini. Jika Anda ingin menunda pemuatan _player_ YouTube sampai pembaca meminta video diputar, jangan langsung menyisipkan tag `<iframe>` ke dalam artikel. Gunakan placeholder yang disediakan proyek.

Sisipkan elemen HTML `div` dengan kelas `youtube-defer` dan berikan ID video YouTube 11 karakter pada atribut `data-video`. Skrip di `BlogLayout.astro` akan menggantinya dengan thumbnail dan kontrol bergaya Neo-Brutalism. Thumbnail dari `img.youtube.com` tetap diminta ketika halaman dimuat, sedangkan `<iframe>` pemutar baru dibuat setelah pembaca mengeklik placeholder atau mengaktifkannya dengan tombol Enter/Spasi.

_(Contoh: Jika URL videonya adalah `https://www.youtube.com/watch?v=dQw4w9WgXcQ`, maka ID-nya adalah `dQw4w9WgXcQ`)_.

<div class="youtube-defer" data-video="dQw4w9WgXcQ"></div>

---

## Metadata dan transparansi artikel

Contoh frontmatter untuk artikel:

```yaml
---
title: "Contoh Judul Artikel"
description: "Ringkasan singkat yang menjelaskan manfaat dan isi artikel."
pubDate: 2026-11-28
updatedDate: 2026-11-29 # opsional; isi hanya jika ada pembaruan substantif
coverImage: "../../assets/images/materi-dasar-komputer-pemula-smk.webp"
coverImageAlt: "Ganti dengan deskripsi singkat tentang informasi visual yang benar-benar terlihat pada sampul."
tags: ["python", "pemrograman"]
isDraft: true
---
```

Pedoman:

- `description` harus menjadi ringkasan yang akurat, bukan daftar kata kunci.
- `coverImageAlt` disarankan ketika sampul mengandung informasi yang relevan. Jelaskan gambar secara spesifik dan ganti teks contoh di atas sesuai visual sebenarnya.
- `isDraft` boleh dihilangkan karena skema memberi nilai default `false`. Isi `true` selama artikel belum siap diterbitkan; halaman artikel dan arsip publik mengecualikan draft.
- Gunakan `updatedDate` hanya jika isi diperbarui secara substantif. Jangan mengubah tanggal hanya untuk memberi kesan artikel baru, dan pastikan tanggalnya tidak lebih awal daripada `pubDate`.
- `enSlug` dan `idSlug` dipakai untuk menghubungkan artikel terjemahan. Isi hanya jika pasangan bahasa tersebut memang tersedia.
- `faq` bersifat opsional dan berisi objek dengan properti `q` (pertanyaan) serta `a` (jawaban).
- Jika tutorial diuji, sebutkan versi bahasa, framework, sistem operasi, atau lingkungan yang benar-benar digunakan di dalam artikel.
- Bedakan pengalaman pribadi, hasil pengujian, pendapat, dan fakta yang berasal dari sumber.
- Untuk klaim teknis yang penting, berikan tautan ke dokumentasi resmi atau sumber primer dengan teks tautan yang menjelaskan sumbernya.
- Jangan menulis bahwa kode telah diuji bila hanya disusun atau dibaca tanpa dijalankan.

## Prinsip kualitas editorial

Sebelum menerbitkan artikel, pastikan pembaca dapat memahami:

1. Siapa penulisnya dan konteks pengalamannya.
2. Apa tujuan artikel dan siapa pembacanya.
3. Bagaimana contoh, eksperimen, atau riset dilakukan jika relevan.
4. Referensi apa yang mendukung klaim faktual.
5. Batasan atau versi teknologi yang dapat memengaruhi hasil.

Neobrutalism adalah identitas visual, bukan pengganti bukti. Tampilan artikel harus membantu membaca dan memeriksa informasi, bukan menutupi sumber atau konteks.
