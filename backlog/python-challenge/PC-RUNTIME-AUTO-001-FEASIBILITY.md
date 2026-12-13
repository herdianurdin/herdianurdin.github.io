# Feasibility Review — PC-RUNTIME-AUTO-001

**Tanggal:** 13 Desember 2026
**Repository:** `herdianurdin/herdianurdin.github.io`
**Branch yang ditinjau:** `feat/python-challenge`
**Commit baseline:** `ceec2aa36f7e130f6618493a7572d73a949b33a4`
**Status review:** Selesai — layak diimplementasikan
**Status backlog:** Tetap `Todo / P2` sampai source test, dependency lockfile, workflow, dan satu run CI benar-benar tersedia.

## 1. Keputusan

**Rekomendasi: gunakan `@playwright/test` versi exact `1.66.0`, dengan Chromium saja pada tahap pertama.** Letakkan test di direktori terpisah `e2e/python-challenge/`, gunakan `playwright.config.ts`, jalankan situs hasil production build melalui `astro preview`, dan tambahkan workflow GitHub Actions khusus.

Jangan gunakan Playwright Library mentah dengan `node:test` untuk implementasi akhir. Playwright sendiri merekomendasikan Playwright Test untuk kebanyakan kebutuhan E2E karena menyediakan runner, fixture, isolation, assertion web-first, dan pelaporan yang dikelola.

## 2. Temuan kondisi repository

| Area | Kondisi pada baseline | Implikasi |
|---|---|---|
| Runtime Node | Workflow build sudah memakai Node.js 24 | Tidak perlu mengganti versi Node untuk E2E. |
| Test unit | `npm test` menjalankan `node --test tests/*.test.mjs` | Letakkan E2E di luar glob unit test agar `npm test` tetap ringan dan tidak memerlukan browser. |
| Dependency | Belum ada Playwright, Puppeteer, atau browser automation package di `package.json`/lockfile | Tooling E2E harus dipin dan dicatat di lockfile. |
| Astro | `astro.config.mjs` menggunakan `output: "static"` dan `trailingSlash: "always"` | E2E dapat menguji artefak hasil build melalui preview lokal, bukan dev server. |
| Preview | `package.json` menyediakan `npm run preview` (`astro preview --host`) | Dapat dipakai sebagai `webServer` Playwright sesudah build selesai. |
| CI yang ada | `.github/workflows/deploy.yml` menguji PR ke `main` dan push ke `main` | Tambahkan workflow QA terpisah; jangan mengubah job deploy. |
| Runtime Skulpt | Versi `1.2.0`, URL jsDelivr, dan SRI sudah dipin pada `src/config/integrations/python-playground.ts` | Test positif dapat memverifikasi aset aktual tanpa menyalin nilai konfigurasi ke test. |
| Runner UI | Detail halaman menyediakan `[data-python-challenge-page]`, `[data-python-challenge-editor]`, `[data-run-all-tests]`, `[data-test-case]`, `[data-test-status]`, `[data-test-actual]`, `[data-challenge-output]`, `[data-challenge-result-dialog]`, dan `[data-result-next]` | Ada selector berbasis atribut yang stabil; tidak perlu menambah selector test-only pada UI. |
| Data awal | Challenge pertama ber-slug `hello-python`, ID `py-basic-001`, versi `1` | Positive dan negative path dapat memakai halaman pertama tanpa prerequisite. |

Repository yang diperiksa pada commit baseline belum memiliki test E2E browser khusus atau workflow Playwright.

## 3. Kesesuaian Playwright

Dokumentasi resmi Playwright saat review menunjukkan rilis `1.66` pada release notes dan mendukung Node.js `22.x`, `24.x`, serta `26.x`. Jadi Node.js 24 yang telah dipakai repository sesuai dengan persyaratan saat ini.

Playwright Test lebih cocok daripada Playwright Library mentah: test masing-masing mendapat context/page terisolasi, assertion memiliki auto-wait, dan konfigurasi terpusat dapat mengatur browser, timeout, worker, trace, dan reporter.

Dokumentasi saat ini mencantumkan Windows 11+ (atau Windows Server 2019+/WSL) dan Ubuntu 22.04/24.04/26.04 sebagai lingkungan yang didukung. Untuk CI, pin runner ke `ubuntu-24.04`. Untuk pengembangan lokal, pastikan Windows memenuhi syarat; bila tidak, gunakan WSL2 atau jalankan suite melalui GitHub Actions.

Chromium saja sudah cukup untuk cakupan minimum ini. Menambahkan Firefox/WebKit sekarang menambah instalasi browser dan waktu CI tanpa requirement lintas-browser yang tercatat. Multi-browser dapat menjadi perluasan setelah smoke suite stabil.

## 4. Desain implementasi yang direkomendasikan

### 4.1 Struktur file

```text
playwright.config.ts
e2e/
  python-challenge/
    runtime.spec.ts
.github/
  workflows/
    python-challenge-e2e.yml
```

Tambahkan `@playwright/test` sebagai `devDependency` dengan versi exact `1.66.0`, kemudian regenerasi `package-lock.json` melalui npm. Jangan memasang versi `latest` pada CI dan jangan memasang paket sementara di luar dependency graph project: hal itu mengurangi reproduktibilitas lokal dan menyulitkan `npm ci`.

Tambahkan script terpisah:

```json
{
  "scripts": {
    "test:e2e:python-challenge": "playwright test --config=playwright.config.ts"
  }
}
```

`npm test` yang sudah ada tetap hanya menjalankan unit test Node.js. E2E dijalankan secara eksplisit dengan script tersendiri.

### 4.2 Server yang diuji

Alur yang disarankan:

1. CI menjalankan `npm ci`.
2. CI menjalankan `npm run build` satu kali, termasuk suite unit/validasi/Astro checks yang sudah menjadi bagian build.
3. Playwright `webServer` menjalankan `npx astro preview --host 127.0.0.1 --port 4321`.
4. Playwright membuka `http://127.0.0.1:4321/challenges/python/hello-python/`.
5. Server dihentikan otomatis sesudah test selesai.

Gunakan production build, bukan `astro dev`, agar pengujian memeriksa output yang mendekati artefak deployment. Hindari build kedua di dalam test command.

### 4.3 Skenario minimum

| ID | Jalur | Verifikasi |
|---|---|---|
| AUTO-01 | Positif | Halaman challenge pertama siap; editor CodeMirror atau fallback siap; browser memuat kedua aset Skulpt `1.2.0`; kode dijalankan melalui UI; output sama persis; satu record progress `py-basic-001` versi `1` tersimpan dengan `status: completed` dan `lastRunStatus: passed`. |
| AUTO-02 | Negatif | Intercept dan gagalkan request `skulpt.min.js`; jalankan dari UI; output menunjukkan `runtime_error`; record tidak `completed`; dialog hasil gagal; tombol `[data-result-next]` tidak terlihat. |
| AUTO-03 | Aset runtime | Positive path memastikan request utama dan standard library benar-benar berasal dari URL yang dipin dan mendapat HTTP 200; elemen script memiliki atribut SRI serta `crossOrigin="anonymous"`. |
| AUTO-04 | Isolasi | Setiap test berjalan pada browser context baru agar IndexedDB dan status progres tidak bocor dari test sebelumnya. |

Gunakan fixture `page`/`context` dari Playwright Test untuk memperoleh context terisolasi. Pada akhir setiap test context ditutup oleh fixture. Jika test membuka koneksi IndexedDB sendiri untuk membaca record, tutup koneksi database setelah pembacaan.

### 4.4 Konfigurasi CI

Workflow khusus sebaiknya:

- Dipicu pada `push` ke `feat/python-challenge` dan `main`, `pull_request` yang menargetkan kedua branch tersebut, serta `workflow_dispatch`.
- Menggunakan `permissions: contents: read`.
- Memakai action checkout dan setup-node yang sudah dipin di workflow project, serta Node.js 24.
- Menjalankan `npm ci`, `npm run build`, `npx playwright install --with-deps chromium`, kemudian `npm run test:e2e:python-challenge`.
- Menggunakan satu worker di CI, batas global test run, `forbidOnly`, dan trace `retain-on-failure`.
- Mengunggah report/trace sebagai artifact ketika test gagal, memakai action yang dipin ke commit SHA sesuai standar repository.
- Tidak mengubah workflow deployment GitHub Pages.

### 4.5 Kegagalan CDN dan diagnosis

Positive path memang harus mengakses CDN Skulpt aktual; tidak boleh mengganti `window.Sk` dengan mock atau mem-vendor file lokal untuk test ini. Karena itu, jsDelivr merupakan dependency jaringan eksternal.

Tambahkan preflight konektivitas untuk dua URL Skulpt yang dipin dan simpan diagnostic request/response browser. Bila preflight gagal, job harus menyatakan dengan jelas bahwa pengujian terhalang dependency eksternal dan gagal sebagai environmental failure; jangan menandai test `skipped` lalu menyebut job sukses.

Negative path berbeda: test secara sengaja memblokir request runtime untuk memastikan aplikasi bereaksi dengan aman. Kegagalan yang disengaja tersebut harus menjadi test PASS hanya bila seluruh assertion UI dan persistence terpenuhi.

## 5. Risiko dan mitigasi

| Risiko | Dampak | Mitigasi |
|---|---|---|
| CDN jsDelivr tidak dapat diakses dari runner | Positive path gagal sebelum menguji kode aplikasi | Preflight konektivitas, log request/response, kategori environmental failure yang eksplisit. |
| SRI atau versi asset berubah | Runtime tidak termuat | Jangan menyalin SRI ke test; baca konfigurasi/cek atribut script yang dibuat loader dan pastikan URL versi `1.2.0`. |
| IndexedDB state bocor antar test | Hasil tidak deterministik | Context Playwright terisolasi per test, baca record pada origin yang sama, tutup database reader. |
| Selector UI berubah | Test perlu diperbarui | Pakai data attributes yang sudah tersedia, jangan selector berdasarkan class styling. |
| CI makin lambat | Feedback lebih lambat | Jalankan Chromium saja, satu workflow khusus, browser install hanya satu engine. Tidak perlu cache browser pada tahap awal. |
| Tooling setup gagal tetapi test lolos/skip | False green | Test E2E wajib berjalan pada workflow khusus; tidak ada conditional skip di CI. |

## 6. Prioritas implementasi

1. **AUTO-DEP-001 — P0 untuk item ini:** tambahkan dependency exact `@playwright/test@1.66.0` dan perbarui `package-lock.json` menggunakan npm.
2. **AUTO-CONFIG-001 — P1:** buat konfigurasi Playwright dan script terpisah; atur Chromium, production preview, satu worker di CI, timeout dan trace.
3. **AUTO-TEST-001 — P1:** buat positive/negative E2E untuk UI, runtime aktual, output, IndexedDB, dan recovery kegagalan CDN.
4. **AUTO-CI-001 — P1:** buat workflow terpisah dengan Node 24, install browser, preflight CDN, test, serta artifact diagnostik.
5. **AUTO-DOC-001 — P1:** dokumentasikan command lokal, dependency/CDN, diagnosis environmental failure, dan evidence run.

## 7. Acceptance / Definition of Done

- [ ] `@playwright/test` dipin exact pada `package.json` dan `package-lock.json`.
- [ ] `npm ci` bersih menginstal dependency tanpa lockfile drift.
- [ ] `npm test` existing tetap berjalan tanpa memerlukan browser.
- [ ] Script E2E berjalan lokal setelah `npm run build` dan browser Chromium diinstal.
- [ ] AUTO-01 sampai AUTO-04 lulus pada hasil production build di Chromium.
- [ ] Workflow menjalankan E2E pada push/PR target branch dan tidak dapat diam-diam melewati test.
- [ ] Minimal satu run workflow GitHub Actions berhasil dan dapat dijadikan evidence.
- [ ] Report/trace tersedia untuk diagnosa kegagalan; environmental CDN failure dibedakan dari regression aplikasi.
- [ ] Source challenge, `challengeVersion`, runtime production, dan deploy workflow tidak berubah kecuali audit terpisah menyetujui perubahan tersebut.
- [ ] Roadmap, backlog, dan changelog baru menandai `PC-RUNTIME-AUTO-001` sebagai Done setelah semua bukti di atas terpenuhi.

## 8. Referensi sumber

- [Playwright installation and system requirements](https://playwright.dev/docs/intro)
- [Playwright release notes](https://playwright.dev/docs/release-notes)
- [Playwright Library vs Playwright Test](https://playwright.dev/docs/library)
- [Playwright CI guidance](https://playwright.dev/docs/ci)
- [Astro CLI — `astro preview`](https://docs.astro.build/en/reference/cli-reference/)
- Repository baseline: commit `ceec2aa36f7e130f6618493a7572d73a949b33a4`, branch `feat/python-challenge`.
