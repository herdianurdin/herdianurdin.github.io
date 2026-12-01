# Setup Template Situs

Panduan ini menjelaskan bagian yang perlu disesuaikan sebelum proyek dipakai sebagai dasar situs baru. Source code dan konfigurasi tetap menjadi sumber kebenaran; bila nama file atau struktur berubah, periksa implementasi aktual terlebih dahulu.

## 1. Batas penggunaan dan lisensi

Repository saat ini memakai notice **Proprietary â€” All Rights Reserved** pada `LICENSE.md`, bukan lisensi open-source. Panduan ini membantu pemilik mengadaptasi salinan proyek yang memang berhak digunakan. Panduan ini tidak memberikan izin untuk mendistribusikan ulang source code, dokumentasi, desain, atau aset milik pemegang hak cipta.

Jika proyek hendak dibagikan sebagai template publik untuk digunakan pihak lain, selesaikan keputusan lisensi dan audit hak atas aset terlebih dahulu. Dependency, font, library, merek, dan aset pihak ketiga tetap mengikuti ketentuan pemilik masing-masing.

## 2. Persiapan lingkungan

Gunakan Node.js 24.x dan npm. Dari root repository:

```bash
node --version
npm --version
npm ci
npm run build
```

Pastikan build awal berhasil sebelum mengganti konfigurasi. Ini menjadi baseline pembanding ketika ada perubahan.

## 3. Identitas situs dan domain

### A. URL utama

P5A menyediakan satu sumber konfigurasi origin melalui `src/config/site-runtime.mjs`. File ini membaca environment variable `SITE_URL` dan menggunakan URL default jika variabel tidak diisi. `astro.config.mjs`, `src/config/site.ts`, serta validator build memakai nilai bersama tersebut.

Untuk uji lokal di PowerShell:

```powershell
$env:SITE_URL = "https://example.com"
npm run build
```

Gunakan origin lengkap tanpa path, query, atau trailing path, misalnya `https://example.com`. Jangan menambahkan `/blog/` atau `/en/` ke `SITE_URL`.

Environment variable pada proses shell tidak otomatis tersedia di workflow GitHub Actions. Untuk deployment, buat repository variable bernama `SITE_URL` pada **Settings â†’ Secrets and variables â†’ Actions â†’ Variables**, lalu tambahkan pada job `build` di `.github/workflows/deploy.yml`:

```yaml
env:
  SITE_URL: ${{ vars.SITE_URL }}
```

Letakkan `env` sebagai properti job `build`, sejajar dengan `runs-on` dan `permissions`. Jika tidak memakai Actions Variable, ubah default di `src/config/site-runtime.mjs` dan pastikan CI memakai nilai origin yang sama.

### B. Domain GitHub Pages

- Ubah `public/CNAME` agar berisi domain kustom yang benar-benar akan digunakan. Jika menggunakan domain bawaan `username.github.io`, hapus `public/CNAME` agar domain lama tidak ikut dipublikasikan.
- Perbarui URL sitemap pada `public/robots.txt` agar sesuai dengan domain baru.
- Konfigurasikan custom domain dan DNS di pengaturan GitHub Pages serta penyedia domain. Aktifkan HTTPS setelah GitHub menyatakan domain siap.
- Pastikan `SITE_URL`, domain pada GitHub Pages, isi `CNAME`, dan sitemap menunjuk ke origin yang sama.

Jangan mengandalkan `SITE_URL` saja: file `CNAME` dan `robots.txt` adalah aset statis dan harus ditinjau tersendiri.

## 4. Identitas penulis dan tautan profil

Periksa dan sesuaikan bagian berikut:

| Lokasi | Yang perlu diperbarui |
|---|---|
| `src/config/site.ts` | Nama penulis, GitHub, LinkedIn, sosial media, Play Store, teks logo, dan identitas visual/error |
| `src/i18n/dictionaries/id/site.mjs` | Judul situs, deskripsi situs, dan pengantar editorial Indonesia |
| `src/i18n/dictionaries/en/site.mjs` | Judul situs, deskripsi situs, dan pengantar editorial Inggris |
| `src/i18n/dictionaries/id/home.mjs` | Sapaan, bio, peran, portofolio, dan teks homepage Indonesia |
| `src/i18n/dictionaries/en/home.mjs` | Sapaan, bio, peran, portofolio, dan teks homepage Inggris |
| `public/manifest.json` | Nama aplikasi/PWA, short name, deskripsi, dan warna tema |

Jangan hanya mengganti nama di footer. Pastikan profil, JSON-LD, social links, metadata, dan halaman legal tidak lagi menyebut pemilik situs lama.

## 5. Gambar, logo, favicon, dan warna

- Ganti `src/assets/images/profile.webp` dengan gambar profil yang memang boleh digunakan.
- Ganti `src/assets/images/og-default.webp` dengan social preview bawaan situs baru.
- Tinjau favicon dan ikon PWA di `public/assets/icons/`, termasuk ukuran 96, 192, dan 512 piksel yang dirujuk oleh HTML serta `manifest.json`.
- Tinjau token warna dan styling global pada `src/styles/global.css`.
- Perbarui alt text yang terkait dengan gambar bila deskripsi visualnya berubah.

Sumber gambar yang perlu diproses Astro tetap berada di `src/assets/images/`. Gunakan `public/` untuk aset statis yang memang membutuhkan URL tetap.

## 6. SEO dan verifikasi mesin pencari

Periksa `src/components/SeoHead.astro` sebelum publikasi:

- Ganti atau hapus meta `google-site-verification` milik situs sebelumnya. Jangan membawa token verifikasi domain pemilik lama.
- Pastikan canonical, hreflang, Open Graph, Twitter Card, dan JSON-LD menggunakan identitas serta origin baru.
- Pastikan setiap halaman mempunyai title dan meta description yang unik.
- Tinjau `public/robots.txt` dan hasil `dist/sitemap.xml`.
- Pastikan gambar social preview dapat diakses dan sesuai dengan identitas situs baru.

Setelah build, jalankan `npm run check:production-seo` hanya setelah domain baru dapat diakses publik. Script production memakai `SEO_BASE_URL`; atur nilainya agar tidak tetap menguji domain lama. Di PowerShell: `$env:SEO_BASE_URL = "https://example.com"` lalu `npm run check:production-seo`. Pemeriksaan tersebut menguji website live, bukan sekadar hasil build lokal.

## 7. Integrasi eksternal

Nonaktifkan integrasi pihak pemilik sebelumnya sebelum situs baru dipublikasikan. Aktifkan kembali hanya setelah konfigurasi dan akun milik situs baru tersedia.

### AdSense

File: `src/config/integrations/adsense.ts`.

- Set `enabled: false` untuk salinan baru sampai publisher ID milik situs baru telah disiapkan dan disetujui.
- Jika akan menggunakan AdSense, ganti `publisherId` dengan ID yang benar-benar dimiliki situs baru.
- Jangan menyalin ID publisher milik pemilik sebelumnya.

### Giscus

File: `src/config/integrations/giscus.ts`.

- Set `enabled: false` sampai repository dan category diskusi baru siap.
- Jika ingin menggunakan Giscus, ganti `repo`, `repoId`, `category`, dan `categoryId` dari konfigurasi Giscus milik repository baru.
- Pastikan repository dan category memang milik atau dikelola oleh pemilik situs baru.

### YouTube dan pencarian

`src/config/integrations/youtube.ts` berisi pola URL thumbnail/player, bukan akun kanal. Periksa konten artikel dan video yang ditanam agar ID video tetap relevan. `src/config/integrations/search.ts` menentukan endpoint dan batas hasil pencarian lokal; ubah hanya bila perilaku pencarian memang diubah.

## 8. Konten dan halaman legal

- Hapus atau ganti artikel contoh dan konten editorial yang tidak relevan dengan situs baru.
- Periksa koleksi `src/content/id/` dan `src/content/en/`, termasuk `isDraft`, tanggal, slug, dan pasangan terjemahan `idSlug`/`enSlug`.
- Tinjau halaman privacy policy, disclaimer, terms of service, dan editorial policy. Sesuaikan layanan yang benar-benar digunakan, alamat kontak, identitas pengelola, serta tanggal pembaruan.
- Jangan menyatakan layanan seperti AdSense, Giscus, analytics, atau embed eksternal digunakan bila layanan tersebut tidak aktif.

## 9. GitHub Actions dan deployment

Workflow `.github/workflows/deploy.yml` menjalankan `npm ci` dan `npm run build` pada pull request dan push ke `main`. Deployment GitHub Pages hanya dijalankan dari `main`.

Sebelum rilis:

1. Atur `SITE_URL` untuk build lokal dan GitHub Actions.
2. Perbarui `public/CNAME` dan `public/robots.txt`.
3. Atur domain pada GitHub Pages dan DNS.
4. Pastikan repository variable atau default origin sudah sesuai.
5. Jalankan `npm ci` dan `npm run build`.
6. Jalankan `npm run preview` dan periksa halaman utama, artikel, pencarian, bahasa, dan halaman legal.
7. Periksa `git diff --check`, status Git, dan file yang akan di-commit.
8. Pastikan tidak ada token, kredensial, atau konfigurasi akun pemilik sebelumnya.
9. Merge/push ke `main`, lalu periksa job build dan deploy.

Rincian permission, trigger workflow, dan rollback ada pada [Deployment](DEPLOYMENT.md).

## 10. Checklist sebelum menyatakan template siap

- [ ] `SITE_URL` lokal dan CI menggunakan origin yang sama.
- [ ] `public/CNAME`, `public/robots.txt`, dan pengaturan GitHub Pages sudah sesuai.
- [ ] Nama, bio, sosial media, Play Store, logo, dan data JSON-LD sudah diganti.
- [ ] Judul/deskripsi situs Indonesia dan Inggris sudah ditulis ulang.
- [ ] Foto profil, OG image, favicon, ikon PWA, dan warna sudah diganti.
- [ ] Meta verifikasi Google lama sudah dihapus atau diganti.
- [ ] AdSense dan Giscus milik pemilik sebelumnya tidak aktif.
- [ ] Konten lama, artikel contoh, dan halaman legal sudah diaudit.
- [ ] Lisensi dan hak penggunaan seluruh aset sudah jelas.
- [ ] `npm ci`, `npm run test`, `npm run build`, dan preview lokal berhasil.
- [ ] Deployment GitHub Pages berhasil dan domain produksi sudah diverifikasi.

## 11. Batas cakupan saat ini

Panduan ini mendokumentasikan konfigurasi template yang tersedia setelah P5A dan P5B. Katalog dan implementasi Python Playground serta rangkaian skrip validasi build masih menjadi bagian dari source saat ini. Penghapusan atau penyederhanaan keduanya harus dilakukan sebagai pekerjaan terpisah agar route, runtime, helper Markdown, unit test, dan pipeline build tidak terputus secara tidak sengaja.