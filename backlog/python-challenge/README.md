# Backlog Python Challenge

Backlog ini mencatat pekerjaan setelah Stage 7.4. Implementasi utama dan dua temuan spesifik pada baseline awal sudah ditindaklanjuti, tetapi belum ada bukti audit menyeluruh yang membenarkan status production-ready.

Temuan `PC-DATA-002` (ketidaksesuaian batas 512 KiB per solusi) dan `PC-RUNTIME-002` (mode bahasa Skulpt implisit) ditandai selesai pada source checkpoint `0813d0c`. Penutupan temuan tersebut tidak menutup audit yang lebih luas: `PC-DATA-001` dan `PC-RUNTIME-001` tetap terbuka sampai seluruh acceptance criteria serta QA browser dipenuhi.

## Paket pekerjaan

- [Dokumentasi](DOCUMENTATION.md): arsitektur aktif, schema, panduan authoring, dan test case.
- [Functional QA](FUNCTIONAL-QA.md): alur pengguna, runner, progres, dan data integrity.
- [Accessibility](ACCESSIBILITY.md): keyboard, dialog, screen reader, fokus, kontras, dan responsive zoom.
- [Performance](PERFORMANCE.md): initial load, runtime, editor, dan pengukuran yang dapat diulang.
- [SEO](SEO.md): katalog dan halaman detail ID/EN.
- [Content quality](CONTENT-QUALITY.md): review 13 soal dan kurikulum tantangan.
- [Security & privacy](SECURITY-PRIVACY.md): batas eksekusi client-side dan risiko data lokal.
- [Baseline audit](AUDIT-BASELINE-2026-12-06.md): temuan awal audit statis, batas verifikasi, dan tindak lanjut.
- [Audit follow-up](AUDIT-FOLLOWUP-2026-12-06.md): resolusi PC-DATA-002 dan PC-RUNTIME-002 pada checkpoint 6 Desember 2026.
- [Audit data integrity](AUDIT-DATA-2026-12-09.md): temuan awal PC-DATA-001 pada autosave, backup/restore, dan konflik import.
- [Audit aksesibilitas](AUDIT-A11Y-2026-12-10.md): hasil review source dan QA manual PC-A11Y-001.

## Aturan

- Satu temuan konkret menjadi satu item backlog dengan ID, severity/prioritas, bukti, cara reproduksi, dan acceptance criteria.
- Jangan menyebut temuan sebagai bug sebelum dapat direproduksi atau didukung data.
- Jangan menggunakan satu hasil Lighthouse sebagai representasi semua perangkat atau kondisi jaringan.
- Perubahan dilakukan setelah baseline audit disimpan agar dampaknya dapat dibandingkan.
- Sumber kebenaran implementasi tetap berada pada source code dan test di `src/` serta `tests/`.

Roadmap induk: [backlog/ROADMAP.md](../ROADMAP.md).
