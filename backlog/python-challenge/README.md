# Backlog Python Challenge

Backlog ini mencatat pekerjaan lanjutan setelah Stage 7.4. Audit dilakukan per domain dengan status berdasarkan bukti source, automated tests, dan QA manual. Penutupan audit individual tidak otomatis menyatakan seluruh proyek production-ready.

Temuan `PC-DATA-002` (ketidaksesuaian batas 512 KiB per solusi) dan `PC-RUNTIME-002` (mode bahasa Skulpt implisit) telah diselesaikan pada checkpoint `0813d0c`. Audit `PC-DATA-001`, `PC-RUNTIME-001`, `PC-A11Y-001`, dan `PC-SEC-001` telah ditutup berdasarkan hasil verifikasi masing-masing. Tindak lanjut automated browser integration test Skulpt aktual tetap dicatat terpisah sebagai `PC-RUNTIME-INT-001` dengan prioritas P2.

Audit `PC-CONTENT-001` ditutup pada 13 Desember 2026 setelah review 13 challenge dan verifikasi 32/32 test case pada Skulpt 1.2.0 aktual. Lima rekomendasi editorial P2 tidak diubah otomatis dan dipisahkan ke `PC-CONTENT-REMED-001`.

## Status PC-RUNTIME-INT-001

**Done — 13 Desember 2026.** Pengujian browser positif dan negatif dengan Skulpt 1.2.0 aktual telah dikonfirmasi lulus oleh pemilik proyek. Rincian hasil dan batas bukti: [audit penutupan](AUDIT-RUNTIME-INT-2026-12-13.md).
## Paket pekerjaan

- [Dokumentasi](DOCUMENTATION.md): arsitektur aktif, schema, panduan authoring, dan test case.
- [Functional QA](FUNCTIONAL-QA.md): alur pengguna, runner, progres, dan data integrity.
- [Accessibility](ACCESSIBILITY.md): keyboard, dialog, screen reader, fokus, kontras, dan responsive zoom.
- [Performance](PERFORMANCE.md): initial load, runtime, editor, dan pengukuran yang dapat diulang.
- [SEO](SEO.md): katalog dan halaman detail ID/EN.
- [Content quality](CONTENT-QUALITY.md): review 13 soal dan kurikulum tantangan.
- [Security & privacy](SECURITY-PRIVACY.md): batas eksekusi client-side dan risiko data lokal.
- [Audit keamanan statis](AUDIT-SEC-2026-12-11.md): threat model, batas runtime client-side, dan privasi data lokal.
- [Audit QA keamanan & privasi](AUDIT-SEC-QA-2026-12-12.md): hasil pengujian browser dan keputusan penerimaan risiko residual.
- [Baseline audit](AUDIT-BASELINE-2026-12-06.md): temuan awal audit statis, batas verifikasi, dan tindak lanjut.
- [Audit follow-up](AUDIT-FOLLOWUP-2026-12-06.md): resolusi PC-DATA-002 dan PC-RUNTIME-002 pada checkpoint 6 Desember 2026.
- [Audit data integrity](AUDIT-DATA-2026-12-09.md): temuan awal PC-DATA-001 pada autosave, backup/restore, dan konflik import.
- [Audit aksesibilitas](AUDIT-A11Y-2026-12-10.md): hasil review source dan QA manual PC-A11Y-001.
- [Audit runtime QA dan penutupan](AUDIT-RUNTIME-QA-2026-12-12.md): hasil browser, regression test, batas bukti, dan tindak lanjut integration test Skulpt aktual.
- [Audit SEO](AUDIT-SEO-2026-12-11.md): review route ID/EN, metadata, canonical, hreflang, sitemap, dan pemeriksaan live PC-SEO-001.
- [Audit performa](AUDIT-PERF-2026-12-11.md): review statis, metodologi, dan matriks baseline PC-PERF-001.
- [Audit kualitas konten](AUDIT-CONTENT-2026-12-11.md): review statis 13 challenge dan tindak lanjut PC-CONTENT-001.

- [Audit lanjutan kualitas konten](AUDIT-CONTENT-REVIEW-2026-12-13.md): review 13 challenge dan hasil 32/32 test case pada Skulpt 1.2.0 aktual.
## Aturan

- Satu temuan konkret menjadi satu item backlog dengan ID, severity/prioritas, bukti, cara reproduksi, dan acceptance criteria.
- Jangan menyebut temuan sebagai bug sebelum dapat direproduksi atau didukung data.
- Jangan menggunakan satu hasil Lighthouse sebagai representasi semua perangkat atau kondisi jaringan.
- Perubahan dilakukan setelah baseline audit disimpan agar dampaknya dapat dibandingkan.
- Sumber kebenaran implementasi tetap berada pada source code dan test di `src/` serta `tests/`.

Roadmap induk: [backlog/ROADMAP.md](../ROADMAP.md).
