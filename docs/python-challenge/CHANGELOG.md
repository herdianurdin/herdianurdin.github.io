# Python Challenge — Changelog

Catatan ini merangkum perubahan yang sudah masuk ke branch. Rincian keputusan dan proses implementasi historis tetap disimpan dalam [development log archive](DEVELOPMENT-LOG-ARCHIVE.md).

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
