# Deployment ke GitHub Pages

## 1. Ringkasan

Repository dipublikasikan ke GitHub Pages menggunakan workflow `.github/workflows/deploy.yml`. Build Astro menghasilkan static files di `dist/`, lalu artifact Pages diunggah dan dipublikasikan oleh job deploy.

Domain publik: `https://herdianurdin.my.id`.

## 2. Trigger

Workflow berjalan pada:

- `pull_request` ke branch `main`: menjalankan test, validasi konten, pemeriksaan tipe Astro, build, dan verifikasi hasil build. Workflow **tidak** mengunggah artifact Pages dan **tidak** melakukan deployment.
- `push` ke branch `main`: menjalankan pipeline penuh, mengunggah artifact Pages, lalu melakukan deployment. Push yang hanya mengubah `README.md`, `LICENSE.md`, atau file di `docs/` tidak memicu workflow.
- `workflow_dispatch`: menjalankan pipeline secara manual. Deployment hanya dilakukan bila workflow dijalankan pada branch `main`.

Pada trigger `push`, filter `paths-ignore` mengecualikan `README.md`, `LICENSE.md`, dan `docs/**`. Filter ini hanya melewati workflow jika seluruh file yang berubah termasuk pola tersebut. Jika satu commit juga mengubah file di luar pola itu—misalnya kode, konfigurasi, aset, atau konten di `src/content/`—workflow tetap berjalan. Filter ini tidak diterapkan pada `pull_request` atau `workflow_dispatch`: pull request ke `main` tetap menjalankan pemeriksaan, sedangkan pemicu manual tetap tersedia.

Pull request dipakai sebagai gerbang pemeriksaan sebelum perubahan digabungkan ke `main`. Workflow tidak menggunakan event `pull_request_target`, sehingga tidak menjalankan kode PR dengan konteks privilege dari event tersebut.

## 3. Urutan job

### Build dan validasi

1. `actions/checkout` v7.0.1 — `3d3c42e5aac5ba805825da76410c181273ba90b1`.
2. `actions/setup-node` v7.1.0 — `949feb2413d6458794dcd2491c4babbbce0c15c1`, dengan Node `24` dan npm cache.
3. `npm ci` memasang dependency dari `package-lock.json`.
4. `npm run build` menjalankan pipeline proyek:
   - `npm run validate`, yang mencakup unit test (`npm run test`), validasi relasi konten, dan tautan artikel;
   - `astro check` untuk diagnostic Astro/TypeScript;
   - `astro build` untuk membuat static site;
   - `npm run verify` untuk memeriksa SEO, metadata, route links, structured data, image assets, dan on-page hasil build.
5. Artifact `dist/` diunggah melalui `actions/upload-pages-artifact` hanya pada push ke `main` atau manual run dari `main`. Pull request hanya menjalankan pemeriksaan dan build.

### Deploy

- Job deploy menunggu job build melalui `needs: build`.
- Job deploy hanya berjalan untuk event selain `pull_request` dengan ref `refs/heads/main`.
- Memakai environment `github-pages`.
- Menjalankan `actions/deploy-pages` v5.0.1 — `368f82528645a54fb793d4d04e342629a3f51346`.

## 4. Permission

Workflow memakai default `permissions: {}`.

- Build job: `contents: read`.
- Deploy job: `pages: write`, `id-token: write`.
- Step checkout memakai `persist-credentials: false` karena proses build tidak membutuhkan GitHub token setelah source diambil.

Jangan menaikkan izin global tanpa kebutuhan. Izin deploy hanya diperlukan pada job yang mengunggah deployment Pages menggunakan OIDC.

## 5. Concurrency

Concurrency group memakai workflow dan ref:

```yaml
concurrency:
  group: ${{ github.workflow }}-${{ github.ref }}
  cancel-in-progress: true
```

Ini memisahkan proses antar-ref sehingga run branch pengembangan tidak membatalkan run dari branch lain.

## 6. Syarat repository

- `package.json` dan `package-lock.json` berada di root.
- `package-lock.json` harus tracked di Git karena `npm ci` dan npm cache bergantung padanya.
- GitHub Pages source dan environment `github-pages` dikonfigurasi di repository settings.
- Domain disimpan melalui `public/CNAME`/konfigurasi Pages yang sesuai.
- Artifact build harus menyertakan file `dist/` yang dihasilkan `npm run build`.

## 7. Rilis

Sebelum merge/push ke `main`:

1. `npm ci`.
2. `npm audit`.
3. `npm run build`.
4. `npm run preview` dan lakukan QA manual.
5. Periksa `git diff --check` dan staged file.
6. Pastikan tidak ada `node_modules`, `dist`, `.env`, atau file lokal rahasia.
7. Pastikan pemeriksaan workflow untuk pull request ke `main` lulus.
8. Merge/push ke `main`.
9. Pantau workflow build dan deploy.
10. Periksa situs produksi, Network, console, sitemap, RSS, dan fungsi utama.

## 8. Rollback

Jika deployment menghasilkan masalah:

1. Identifikasi commit yang menyebabkan regresi.
2. Revert commit tersebut melalui Git, bukan mengedit file hasil build di GitHub Pages.
3. Push revert ke `main`.
4. Pantau workflow sampai deployment rollback selesai.
5. Verifikasi ulang production.

Jangan menghapus artifact atau memodifikasi branch secara force-push sebagai rollback normal.

## 9. Pembaruan GitHub Actions

Workflow mengunci empat GitHub Actions ke full commit SHA yang diverifikasi, dengan komentar versi rilis di setiap baris `uses`. SHA membuat referensi action immutable; tag seperti `@v7` atau `@v5` dapat dipindahkan.

Dependabot memeriksa pembaruan npm dan GitHub Actions setiap minggu melalui `.github/dependabot.yml`. Tinjau perubahan SHA, catatan rilis, perubahan permission, dan kompatibilitas Node sebelum menerima pembaruan. Jangan mengganti SHA dengan tag mayor hanya agar workflow terlihat lebih ringkas.

## 10. Batasan security headers GitHub Pages

GitHub Pages tidak menyediakan konfigurasi untuk menambahkan custom HTTP response headers seperti `Content-Security-Policy`, `Strict-Transport-Security`, `X-Frame-Options`, atau `Cross-Origin-Opener-Policy`. File `_headers` dan `.htaccess` bukan mekanisme konfigurasi GitHub Pages.

Jangan menambahkan file konfigurasi header yang tidak didukung atau meta tag yang memberi kesan bahwa seluruh header keamanan sudah aktif. CSP melalui elemen `<meta http-equiv="Content-Security-Policy">` hanya merupakan pengganti sebagian: kebijakan `frame-ancestors` tidak berlaku melalui meta, dan mode report-only tidak dapat dikirim melalui meta. Jika kebijakan header HTTP menjadi persyaratan, gunakan CDN/proxy atau hosting yang mendukung pengaturan response header, lalu verifikasi header pada respons produksi.
