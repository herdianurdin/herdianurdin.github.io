# Python Challenge — Changelog

## 2026-12-23 — PC-RUNTIME-AUTO-001 local browser E2E

### Added

- Menambahkan automated browser E2E Playwright untuk halaman Python Challenge melalui production build dan `astro preview`.
- AUTO-01 menguji pemuatan Skulpt `1.2.0` serta standard library aktual, eksekusi source melalui editor UI, exact output, dialog hasil, dan persistence `completed` pada IndexedDB.
- AUTO-02 menguji kegagalan pemuatan script Skulpt, pesan runtime error, dan memastikan progres tidak berubah menjadi `completed`.
- Menambahkan instruksi script lokal `npm run test:e2e:python-challenge`; browser Chromium dipasang melalui `npx playwright install chromium`.

### Verification

- Hasil lokal yang dikonfirmasi pemilik proyek: **2/2 passed** pada satu run dan **6/6 passed** pada tiga pengulangan.
- Test memakai runtime aktual pada positive path, bukan mock Skulpt.
- Pada saat entri lokal ini dibuat, GitHub Actions belum diverifikasi; bukti dan hasil verifikasi CI dicatat pada entri penutupan terpisah di bagian akhir changelog.

## 2026-12-23 — PC-RUNTIME-AUTO-001 GitHub Actions workflow

### Added

- Menambahkan workflow CI terpisah `.github/workflows/python-challenge-e2e.yml`; workflow deployment GitHub Pages tidak diubah.
- Workflow berjalan pada push ke branch `feat/python-challenge` dan `main`, pull request menuju `main`, atau pemicu manual `workflow_dispatch`.
- Job memakai Node.js 24, instalasi reproducible dari `package-lock.json`, production build, Chromium dengan dependensi Linux, dan script E2E khusus Python Challenge.
- Playwright HTML report, screenshot, serta trace diunggah sebagai artifact dengan retensi 14 hari ketika file tersedia.

### Verification

- GitHub Actions run [Python Challenge Browser E2E #1](https://github.com/herdianurdin/herdianurdin.github.io/actions/runs/51185320637) berhasil pada push ke `feat/python-challenge`, commit `c186af0c172ee0eb1e626fd2de3e7cc6240586c9` (run ID `51185320637`). Seluruh langkah job, termasuk production build dan pemasangan Chromium, sukses.
- Playwright CI: **2 passed, 0 failed** pada Chromium/Ubuntu. AUTO-01 memuat Skulpt `1.2.0` dan standard library aktual serta memverifikasi output dan IndexedDB `completed`; AUTO-02 memverifikasi runtime error dan progress `in_progress` ketika script CDN diblokir. Artifact `python-challenge-playwright-51185320637-1` berhasil diunggah (197,938 bytes; retensi 14 hari). [Lihat artifact](https://github.com/herdianurdin/herdianurdin.github.io/actions/runs/51185320637/artifacts/17601212635).

## 2026-12-13 — PC-RUNTIME-INT-001 browser integration QA

### Verified

- Pemilik proyek mengonfirmasi browser memuat Skulpt 1.2.0 dan standard library aktual, menjalankan kode melalui editor dan tombol Run, memeriksa kesesuaian output, serta memastikan progress tersimpan sebagai `completed` di IndexedDB.
- Pada jalur kegagalan, CDN Skulpt diblokir; aplikasi menampilkan runtime error, challenge tidak dinyatakan selesai, dan tombol menuju challenge berikutnya tidak muncul.
- Seluruh pemeriksaan positif dan negatif di atas dikonfirmasi lulus oleh pemilik proyek pada 13 Desember 2026.

### Decision and scope

- Menutup `PC-RUNTIME-INT-001` sebagai Done untuk browser integration smoke QA yang dikonfirmasi pemilik proyek.
- Automated browser E2E test yang dapat dijalankan ulang dari repository/CI belum tersedia; tindak lanjut dipisahkan ke `PC-RUNTIME-AUTO-001` (P2).
- Penutupan ini terbatas pada smoke test integrasi browser untuk runtime, UI runner, dan persistence. Hasilnya tidak menyatakan seluruh 13 challenge telah diuji melalui UI end-to-end.
- Run ID atau URL GitHub Actions tidak dicatat karena tidak disertakan dalam konfirmasi pengujian.

Catatan ini merangkum perubahan yang sudah masuk ke branch. Rincian keputusan dan proses implementasi historis tetap disimpan dalam [development log archive](DEVELOPMENT-LOG-ARCHIVE.md).

## 2026-12-13 — PC-SEO-001 technical SEO verification

- Closed PC-SEO-001 after the owner-confirmed local build verification and live production SEO check.
- Local `npm run build` includes `npm run verify`: sitemap/canonical/hreflang, page metadata uniqueness, internal routes, and structured-data checks.
- Production verification: 54/54 sitemap URLs returned HTTP 200 and passed required metadata/canonical checks; 38/38 article pages had BlogPosting; 36/36 unique OG images were valid; unknown route returned HTTP 404; zero warnings and failures.
- Search Console indexing and organic search performance were not assessed; this remains a separate P2 follow-up (`PC-SEO-EXT-001`) and is not implied by crawler results.
## 2026-12-12 — PC-PERF-001 performance baseline

- Recorded three-sample catalog navigation measurements for cache-active and cache-disabled conditions (DOMContentLoaded, Load, and FCP).
- No source optimization was justified by the measured scenario; PC-PERF-001 was closed with an explicit scope limitation.
- Detail pages, mobile devices, editor readiness, and Skulpt cold/warm runtime measurements remain unmeasured and are tracked as P2 follow-up `PC-PERF-EXT-001`.
## 2026-12-12 — PC-RUNTIME-001 runtime reliability review

### Runtime reliability

- Closed PC-RUNTIME-001 after reviewing the shared Skulpt adapter, Python Challenge runner, runtime loader, automated tests, and owner-confirmed browser QA.
- Verified cancellation handling for pending `Sk.promise` suspensions: Stop does not resume the Python continuation after cancellation, while normal Promise completion remains supported.
- Recorded the remaining lack of automated end-to-end browser coverage using the actual pinned Skulpt CDN as a separate P2 follow-up (`PC-RUNTIME-INT-001`).

### QA status

- Owner-confirmed browser QA: per-case timeout, manual Stop on an infinite loop, Stop during `time.sleep()`, and CDN failure recovery.
- Output-cap behavior was previously confirmed on the shared Python Playground runtime; Python Challenge runner unit tests also cover `output_limit` classification.
- Owner-reported full test suite: 262 tests passed. See [AUDIT-RUNTIME-QA-2026-12-12.md](../../backlog/python-challenge/AUDIT-RUNTIME-QA-2026-12-12.md) for evidence boundaries and the closure decision.

## 2026-12-12 — PC-SEC-001 security and privacy review

### Added

- Added Indonesian and English notices explaining that Skulpt runs on the browser main thread without process isolation or a hard memory quota.
- Added Indonesian and English privacy notices explaining that IndexedDB records and JSON/ZIP backups are not encrypted by the application and should not contain sensitive credentials.

### Security and privacy decision

- PC-SEC-001 closed as Done with the two documented residual risks accepted for the current release. This is a scoped product-risk decision, not a claim that the runtime is a secure sandbox or that local data is encrypted.
- Manual QA report: [AUDIT-SEC-QA-2026-12-12.md](../../backlog/python-challenge/AUDIT-SEC-QA-2026-12-12.md).

### QA status

- Owner-reported regression suite: 262 tests passed; `npm run build` and `npm run preview` completed safely; bilingual notice display and responsive checks were confirmed safe.
- Import-result modal feedback remains a separate UX backlog candidate.

## 2026-12-13 — PC-CONTENT-001 content quality review

### Verified

- Reviewed all 13 challenge JSON files, bilingual statements/instructions, sequence, metadata, and 32 public test cases.
- The project-owner-run browser verifier used the pinned Skulpt 1.2.0 CDN assets and repository SRI values with reference solutions and source ZIP fixtures.
- All 32 test cases passed exact stdout and input-consumption checks: **32/32 PASS, 0 failed**.

### Decision

- Closed `PC-CONTENT-001` as Done within the review and reference-output verification scope.
- Deferred CQA-01 through CQA-05 as P2 follow-up `PC-CONTENT-REMED-001`.
- No challenge JSON, starter code, fixtures, expected outputs, or `challengeVersion` values were changed.

### Evidence boundary

- The verifier exercised actual Skulpt 1.2.0 in the browser, but used reference solutions; it was not a full end-to-end test of the Python Challenge UI, application runner/controller, persistence, or user-authored solutions.
- See [AUDIT-CONTENT-REVIEW-2026-12-13.md](../../backlog/python-challenge/AUDIT-CONTENT-REVIEW-2026-12-13.md).

## 2026-12-06 — Stage 7.4

**Checkpoint:** `e99e8c4ad8d21c995db3efa5c8f362062ee28fdd` (`feat(python-challenge): add sequential progression and result dialogs`).

### Added

- Progresi tantangan secara berurutan berdasarkan `order` dan pasangan `challengeId` + `challengeVersion`.
- Pemeriksaan prasyarat pada katalog dan halaman detail, termasuk akses langsung melalui URL.
- Tab filter belum selesai/selesai dengan hitungan dan pagination per filter.
- Dialog informasi eksekusi dan dialog hasil pengujian.

### Changed

- Kartu challenge menggunakan layout horizontal.
- Ringkasan pagination mobile dipisahkan dari tombol navigasi halaman.
- Modal hasil disederhanakan menjadi dua aksi sesuai hasil: `Tutup` + `Tantangan Berikutnya` atau `Tutup` + `Coba Lagi`.
- Tombol informasi ditempatkan sejajar dengan unduh solusi dan pemilih bahasa.

### Fixed

- Tantangan berikutnya hanya ditawarkan setelah hasil test lulus dan progres berhasil disimpan.
- Tombol `Coba Lagi` menutup dialog dan mengembalikan fokus ke editor; eksekusi ulang dilakukan secara manual oleh pengguna.

### QA status

Fitur Stage 7.4 sudah tercatat pada checkpoint branch di atas. Audit menyeluruh functional, accessibility, performance, SEO, dan content quality belum ditandai selesai; statusnya dikelola melalui `backlog/python-challenge/`.

## 2026-12-06 — PC-DATA-002 dan runtime Python 3

**Checkpoint implementasi:** `0813d0c5ffeb87b884addfcf4138c8e8b2cbb3e5` (`PC-DATA without update docs`).

### Changed

- Menghapus batas 512 KiB per solusi dari validasi snapshot, backup JSON, dan ekspor ZIP.
- Mempertahankan batas ekspor total: 10 MiB untuk backup JSON dan 50 MiB total source UTF-8 untuk ZIP.
- Menambahkan regression test parse/restore backup JSON dan ekspor ZIP untuk source UTF-8 di atas 512 KiB.
- Menetapkan mode `Skulpt.python3` secara eksplisit pada shared Python runtime adapter dan menolak runtime yang tidak menyediakan flag Python 3.

### Fixed

- Hasil penyimpanan source dibedakan dari hasil penyimpanan progres saat memulai attempt.
- Kegagalan menyimpan source tidak lagi disamarkan sebagai source tersimpan; progres masih dapat ditulis secara terpisah.
- Dialog hasil memberi peringatan dan menyediakan unduh `.py` ketika source gagal disimpan.
- Menambahkan simulasi kegagalan `saveSolution` yang hanya aktif pada development server melalui `?debugPythonChallengeSave=fail`.

### Data persistence contract

Rincian autosave, IndexedDB, ukuran, backup/restore, ZIP, serta QA ada di [Penyimpanan dan pemulihan data](DATA-AND-RECOVERY.md).

### QA status

Perubahan source dan regression test JSON/ZIP tercatat pada checkpoint di atas. Pemilik proyek mengonfirmasi pekerjaan autosave telah berhasil dilakukan dan patch tambahan untuk round-trip IndexedDB di atas 512 KiB telah diterapkan secara lokal. Hasil akhir test suite/build lokal harus dicatat berdasarkan output aktual; audit data-integrity yang lebih luas tetap terbuka.

## 2026-12-23 — PC-RUNTIME-AUTO-001 CI verification and closure

### Verified

- GitHub Actions run [Python Challenge Browser E2E #1](https://github.com/herdianurdin/herdianurdin.github.io/actions/runs/51185320637) pada branch `feat/python-challenge`, commit `c186af0c172ee0eb1e626fd2de3e7cc6240586c9`, berakhir dengan conclusion **success**.
- Production build dan seluruh langkah job berhasil; Playwright melaporkan **2 passed, 0 failed** pada Chromium/Ubuntu.
- AUTO-01 memuat Skulpt `1.2.0` dan standard library aktual, memverifikasi output serta progres `completed` pada IndexedDB. AUTO-02 memblokir script Skulpt dan memverifikasi runtime error serta progres `in_progress`.
- Artifact `python-challenge-playwright-51185320637-1` berhasil diunggah (197,938 bytes; retensi 14 hari). [Lihat artifact](https://github.com/herdianurdin/herdianurdin.github.io/actions/runs/51185320637/artifacts/17601212635).

### Decision and scope

- Menutup `PC-RUNTIME-AUTO-001` sebagai **Done** setelah verifikasi lokal (2/2 dan pengulangan 6/6) serta verifikasi GitHub Actions (2/2).
- Penutupan dibatasi pada dua skenario Python Challenge di Chromium pada Ubuntu; tidak menyatakan seluruh 13 challenge, browser lain, atau perangkat mobile nyata telah diuji end-to-end.
- Workflow E2E tetap terpisah dari workflow deployment GitHub Pages.
