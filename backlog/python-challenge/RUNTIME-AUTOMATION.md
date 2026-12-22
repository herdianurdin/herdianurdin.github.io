# Backlog Automated Browser Testing — PC-RUNTIME-AUTO-001

**Status:** In Progress
**Prioritas:** P2
**Target:** branch `feat/python-challenge`

## 1. Latar belakang

Browser integration smoke QA dengan Skulpt `1.2.0` aktual telah dikonfirmasi lulus oleh pemilik proyek dan ditutup sebagai `PC-RUNTIME-INT-001`. Namun, pemeriksaan tree repository menunjukkan belum ada test browser E2E khusus maupun workflow CI yang dapat menjalankan ulang skenario tersebut secara otomatis.

Item ini memisahkan keberhasilan QA browser yang sudah dikonfirmasi dari kebutuhan otomasi regresi yang dapat diulang oleh kontributor dan CI.

## 2. Tujuan

Menyediakan automated browser E2E test yang menjalankan halaman Python Challenge sebenarnya, memuat Skulpt `1.2.0` dan standard library aktual sesuai konfigurasi URL/SRI repository, memakai UI editor dan tombol Run, lalu memverifikasi hasil runtime dan persistence.

## 3. Cakupan minimum

| ID | Skenario | Acceptance criteria |
|---|---|---|
| AUTO-01 | Positive path | Browser membuka challenge pertama, memuat Skulpt dan standard library aktual, menjalankan source melalui editor dan tombol Run, memeriksa exact output, serta memastikan record IndexedDB berstatus `completed`. |
| AUTO-02 | CDN failure path | Test memblokir request Skulpt, lalu memastikan UI menampilkan runtime error, challenge tidak disimpan sebagai completed, dan tombol menuju challenge berikutnya tidak muncul. |
| AUTO-03 | Reproducibility | Test dapat dijalankan dari instruksi lokal dan dari workflow GitHub Actions pada branch/PR yang relevan. |
| AUTO-04 | Evidence quality | Versi browser tooling dipin; kegagalan setup tidak boleh membuat test diam-diam berstatus skipped dalam CI; hasil dan batas cakupan dicatat. |

## 4. Batas dan prinsip implementasi

- Gunakan browser automation tool yang sesuai dengan ekosistem Node/Astro repository; evaluasi dependency yang ada sebelum menambah paket.
- Jalankan terhadap production build melalui `astro preview` atau cara setara yang benar-benar menyajikan hasil build.
- Positive path harus memuat runtime aktual dari asset Skulpt yang dipin. Jangan mengganti `window.Sk` dengan mock pada test ini.
- Isolasi state antar test menggunakan browser context/profile terpisah dan bersihkan IndexedDB yang dibuat test.
- Catat bahwa CDN eksternal merupakan dependency jaringan. Bedakan kegagalan jaringan/CDN dari kegagalan aplikasi.
- Jangan mengubah challenge JSON, `challengeVersion`, runtime, atau production workflow deploy kecuali dibutuhkan dan disetujui melalui audit perubahan tersendiri.

## 5. Definition of Done

1. Test source dan workflow CI ditambahkan ke repository.
2. Test lokal berjalan dengan instruksi yang terdokumentasi.
3. AUTO-01 sampai AUTO-04 lulus pada minimal satu run workflow yang dapat diakses di GitHub.
4. Test tidak bergantung pada mock runtime pada positive path.
5. Changelog, roadmap, dan dokumentasi diperbarui dengan hasil aktual; status hanya menjadi Done setelah bukti run tersedia.

## 6. Progress implementasi — 23 Desember 2026

### Implemented and verified locally

- Menambahkan konfigurasi Playwright Test dengan versi dependency dipin ke `@playwright/test@1.66.0`, browser Chromium, dan server uji `astro preview` terhadap production build.
- Menambahkan `e2e/python-challenge/runtime.spec.ts` dengan dua skenario: AUTO-01 positive path dan AUTO-02 CDN failure path.
- AUTO-01 menggunakan editor UI sebenarnya, memuat asset Skulpt `1.2.0` dan standard library aktual, memeriksa output, hasil dialog, serta record IndexedDB `completed`.
- AUTO-02 memblokir request script Skulpt dan memeriksa runtime error, status progress `in_progress`, serta tidak adanya penanda selesai maupun tombol tantangan berikutnya.
- Perbaikan helper input CodeMirror menggunakan interaksi keyboard melalui UI, bukan mengakses properti internal editor.
- Hasil lokal yang dikonfirmasi pemilik proyek: **2/2 passed** pada run biasa dan **6/6 passed** menggunakan `--repeat-each=3`.

### Remaining work / evidence boundary

- AUTO-01 dan AUTO-02 telah lulus di lingkungan lokal; hasil ini belum membuktikan workflow GitHub Actions.
- AUTO-03 masih terbuka sampai workflow CI dijalankan dan hasil run dapat diperiksa.
- AUTO-04 sebagian terpenuhi melalui dependency yang dipin, preflight CDN yang gagal secara eksplisit (tanpa skip), dan output/trace Playwright lokal. Pengumpulan artifact serta bukti CI masih perlu diverifikasi.
- Karena CI dan seluruh acceptance criteria belum diverifikasi, `PC-RUNTIME-AUTO-001` tetap **In Progress**, bukan Done.

### GitHub Actions workflow — ditambahkan 23 Desember 2026

- Workflow terpisah tersedia di `.github/workflows/python-challenge-e2e.yml`; workflow deployment `.github/workflows/deploy.yml` tidak diubah.
- Trigger: push ke `feat/python-challenge` atau `main`, pull request menuju `main`, dan `workflow_dispatch`.
- Job menjalankan `npm ci`, `npm run build`, memasang Chromium beserta dependensi Linux, lalu menjalankan `npm run test:e2e:python-challenge`.
- HTML report dan hasil/trace Playwright diunggah sebagai artifact dengan retensi 14 hari jika tersedia.
- **Belum diverifikasi:** workflow baru belum memiliki hasil run GitHub Actions yang diperiksa. AUTO-03 tetap terbuka; AUTO-04 baru dapat dinilai penuh setelah artifact dan hasil run diverifikasi.

## 7. Referensi

- [Browser integration QA yang sudah ditutup](AUDIT-RUNTIME-INT-2026-12-13.md)
- [Audit runtime QA](AUDIT-RUNTIME-QA-2026-12-12.md)
- [Konfigurasi asset runtime](../../src/config/integrations/python-playground.ts)
- [Runtime loader](../../src/scripts/python-challenge/runtime-loader.mjs)
- [Python Challenge runner](../../src/scripts/python-challenge/runner-controller.mjs)
