# Backlog Python Challenge

Backlog ini mencatat pekerjaan setelah Stage 7.4. Implementasi fitur utama sudah berada pada checkpoint branch, tetapi belum ada bukti audit menyeluruh yang membenarkan status production-ready.

## Paket pekerjaan

- [Dokumentasi](DOCUMENTATION.md): arsitektur aktif, schema, panduan authoring, dan test case.
- [Functional QA](FUNCTIONAL-QA.md): alur pengguna, runner, progres, dan data integrity.
- [Accessibility](ACCESSIBILITY.md): keyboard, dialog, screen reader, fokus, kontras, dan responsive zoom.
- [Performance](PERFORMANCE.md): initial load, runtime, editor, dan pengukuran yang dapat diulang.
- [SEO](SEO.md): katalog dan halaman detail ID/EN.
- [Content quality](CONTENT-QUALITY.md): review 13 soal dan kurikulum tantangan.
- [Security & privacy](SECURITY-PRIVACY.md): batas eksekusi client-side dan risiko data lokal.
- [Baseline audit](AUDIT-BASELINE-2026-12-06.md): temuan awal audit statis, batas verifikasi, dan tindak lanjut.

## Aturan

- Satu temuan konkret menjadi satu item backlog dengan ID, severity/prioritas, bukti, cara reproduksi, dan acceptance criteria.
- Jangan menyebut temuan sebagai bug sebelum dapat direproduksi atau didukung data.
- Jangan menggunakan satu hasil Lighthouse sebagai representasi semua perangkat atau kondisi jaringan.
- Perubahan dilakukan setelah baseline audit disimpan agar dampaknya dapat dibandingkan.
- Sumber kebenaran implementasi tetap berada pada source code dan test di `src/` serta `tests/`.

Roadmap induk: [backlog/ROADMAP.md](../ROADMAP.md).
