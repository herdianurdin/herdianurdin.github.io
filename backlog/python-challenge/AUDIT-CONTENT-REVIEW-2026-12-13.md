# Audit lanjutan kualitas konten Python Challenge — 13 Desember 2026

**Tanggal:** 13 Desember 2026  
**Status:** Done — review 13 challenge dan verifikasi seluruh 32 test case pada Skulpt 1.2.0 telah selesai. Lima temuan editorial ditunda sebagai tindak lanjut P2.  
**Sumber data:** 13 file JSON dalam `python-challenge-source.zip` yang diberikan pemilik proyek pada 13 Desember 2026.  
**Target:** branch `feat/python-challenge`.

## 1. Ringkasan keputusan

Audit `PC-CONTENT-001` ditutup setelah review statis 13 challenge, pemeriksaan solusi referensi, dan verifikasi browser menggunakan Skulpt 1.2.0 yang dipin dengan URL serta SRI yang sama dengan konfigurasi repository.

| Indikator | Hasil |
|---|---:|
| Challenge direview | 13/13 |
| Test case publik | 32 |
| Solusi referensi cocok dengan expected output pada Python lokal | 32/32 |
| Verifikasi browser dengan Skulpt 1.2.0 aktual | 32/32 PASS |
| Test case gagal pada verifier Skulpt | 0 |
| Temuan P0/P1 yang terbukti | 0 |
| Temuan editorial P2 yang ditunda | 5 |

Hasil Skulpt di atas berasal dari output verifikasi browser yang dijalankan dan dilaporkan pemilik proyek pada 13 Desember 2026. Semua 32 pasangan challenge/test case ditampilkan berstatus `PASS`, dengan ringkasan `32/32 passed; 0 failed`.

## 2. Cakupan dan urutan materi

Review mencakup 13 file JSON, schema aktif, test content, panduan authoring, dan standar penulisan test case. Urutan materi yang diperiksa tetap koheren:

1. Output literal (`py-basic-001`).
2. Input, integer, variabel, dan aritmetika (`py-basic-002` sampai `py-basic-006`).
3. Kondisi dan perbandingan (`py-basic-007` sampai `py-basic-010`).
4. Loop numerik dan iterasi string (`py-basic-011` sampai `py-basic-013`).

Tidak ditemukan masalah P0/P1 dalam struktur, urutan, difficulty, identitas, bilingual copy, atau test case yang tersedia. Catatan editorial yang ditemukan tetap P2 dan tidak memerlukan perubahan konten otomatis untuk menutup audit review.

## 3. Bukti verifikasi Skulpt 1.2.0

Verifier browser menggunakan dua aset Skulpt `1.2.0` dari jsDelivr dengan nilai Subresource Integrity yang sama seperti `src/config/integrations/python-playground.ts`. Verifier mengatur mode Python 3, fixture `stdin`, `execLimit` 10 detik dan `yieldLimit` 25 ms; setiap solusi referensi dijalankan dan stdout dibandingkan secara exact dengan `expectedOutput`. Jumlah input yang dikonsumsi juga diperiksa.

| Challenge | Jumlah test | Hasil |
|---|---:|---:|
| `py-basic-001` | 1 | 1/1 PASS |
| `py-basic-002` | 2 | 2/2 PASS |
| `py-basic-003` | 2 | 2/2 PASS |
| `py-basic-004` | 2 | 2/2 PASS |
| `py-basic-005` | 2 | 2/2 PASS |
| `py-basic-006` | 3 | 3/3 PASS |
| `py-basic-007` | 3 | 3/3 PASS |
| `py-basic-008` | 3 | 3/3 PASS |
| `py-basic-009` | 3 | 3/3 PASS |
| `py-basic-010` | 3 | 3/3 PASS |
| `py-basic-011` | 3 | 3/3 PASS |
| `py-basic-012` | 2 | 2/2 PASS |
| `py-basic-013` | 3 | 3/3 PASS |
| **Total** | **32** | **32/32 PASS** |

### Batas bukti

Verifikasi ini menggunakan solusi referensi untuk menjalankan fixture pada interpreter Skulpt 1.2.0 aktual. Hasilnya membuktikan bahwa solusi acuan, input fixture, dan expected output kompatibel pada runtime yang diuji. Verifier tersebut bukan end-to-end test halaman Python Challenge: ia tidak menguji seluruh UI, `runner-controller`, penyimpanan progres, dialog hasil, maupun source yang ditulis pengguna. Cakupan tersebut ditangani oleh audit functional, runtime, accessibility, dan security yang terpisah.

## 4. Temuan editorial yang ditunda — P2

Kelima temuan berikut dipindahkan ke `PC-CONTENT-REMED-001`. Tidak ada perubahan JSON atau kenaikan `challengeVersion` sebagai bagian dari penutupan audit ini.

### CQA-01 — Domain dimensi persegi panjang belum tegas

**Challenge:** `py-basic-003` dan `py-basic-005`.  
**Rekomendasi:** bila maksud materi adalah ukuran sisi, perjelas menjadi bilangan bulat positif pada problem statement ID/EN. Jangan menambahkan validasi input negatif kecuali itu memang tujuan latihan. Tinjau dampak semantik dan `challengeVersion` sebelum perubahan.

### CQA-02 — Instruksi belum menyebut kondisi dua bilangan sama

**Challenge:** `py-basic-009`.  
**Rekomendasi:** instruksi dapat menyebut bahwa bila kedua nilai sama, tampilkan nilai tersebut satu kali. Problem statement sudah memuat aturan ini; perubahan hanya menyelaraskan instruksi dengan kontrak yang telah ada.

### CQA-03 — Tag input/output belum lengkap

**Challenge:** `py-basic-012`.  
**Rekomendasi:** pertimbangkan menambahkan tag `input-output` karena soal membaca integer sebelum menampilkan tabel. Perubahan metadata saja tidak mengubah perilaku penilaian.

### CQA-04 — Variasi tanda bilangan belum merata

**Challenge:** `py-basic-002`, `py-basic-007`, dan `py-basic-012`.  
**Rekomendasi:** `002` sudah memiliki kasus campuran negatif/positif; tambahan nol atau dua bilangan negatif merupakan perluasan cakupan, bukan koreksi hasil yang salah. Pertimbangkan kasus bilangan negatif untuk `007` dan `012` karena deskripsi saat ini menyebut integer tanpa membatasi tanda. Perubahan cakupan test perlu mengikuti kebijakan `challengeVersion`.

### CQA-05 — Istilah bilingual untuk domain bilangan pada konversi waktu

**Challenge:** `py-basic-006`.  
**Rekomendasi:** samakan istilah Indonesia `bilangan bulat` dan Inggris `whole number` agar domain yang dimaksud eksplisit, misalnya `bilangan bulat tidak negatif` / `non-negative integer`. Jangan menambahkan validasi runtime hanya karena perbaikan editorial ini.

## 5. Keputusan penutupan

- `PC-CONTENT-001` ditetapkan **Done**: review 13/13 challenge selesai dan seluruh 32 test case telah diverifikasi pada Skulpt 1.2.0 aktual menggunakan solusi referensi.
- `CQA-01` sampai `CQA-05` tidak dinyatakan sudah diperbaiki. Semuanya menjadi item tindak lanjut P2 pada `PC-CONTENT-REMED-001`.
- Tidak ada file JSON challenge, starter code, fixture, expected output, atau `challengeVersion` yang diubah.
- Setiap remediation berikutnya harus ditinjau pemilik materi terlebih dahulu. Perubahan domain input, instruksi, atau test coverage harus mempertimbangkan versioning sesuai `AUTHORING-GUIDE.md`.

Penutupan ini menyatakan audit review selesai dalam batas bukti yang dicatat; bukan pernyataan bahwa semua rekomendasi editorial sudah diterapkan.

## 6. Referensi

- [Audit awal kualitas konten — 11 Desember 2026](AUDIT-CONTENT-2026-12-11.md)
- `src/content/python-challenges/*.json`
- `src/config/challenges/python/schema.mjs`
- `src/config/integrations/python-playground.ts`
- `tests/python-challenge-content.test.mjs`
- `docs/python-challenge/AUTHORING-GUIDE.md`
- `docs/python-challenge/TEST-CASE-AUTHORING.md`
- `src/scripts/python-challenge/runner.mjs`
- `src/scripts/playground/adapters/python/skulpt-python-runtime-adapter.mjs`
