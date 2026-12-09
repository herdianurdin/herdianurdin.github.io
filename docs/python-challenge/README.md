# Dokumentasi Python Challenge

Python Challenge adalah modul latihan Python yang terpisah dari Python Playground. Halaman Challenge menggunakan katalog soal, runner test case, progres local-first, backup/restore, dan alur pembukaan tantangan berurutan.

## Dokumentasi yang tersedia

- [Arsitektur aktif](ARCHITECTURE.md): alur build, route ID/EN, komponen browser, runner, runtime bersama, progres, dan batas keamanan.
- [Panduan authoring challenge](AUTHORING-GUIDE.md): kontrak field JSON, aturan ID/order/version, penulisan stdin/expected output, dan checklist membuat challenge baru.
- [Standar penulisan test case](TEST-CASE-AUTHORING.md): desain cakupan, fixture stdin, exact output, edge case, batas runner, dan checklist review.
- [Penyimpanan dan pemulihan data](DATA-AND-RECOVERY.md): kontrak IndexedDB, autosave, status source/progres, batas ekspor, backup, restore, dan simulasi kegagalan development.
- [Development log archive](DEVELOPMENT-LOG-ARCHIVE.md): spesifikasi awal, keputusan, dan catatan setiap tahap implementasi. Ini arsip historis, bukan daftar pekerjaan aktif.
- [QA history](QA-HISTORY.md): hasil tindak lanjut pengujian Stage 6. Angkanya tidak mewakili kondisi Stage 7.4.
- [Changelog](CHANGELOG.md): ringkasan perubahan fitur yang sudah masuk ke branch.

## Sumber implementasi

| Area | Lokasi source |
|---|---|
| Schema content collection | `src/config/challenges/python/schema.mjs`, `src/content.config.ts` |
| Data soal | `src/content/python-challenges/*.json` |
| Katalog dan halaman detail | `src/components/python-challenge/` |
| Route ID/EN | `src/pages/challenges/python/`, `src/pages/en/challenges/python/` |
| Runner dan runtime loader | `src/scripts/python-challenge/runner*.mjs`, `runtime-loader.mjs` |
| Progres dan IndexedDB | `src/scripts/python-challenge/storage/` |
| Backup dan ekspor | `src/scripts/python-challenge/backup.mjs`, `portability-controller.mjs`, `download.mjs` |
| Pengujian | `tests/python-challenge-*.test.mjs` |

Source code, schema runtime, dan test merupakan sumber kebenaran ketika dokumen berbeda dari implementasi.

## Dokumentasi berikutnya

Peta arsitektur aktif, panduan authoring challenge, dan standar test case telah direview dan tersedia sebagai dokumentasi pemeliharaan. Kontrak penyimpanan/portabilitas data dijelaskan terpisah pada [Penyimpanan dan Pemulihan Data](DATA-AND-RECOVERY.md). Audit fungsional, data, dan runtime browser tetap dikelola melalui [backlog Python Challenge](../../backlog/python-challenge/README.md).
