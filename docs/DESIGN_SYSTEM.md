# Design System Jurnal IT

## 1. Prinsip visual

Jurnal IT menggunakan pendekatan **neo-brutalism**: bidang hitam/gelap yang kontras, garis tepi tebal, aksen lime/cyan/fuchsia, font sans yang tegas, font monospace untuk metadata/label teknis, serta hard shadow tanpa blur. Sistem harus tetap mudah dibaca; estetika tidak boleh mengalahkan keterbacaan, akses keyboard, atau responsivitas.

Dokumen ini mendeskripsikan token yang didefinisikan di `src/styles/global.css`. File tersebut merupakan sumber kebenaran untuk token visual. Saat mengganti token atau pola komponen, lakukan pemeriksaan visual pada halaman representatif dan perbarui dokumen ini bila perilakunya berubah.

## 2. Warna

Token warna utama berada di blok `@theme` Tailwind CSS v4.

| Token | Nilai | Penggunaan umum |
|---|---|---|
| `brand-lime` | `#c6ff00` | Aksen utama, tombol penting, highlight, selection |
| `brand-cyan` | `#00e5ff` | Aksen sekunder, hover, garis progres |
| `brand-fuchsia` | `#d946ef` | Aksen dekoratif dan label |
| `brand-danger` | `#ff0055` | Error/peringatan visual |
| `editor` | `#282a36` | Permukaan editor |
| `editor-panel` | `#1e1e1e` | Panel editor |
| `editor-gutter` | `#444` | Gutter CodeMirror |

Warna netral yang sering digunakan melalui utility Tailwind:

- `bg-black`, `text-black`, `border-black`
- `bg-neutral-900` untuk latar halaman
- `bg-neutral-800` untuk kartu/permukaan konten
- `text-neutral-400` untuk metadata sekunder
- `text-white`, `border-white` untuk teks dan garis utama

Hindari hardcode warna brand dan shadow di arbitrary utility (`bg-[#...]`, `shadow-[...]`) bila token yang sesuai sudah tersedia. Periksa pemakaian token melalui source `global.css` dan komponen terkait ketika mengubah style.

## 3. Tipografi

Font yang diimpor oleh layout:

- **Inter**: 400, 700, 900; dipakai untuk body dan judul.
- **Fira Code**: 400, 700; dipakai untuk metadata, label teknis, dan kode.

Token:

```css
--font-sans: "Inter", ui-sans-serif, system-ui, sans-serif;
--font-mono: "Fira Code", ui-monospace, SFMono-Regular, monospace;
```

Praktik:

- Judul utama artikel memakai H1 otomatis dari `BlogLayout`; jangan menambahkan H1 kedua di Markdown.
- Gunakan H2 untuk bagian besar dan H3 untuk subbagian. Daftar Isi saat ini hanya mengambil depth 2 dan 3.
- Metadata tanggal/tag/label umumnya memakai `font-mono`.
- Gunakan `leading-relaxed` untuk paragraf panjang dan hindari baris teks terlalu lebar.

## 4. Neo-brutalist shadow tokens

Semua shadow memakai offset keras dan tanpa blur. Nama token mengikuti pola `shadow-neo-{accent}-{offset}`.

| Keluarga | Offset tersedia |
|---|---|
| `neo-cyan` | 4, 6, 8, 10, 12, 16 |
| `neo-lime` | 2, 4, 6, 8, 12 |
| `neo-fuchsia` | 2, 4, 8, 12 |
| `neo-danger` | 8 |
| `neo-paper` | 1, 2, 4, 6 |
| `neo-ink` | 2, 4 |

Contoh:

```html
<div class="border-4 border-white shadow-neo-cyan-8">...</div>
<button class="shadow-neo-lime-6 hover:shadow-neo-cyan-6">...</button>
```

Gunakan token terdekat yang sesuai skala komponen. Jangan menambah nilai baru hanya karena satu komponen membutuhkan offset unik; evaluasi apakah pola tersebut akan dipakai ulang.

## 5. Pola komponen

### Header utama dan header aplikasi

Header utama dan Python Playground memiliki fungsi yang berbeda, sehingga tidak memakai markup yang sama. Keduanya tetap mengikuti skala interaksi dan prinsip visual Jurnal IT.

- `src/components/Header.astro` memakai `SiteLogo.astro` sebagai wordmark situs, navigasi utama, dan language switcher. Komponen `SiteLogo.astro` hanya menangani identitas serta tautan ke homepage sesuai bahasa.
- Header Python Playground dibuat full-width dan menggunakan `PYTHON PLAYGROUND` sebagai satu-satunya H1 halaman. Wordmark besar situs tidak ditampilkan di area aplikasi agar ruang header tidak terpecah menjadi dua tingkat.
- Link panah di sisi kiri header Playground kembali ke `/playgrounds/`. Ikon dekoratif disembunyikan dari accessibility tree, sedangkan tautan tetap memiliki accessible name yang menjelaskan tujuannya.
- Tombol Panduan berada di sisi kanan dan memiliki tinggi minimum 44 px. Ikon buku hanya dekoratif; nama kontrol tetap tersedia melalui teks tombol dan accessible label.
- Gutter header Playground memakai `px-4 md:px-8`, sama dengan padding horizontal area editor/terminal, sehingga sisi kiri dan kanan header sejajar dengan aplikasi.
- Padding vertikal header utama dan Playground menggunakan `py-3`. Border bawah header utama tetap putih, sedangkan Playground tetap cyan sebagai penanda konteks aplikasi.

Saat mengubah header, periksa homepage, artikel, direktori Playground, dan Python Playground pada lebar mobile, tablet, serta desktop. Pada Playground, pastikan H1 tetap satu, link kembali dapat dijangkau keyboard, tombol Panduan tetap terlihat, dan header tidak menyebabkan scroll horizontal pada layar kecil.

### Kartu artikel

Komponen sumber: `src/components/ui/ArticleCard.astro`.

- Kartu dibungkus `<article>`.
- Border putih 4 px dan latar hitam.
- Hover mengangkat kartu dan menampilkan shadow lime.
- Cover berupa tautan dekoratif yang dihilangkan dari accessibility tree; ada tautan judul dan tindakan baca yang memiliki nama aksesibel.
- Cover memakai rasio 1200:630, `loading="lazy"`, `decoding="async"`, dan alt kosong karena bersifat dekoratif pada kartu.

### Artikel

Komponen sumber: `src/layouts/BlogLayout.astro`.

- Main content maksimal `max-w-4xl`.
- Permukaan artikel `bg-neutral-800`, border putih 4 px, shadow lime.
- Cover artikel memakai alt deskriptif `Ilustrasi: <judul>`, eager loading, fetch priority high, dan dimensi 1200x630.
- H1 dibuat dari `frontmatter.title`.
- TOC hanya menampilkan H2/H3.
- `.prose` mengatur konten Markdown.

### Tabel

Styling global `.prose table`, `thead`, `th`, `tbody tr`, dan `td` membuat tabel menjadi tabel kontras dengan header lime, border 4 px, dan baris gelap. `BlogLayout` membungkus tabel ke `.overflow-x-auto` untuk layar sempit. Helper `rehype-content-wrappers.mjs` memberi wrapper semantik, nama aksesibel, dan dukungan keyboard.

### Kode

Shiki memakai tema Dracula dan `wrap: true`. Blok `pre.astro-code` diberi padding, border putih 4 px, shadow cyan, dan margin vertikal. Gunakan fenced code block dengan info string bahasa.

### Navigasi dan aksesibilitas

- Layout umum memiliki skip link lokal ke `#main-content`.
- Playground mempunyai skip link tersendiri ke `#playground-heading`.
- Focus-visible memakai outline lime 3 px dengan offset 3 px.
- `prefers-reduced-motion: reduce` menonaktifkan smooth scrolling dan meminimalkan animasi/transition.
- Indikator baca artikel menggunakan role progressbar dan `aria-valuenow`.
- Kontrol header menyediakan area interaksi minimal 44 × 44 px.

## 6. Markdown rendering

Gaya khusus berlaku pada elemen di `.prose`. Penulis cukup memakai Markdown standar untuk heading, paragraf, daftar, blockquote, tabel, gambar, dan fenced code block. Hindari HTML/CSS inline kecuali fitur memang memerlukannya (misalnya YouTube facade).

## 7. Gambar dan profil penulis

### Sumber dan transformasi gambar

- Gambar artikel, cover, profil, dan OG default yang perlu diproses Astro berada di `src/assets/images/`.
- Path Markdown/frontmatter bersifat relatif terhadap file konten. Contoh untuk artikel root koleksi: `../../assets/images/nama-file.webp`.
- `astro.config.mjs` memakai constrained layout, `responsiveStyles: true`, dan breakpoint Markdown `[480, 800, 1440]`.
- Cover pada `ArticleCard` dan `BlogLayout` memakai Astro `Image`, WebP, widths `[480, 800, 1200]`, dan quality 80.
- Foto profil menggunakan varian WebP yang disesuaikan dengan kebutuhan ukuran tampil pada homepage, About, dan footer artikel. Foto profil memakai `object-contain` agar komposisi foto tidak terpotong.
- Default social preview diimpor dari `src/assets/images/og-default.webp` dan diproses menjadi WebP 1200×630.
- `public/` hanya untuk aset statis ber-URL langsung, seperti `public/favicon.svg`, ikon di `public/assets/icons/`, SVG dekoratif di `public/assets/graphics/`, dan sertifikat di `public/certificates/`.

### Profil dan media sosial

- `src/components/author/AuthorIdentityCard.astro` menampilkan foto terpusat di atas informasi profil dan mengisi lebar konten yang tersedia.
- `src/components/article/AuthorBox.astro` memakai susunan vertikal dan foto terpusat pada mobile, lalu dapat sejajar secara horizontal pada layar lebih lebar.
- `src/components/author/SocialLinks.astro` menggunakan tampilan netral pada kondisi normal. Warna brand YouTube, Facebook, Instagram, dan TikTok hanya muncul ketika hover atau keyboard focus.
- Setiap tautan sosial harus memiliki focus-visible yang jelas, target interaksi minimal 44 px, kontras teks minimal 4.5:1, dan dukungan `prefers-reduced-motion`.

Berikan alt yang menjelaskan gambar bermakna. Alt kosong hanya untuk gambar dekoratif yang konteksnya sudah tersedia lewat teks lain.

## 8. Review perubahan design system

1. Edit token di `src/styles/global.css`.
2. Gunakan nama utility hasil token Tailwind v4 pada komponen.
3. Jalankan `npm run build` untuk memeriksa tipe, hasil build, dan artefak halaman.
4. Periksa halaman utama, artikel, arsip, halaman legal, direktori Playground, dan Python Playground di desktop/mobile.
5. Periksa focus state, reduced motion, kontras, dan tabel yang dapat digulir.
6. Bandingkan warna, jarak, breakpoint, dan ukuran gambar terhadap halaman lain yang memakai komponen yang sama.

Pemeriksaan otomatis proyek berfokus pada unit test, relasi konten, dan artefak hasil build. Review visual dan aksesibilitas manual tetap diperlukan saat mengubah sistem desain.
