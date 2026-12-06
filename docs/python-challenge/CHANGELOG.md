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
