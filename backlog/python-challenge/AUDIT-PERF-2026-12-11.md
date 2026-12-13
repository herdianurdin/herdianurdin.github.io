# Audit Awal Performa Python Challenge — PC-PERF-001

**Tanggal audit:** 11 Desember 2026
**Status:** Done — baseline awal katalog telah ditutup dengan scope terbatas; pengukuran detail/mobile/editor/runtime dipisahkan ke PC-PERF-EXT-001.
**Branch:** `feat/python-challenge`
**Source checkpoint:** `faf1cdccdf3f90e15c405686f49df5ed1d279ee9` (`docs(python-challenge): close accessibility audit`).

## 1. Tujuan dan batas audit

Audit ini memisahkan biaya halaman awal, kesiapan editor, pemuatan runtime Python, dan eksekusi test case. Tujuannya bukan mengejar satu skor Lighthouse, melainkan memperoleh baseline yang dapat diulang dan menghubungkan rekomendasi optimasi dengan bukti.

Review source tidak dapat menghasilkan angka waktu muat, transfer size aktual, LCP/CLS, waktu parse/evaluate JavaScript, atau responsivitas perangkat. Semua angka tersebut tetap harus dikumpulkan dari build production dan browser yang dicatat.

## 2. Peta jalur pemuatan yang ditemukan

### 2.1 Katalog

- `PythonChallengeCatalogPage.astro` merender data collection ke HTML. Kartu challenge dibentuk dari seluruh entry; konfigurasi page size bernilai 9 dan `catalog-view-controller.mjs` mengelola tampilan halaman di sisi client.
- `python-challenge-catalog.js` menginisialisasi katalog progres dan portabilitas. Progress controller membuka IndexedDB dan membaca record progres secara asynchronous.
- Katalog tidak menginisialisasi CodeMirror atau Skulpt. Ukur request awal katalog secara terpisah dari halaman detail.

### 2.2 Halaman detail dan kesiapan editor

- `PlaygroundLayout.astro` mengimpor stylesheet global serta font Inter (400/700/900) dan Fira Code (400/700). Ukuran transfer font aktual bergantung pada CSS hasil build, glyph yang digunakan, cache, dan browser.
- `PythonChallengeDetailPage.astro` mendeklarasikan CodeMirror base CSS dan tema Dracula sebagai stylesheet dengan `media="print"`, lalu mengaktifkan `media="all"` ketika stylesheet tersedia. Waktu request dan aktivasi harus dibuktikan melalui Network waterfall; deklarasi ini saja tidak membuktikan bahwa request tertunda.
- `python-challenge-editor.js` memulai `mountEditor()` saat DOM siap. Jalur editor menunggu `persistence.initialize()` dan `initializePythonChallengeAccess()` sebelum `ensureCodeMirror()`.
- `ensureCodeMirror()` memuat CodeMirror core lalu Python mode secara berurutan. Setelah adapter berhasil dipasang, halaman mengirim event `python-challenge:editor-ready` dan mengubah `data-editor-state` menjadi `ready`.
- Karena itu, waktu editor siap merupakan gabungan beberapa tahap: boot script halaman, pembukaan/rehydration IndexedDB, pemeriksaan akses challenge, unduh/parse CodeMirror core dan mode Python, serta pemasangan editor. Jangan menyimpulkan waktu siap hanya dari durasi request CDN.

### 2.3 Runtime dan eksekusi

- Skulpt tidak dimuat oleh jalur inisialisasi editor. `runner-controller.mjs` memanggil `loadSkulptRuntimeAssets()` ketika pengguna menjalankan test.
- `runtime-loader.mjs` memuat Skulpt core kemudian standard library secara berurutan. Promise per URL disimpan dalam `scriptPromises`, sehingga pemuatan berikutnya dalam dokumen yang sama memakai Promise yang sudah selesai.
- Runner membuat runtime untuk satu suite, kemudian memanggil `runtime.execute()` untuk setiap test case secara berurutan. Dengan demikian, ukur cold run (termasuk setup dan pemuatan runtime) secara terpisah dari run hangat pada halaman yang sama.
- Batas runtime saat ini mencakup 10 detik per eksekusi, 30 detik per suite, dan maksimum 20 test case. Batas ini bukan target performa; catat apakah test selesai normal, timeout, atau dibatalkan.

### 2.4 Alat ukuran build yang tersedia

- `npm run report:build-size` menjalankan `scripts/report-build-size.mjs` untuk folder `dist`.
- Script tersebut menghitung agregat HTML dan aset CSS/JS yang direferensikan di seluruh situs, bukan transfer size satu halaman. Komentar dan output script juga menyatakan bahwa script CDN yang disisipkan dinamis dan runtime import graph yang tidak direferensikan dari HTML tidak termasuk dalam total JS.
- Gunakan laporan ini sebagai konteks ukuran build global, bukan sebagai bukti ukuran awal katalog/detail atau ukuran CodeMirror/Skulpt.

## 3. Area pengukuran / hipotesis awal

Semua butir di bawah adalah hal yang perlu diukur, bukan defect yang sudah terbukti.

| ID | Area | Bukti source | Pengukuran yang diperlukan | Status |
|---|---|---|---|---|
| PERF-01 | Katalog initial load | Seluruh challenge dirender ke HTML; page size client 9; progres di-hydrate dari IndexedDB. | Ukuran dokumen, request awal, FCP/LCP, DOMContentLoaded, waktu sampai progres tampil, dan long task. | Pending |
| PERF-02 | Detail initial load | Layout global, font, stylesheet halaman, serta script editor/download. | Ukuran dokumen dan aset lokal per halaman; FCP/LCP/CLS; request font dan CSS; main-thread activity. | Pending |
| PERF-03 | Editor readiness | Inisialisasi storage/access mendahului CodeMirror; core dan Python mode dimuat berurutan. | Waktu navigasi sampai `.CodeMirror` tersedia; durasi IndexedDB/access; ukuran/transfer dan timing tiap aset CodeMirror. | Pending |
| PERF-04 | Skulpt cold start | Runtime core dan standard library baru dimuat saat Run pertama dan dimuat berurutan. | Waktu klik Run sampai runtime siap/hasil pertama; transfer size dan timing kedua aset; parse/evaluate serta long task. | Pending |
| PERF-05 | Skulpt warm run | Promise aset disimpan per URL selama dokumen hidup. | Bandingkan run pertama dan run kedua pada halaman yang sama; pisahkan waktu setup dari eksekusi test. | Pending |
| PERF-06 | Eksekusi per test case | Test case dieksekusi berurutan dalam satu suite. | Durasi setiap case, total suite, jumlah case, output, dan status akhir. | Pending |
| PERF-07 | Stabilitas visual dan interaksi | Editor dan stylesheet runtime menjadi siap setelah proses asynchronous. | CLS, perubahan ukuran editor/panel, long task, input delay/respons tombol selama run. | Pending |
| PERF-08 | Variasi lingkungan | Kinerja dipengaruhi perangkat, browser, cache, jaringan, dan CPU. | Ulangi pada desktop dan perangkat mobile fisik; catat konfigurasi serta median/rentang. | Pending |

Tidak ada severity bug yang ditetapkan pada tahap review statis. Prioritas remediation baru diputuskan setelah pengukuran.

## 4. Protokol baseline yang dapat diulang

### 4.1 Build dan server

Jalankan dari root repository:

```powershell
npm run build
npm run report:build-size
npm run preview -- --host 127.0.0.1
```

Gunakan production preview, bukan dev server, untuk baseline utama. Pastikan build selesai tanpa error. Simpan output `report:build-size`; ingat bahwa angka tersebut merupakan agregat situs dan tidak mencakup aset CDN yang dimuat dinamis.

### 4.2 Catat lingkungan

Untuk setiap sesi catat:

- commit/build yang diuji dan URL (production preview atau deployment; jangan campur hasil keduanya);
- OS, perangkat fisik atau emulasi, browser dan versi;
- viewport/resolusi, CPU throttling, network throttling, dan apakah DevTools terbuka;
- status cache (cold/cache disabled atau warm), serta apakah IndexedDB berisi progres yang sama;
- tanggal/waktu pengujian dan jumlah pengulangan.

Mulai dengan desktop tanpa throttling sebagai kondisi utama. Ulangi di perangkat mobile fisik. Sesi tambahan dengan CPU 4× slowdown dan Slow 4G boleh digunakan sebagai stress scenario, tetapi jangan digabung dengan hasil kondisi utama.

### 4.3 Pengukuran halaman katalog dan detail

1. Buka DevTools Network, aktifkan `Disable cache`, lalu kosongkan daftar request. Jangan menghapus site data/IndexedDB pada pengujian cold cache kecuali tujuan pengujian memang storage kosong.
2. Hard reload halaman katalog `/challenges/python/`. Catat Document size/transfer, jumlah request, total transferred, request CSS/JS/font, TTFB, FCP, DOMContentLoaded, Load, dan LCP dari Performance panel.
3. Ulangi lima kali dengan kondisi yang sama. Laporkan median dan rentang min–maks; jangan hanya mengambil satu pengukuran.
4. Lakukan hal yang sama pada halaman detail challenge pertama yang dapat diakses. Catat secara terpisah stylesheet CodeMirror, tema, script editor, font, dan aset lokal.
5. Ulangi dengan cache aktif untuk kondisi warm. Jangan mencampur cold dan warm cache pada satu tabel.

Untuk mencatat nilai navigasi yang tersedia dari Console setelah halaman selesai dimuat, jalankan:

```javascript
(() => {
  const nav = performance.getEntriesByType("navigation")[0];
  const paints = performance.getEntriesByType("paint");
  const fcp = paints.find((entry) => entry.name === "first-contentful-paint");
  const rows = nav ? [
    ["TTFB", nav.responseStart - nav.startTime],
    ["DOM interactive", nav.domInteractive - nav.startTime],
    ["DOMContentLoaded", nav.domContentLoadedEventEnd - nav.startTime],
    ["Load event end", nav.loadEventEnd - nav.startTime],
    ["FCP", fcp?.startTime ?? null],
  ] : [];
  console.table(rows.map(([metric, ms]) => ({ metric, ms: ms === null ? "n/a" : Number(ms.toFixed(1)) })));
  console.log("Editor state:", document.querySelector("[data-python-challenge-editor]")?.dataset.editorState ?? "catalog/no editor");
})();
```

Gunakan Performance panel untuk LCP, CLS, long tasks, dan urutan main-thread. FCP dari snippet di atas hanya satu metrik; tidak menggantikan trace.

### 4.4 Pengukuran runtime pada halaman detail

1. Buka DevTools Network dengan `Disable cache` aktif, kosongkan log, lalu jalankan challenge yang sama. Catat waktu klik Run sampai hasil dialog, transfer size/durasi `skulpt.min.js` dan `skulpt-stdlib.js`, serta aktivitas CPU.
2. Jalankan challenge yang sama sekali lagi tanpa reload halaman. Ini adalah kondisi warm pada dokumen yang sama; catat waktu klik Run sampai hasil dan pastikan request runtime tidak diunduh ulang.
3. Untuk menghitung total dan tiap case, jalankan snippet diagnostik di bawah setelah editor siap, lalu jalankan challenge. Snippet hanya berjalan di tab tersebut dan tidak mengubah repository.
4. Ulangi lima pasang cold/warm yang terkontrol. Catat jumlah test case, hasil, waktu total, dan variasi. Gunakan challenge yang sama pada seluruh pengulangan.

```javascript
(() => {
  const root = document.querySelector("[data-python-challenge-page]");
  const runButton = root?.querySelector("[data-run-all-tests]");
  const resultDialog = document.querySelector("[data-challenge-result-dialog]");
  const cases = [...(root?.querySelectorAll("[data-test-case]") ?? [])];
  if (!root || !runButton || !resultDialog || cases.length === 0) {
    console.warn("Buka halaman detail challenge yang dapat dijalankan terlebih dahulu.");
    return;
  }

  let active = null;
  const terminal = new Set(["passed", "wrong_output", "runtime_error", "input_exhausted", "timeout", "output_limit", "cancelled", "skipped"]);
  const observer = new MutationObserver(() => {
    if (!active) return;
    for (const [index, item] of cases.entries()) {
      const status = item.querySelector("[data-test-status]")?.dataset.state;
      if (status === "running" && active.caseStarted[index] === undefined) {
        active.caseStarted[index] = performance.now();
      } else if (terminal.has(status) && active.caseStarted[index] !== undefined && active.caseEnded[index] === undefined) {
        active.caseEnded[index] = performance.now();
        active.caseRows.push({
          case: index + 1,
          status,
          durationMs: Number((active.caseEnded[index] - active.caseStarted[index]).toFixed(1)),
        });
      }
    }
    if (resultDialog.open && !active.finished) {
      active.finished = true;
      const totalMs = performance.now() - active.started;
      console.log("Python Challenge run:", { totalMs: Number(totalMs.toFixed(1)), cases: active.caseRows.length });
      console.table(active.caseRows);
      active = null;
    }
  });

  observer.observe(root, { subtree: true, attributes: true, attributeFilter: ["data-state", "disabled"] });
  observer.observe(resultDialog, { attributes: true, attributeFilter: ["open"] });
  document.addEventListener("click", (event) => {
    if (event.target instanceof Element && event.target.closest("[data-run-all-tests]") === runButton && !active) {
      active = { started: performance.now(), caseStarted: {}, caseEnded: {}, caseRows: [], finished: false };
      console.info("Run timing started. Jalankan sekali dan tunggu dialog hasil.");
    }
  }, true);
  console.info("Instrumentation siap. Klik Run sekali; hasil total dan durasi test case akan tampil di Console.");
})();
```

Jika sebuah case tidak memiliki pasangan status `running` dan status terminal yang teramati, jangan mengarang durasinya. Gunakan total suite dari pengukuran manual dan catat keterbatasannya.

### 4.5 Aturan interpretasi

- Pisahkan production preview dan deployment publik karena latensi server/CDN berbeda.
- Pisahkan cold cache, warm cache setelah reload, dan warm run pada halaman yang sama.
- Catat transfer size dan resource size; jangan menjumlahkan keduanya sebagai angka yang sama.
- Jangan menganggap emulasi mobile sebagai pengganti perangkat mobile fisik.
- Jangan menyimpulkan performa dari satu skor Lighthouse. Gunakan Network waterfall, Performance trace, Web Vitals yang relevan, dan pengulangan.
- Jangan mengoptimasi atau mengubah urutan load sebelum data menunjukkan biaya yang dominan dan trade-off-nya jelas.

## 5. Hasil baseline yang tersedia

### 5.1 Pengukuran navigasi katalog

Pengukuran berikut berasal dari tiga sampel yang dilaporkan pemilik proyek untuk masing-masing kondisi cache. Rincian perangkat, browser, viewport, jaringan, serta commit/build yang diuji tidak tercatat pada laporan ini.

| Metrik | Cache aktif: median (rentang) | Sampel cache aktif (ms) | Cache nonaktif: median (rentang) | Sampel cache nonaktif (ms) |
|---|---:|---:|---:|---:|
| DOMContentLoaded | 120.6 (120.5–133.5) | 133.5, 120.5, 120.6 | 150.4 (138.8–180.3) | 138.8, 180.3, 150.4 |
| Load event | 130.5 (128.7–147.1) | 147.1, 128.7, 130.5 | 162.3 (153.3–194.3) | 153.3, 194.3, 162.3 |
| First Contentful Paint | 132 (116–144) | 144, 132, 116 | 124 (116–132) | 124, 116, 132 |

Nilai tersebut hanya menggambarkan navigasi katalog pada kondisi pengujian yang dilaporkan. Istilah cache aktif/nonaktif dipertahankan sesuai laporan pengujian; data ini tidak digunakan untuk menyimpulkan seluruh perbedaan cold cache dan warm cache pada semua aset.

### 5.2 Pengukuran yang belum tersedia

- TTFB, LCP, CLS, long task, dan transfer size per halaman.
- Halaman detail challenge, termasuk perbedaan ID/EN.
- Waktu kesiapan editor dan request CodeMirror.
- Skulpt cold start, warm run, dan durasi setiap test case.
- Perangkat mobile fisik serta kondisi CPU/network throttling.
- Metadata lingkungan (perangkat, OS, browser, viewport, jaringan, commit/build) untuk sampel katalog.

`npm run report:build-size` menghasilkan agregat ukuran build seluruh situs; angka agregat tersebut tidak dapat dipakai sebagai transfer size halaman katalog/detail atau ukuran CDN runtime. Gunakan pengukuran halaman khusus pada tindak lanjut bila keputusan optimasi memerlukannya.

## 6. Keputusan penutupan dengan scope terbatas

- Pengukuran yang tersedia mencakup navigasi katalog dan tiga sampel untuk setiap kondisi cache; median serta rentang dicatat pada bagian 5.
- Pada skenario yang terukur tidak muncul bukti masalah yang membutuhkan optimasi segera. Tidak ada perubahan source atau tuning performa yang direkomendasikan berdasarkan sampel ini.
- Atas keputusan pemilik proyek bahwa baseline awal tersebut sudah memadai untuk kebutuhan saat ini, `PC-PERF-001` ditutup untuk lingkup pengukuran katalog yang tersedia.
- Penutupan ini **bukan** klaim bahwa seluruh halaman, perangkat mobile, editor, runtime, atau semua kondisi jaringan sudah optimal. Area tersebut belum diukur dan dicatat sebagai tindak lanjut P2 `PC-PERF-EXT-001`.

## 7. Referensi source

- [Catalog page](../../src/components/python-challenge/PythonChallengeCatalogPage.astro)
- [Detail page](../../src/components/python-challenge/PythonChallengeDetailPage.astro)
- [Playground layout](../../src/layouts/PlaygroundLayout.astro)
- [Page editor integration](../../src/scripts/python-challenge-editor.js)
- [Catalog entry script](../../src/scripts/python-challenge-catalog.js)
- [Progress and IndexedDB initialization](../../src/scripts/python-challenge/progress-page-controller.mjs)
- [Runtime loader](../../src/scripts/python-challenge/runtime-loader.mjs)
- [Runner controller](../../src/scripts/python-challenge/runner-controller.mjs)
- [Runner loop](../../src/scripts/python-challenge/runner.mjs)
- [Pinned external runtime assets](../../src/config/integrations/python-playground.ts)
- [Build size report](../../scripts/report-build-size.mjs)
