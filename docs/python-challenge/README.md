# Dokumentasi Python Challenge

Python Challenge adalah modul latihan Python yang terpisah dari Python Playground. Halaman Challenge menggunakan katalog soal, runner test case, progres local-first, backup/restore, dan alur pembukaan tantangan berurutan.

## Dokumentasi yang tersedia

- [Development log archive](DEVELOPMENT-LOG-ARCHIVE.md): spesifikasi awal, keputusan, dan catatan setiap tahap implementasi. Ini arsip historis, bukan daftar pekerjaan aktif.
- [QA history](QA-HISTORY.md): hasil tindak lanjut pengujian Stage 6. Angkanya tidak mewakili kondisi Stage 7.4.
- [Changelog](CHANGELOG.md): ringkasan perubahan fitur yang sudah masuk ke branch.
- [Penyimpanan dan pemulihan data](DATA-AND-RECOVERY.md): kontrak IndexedDB, autosave, status source/progres, batas ekspor, backup, restore, dan simulasi kegagalan development.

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

Dokumen ini sekarang menjelaskan kontrak penyimpanan dan portabilitas data. Panduan arsitektur menyeluruh, schema konten, authoring challenge, standar test case, dan strategi QA masih menjadi pekerjaan backlog. Lihat [backlog Python Challenge](../../backlog/python-challenge/README.md).
