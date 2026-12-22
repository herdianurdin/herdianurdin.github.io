# Roadmap dan Prioritas

**Baseline dokumentasi:** branch `feat/python-challenge`, commit `0813d0c5ffeb87b884addfcf4138c8e8b2cbb3e5` (6 Desember 2026). Patch regression test IndexedDB untuk source di atas 512 KiB diterapkan pada working tree lokal setelah commit ini.

Roadmap ini adalah urutan kerja yang disepakati untuk meningkatkan tata kelola dan kualitas Python Challenge. Status hanya berubah setelah pekerjaan benar-benar diverifikasi.

## Tahap A — Documentation & backlog foundation

| ID | Pekerjaan | Prioritas | Status |
|---|---|---:|---|
| DOC-001 | Restrukturisasi dokumentasi berdasarkan domain dan perbaiki seluruh link | P0 | In Progress |
| PC-DOC-001 | Dokumentasikan arsitektur aktif dan batas antar modul Challenge/Playground | P0 | Done |
| PC-DOC-002 | Dokumentasikan schema JSON dan panduan authoring challenge | P0 | Done |
| PC-DOC-003 | Tetapkan standar pembuatan dan review test case | P0 | Done |

## Tahap B — Functional and data-integrity audit

| ID | Pekerjaan | Prioritas | Status |
|---|---|---:|---|
| PC-FUNC-001 | Audit alur katalog, runner, sequential unlock, dan navigasi | P0 | Done |
| PC-DATA-001 | Audit IndexedDB, autosave, completion, backup/restore, dan konflik import | P0 | Done |
| PC-DATA-002 | Samakan kebijakan ukuran source antara penyimpanan dan jalur ekspor | P1 | Done |
| PC-RUNTIME-001 | Audit perilaku Skulpt aktual di browser, timeout, stop, dan isolasi test case | P0 | Done |
| PC-RUNTIME-INT-001 | Verifikasi integrasi browser aktual Python Challenge dengan Skulpt 1.2.0 (smoke test positif dan negatif) | P2 | Done |
| PC-RUNTIME-AUTO-001 | Tambahkan automated browser E2E test yang dapat dijalankan ulang di CI dengan Skulpt 1.2.0 aktual | P2 | In Progress |
| PC-RUNTIME-002 | Tetapkan mode bahasa Skulpt secara eksplisit untuk runtime Python | P1 | Done |

## Tahap C — Quality audits

| ID | Pekerjaan | Prioritas | Status |
|---|---|---:|---|
| PC-A11Y-001 | Audit aksesibilitas keyboard, dialog, screen reader, kontras, dan zoom | P0 | Done |
| PC-PERF-001 | Bangun baseline awal performa katalog pada kondisi yang diuji | P1 | Done |
| PC-PERF-EXT-001 | Lengkapi baseline halaman detail, perangkat mobile, editor, dan runtime cold/warm | P2 | Todo |
| PC-SEO-001 | Audit SEO katalog dan seluruh detail challenge ID/EN | P1 | Done |
| PC-SEO-EXT-001 | Evaluasi coverage indeksasi dan performa pencarian melalui Search Console bila tersedia | P2 | Todo |
| PC-CONTENT-001 | Review kualitas, urutan, tingkat kesulitan, dan konsistensi 13 challenge | P1 | Done |
| PC-CONTENT-REMED-001 | Remediasi temuan editorial kualitas konten CQA-01 sampai CQA-05 | P2 | Todo |
| PC-SEC-001 | Review batas keamanan runtime client-side dan privasi data lokal | P1 | Done |

## Tahap D — Remediation and release readiness

| ID | Pekerjaan | Prioritas | Status |
|---|---|---:|---|
| PC-FIX-001 | Perbaiki temuan P0/P1 berdasarkan bukti audit | P0/P1 | Todo |
| PC-RELEASE-001 | Jalankan regression suite, Astro check, production build, dan QA browser final | P0 | Todo |
| PC-RELEASE-002 | Perbarui dokumentasi/changelog dan tetapkan status rilis | P1 | Todo |

## Gate antar tahap

- Tahap A harus menyediakan peta dokumentasi dan backlog yang tidak saling tumpang tindih.
- Tahap B harus menghasilkan daftar reproduksi dan hasil uji; jangan mulai optimasi atau perubahan arsitektur besar sebelum defect data/runner dipahami.
- Tahap C harus menghasilkan baseline dan daftar temuan dengan severity, bukan angka tunggal tanpa konteks.
- Tahap D hanya dapat ditutup setelah semua temuan P0 ditangani atau memiliki keputusan eksplisit untuk tidak diperbaiki.

Lihat detail acceptance criteria di file backlog domain Python Challenge. Item dapat dipecah lebih kecil bila audit menemukan masalah spesifik.
