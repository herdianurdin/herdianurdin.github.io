# Python Challenge — Audit Follow-up

**Tanggal:** 6 Desember 2026  
**Branch:** `feat/python-challenge`  
**Checkpoint source:** `0813d0c5ffeb87b884addfcf4138c8e8b2cbb3e5`

Dokumen ini memperbarui status dua temuan pada [baseline audit awal](AUDIT-BASELINE-2026-12-06.md). Temuan dan kondisi awal pada baseline tetap dipertahankan sebagai catatan historis.

## PC-DATA-002 — Batas ukuran source

**Status:** Done pada source checkpoint `0813d0c`.

Perubahan:
- Batas 512 KiB per solusi dihapus dari validasi snapshot, backup JSON, dan ZIP.
- Record solusi tidak memiliki batas ukuran per item pada `validateSolutionRecord()`.
- Backup JSON tetap dibatasi 10 MiB untuk keseluruhan file UTF-8.
- ZIP tetap dibatasi 50 MiB untuk total byte source sebelum kompresi.
- Regression test pada checkpoint memverifikasi parse/restore backup JSON dan ekspor ZIP untuk source UTF-8 di atas 512 KiB.
- Patch lokal tambahan pada `tests/python-challenge-indexeddb.test.mjs` menambahkan round-trip source UTF-8 512 KiB + 2 byte melalui save, get, snapshot, dan import `replace`.

Batasan yang harus dipahami:
- Tidak adanya batas per solusi pada level aplikasi bukan berarti storage browser tanpa batas. IndexedDB tetap tunduk pada kuota dan kebijakan browser.
- Solusi yang tersimpan dapat melebihi kapasitas satu file ekspor. Dalam kondisi itu, backup JSON atau ZIP dapat ditolak sesuai batas total format.
- Jalur `.py` mengunduh isi editor saat ini; jalur JSON dan ZIP mengekspor snapshot solusi yang tersimpan di IndexedDB.

**Verifikasi yang tercatat:**
- Pemilik proyek mengonfirmasi pekerjaan autosave telah berhasil dilakukan.
- Patch regression test IndexedDB untuk source di atas 512 KiB telah diterapkan pada working tree lokal.
- Hasil eksekusi ulang `npm test`, `npx astro check`, dan `npm run build` belum dicatat pada dokumen ini. Jangan menganggap patch test lokal telah lulus sebelum output aktual diperiksa.

## PC-RUNTIME-002 — Mode bahasa Skulpt

**Status:** Done pada source checkpoint `0813d0c`.

Shared adapter `src/scripts/playground/adapters/python/skulpt-python-runtime-adapter.mjs` sekarang mengirim `__future__: Skulpt.python3` ke `Skulpt.configure()`. Pemeriksaan kompatibilitas runtime juga menolak Skulpt yang tidak menyediakan flag Python 3. Perubahan berlaku untuk Python Playground dan Python Challenge karena keduanya menggunakan adapter yang sama.

Dokumentasi kontrak mode Python 3 berada di `docs/python-playground/PYTHON-ADAPTERS.md`. Smoke test browser dengan Skulpt 1.2.0 aktual tetap bagian dari audit runtime `PC-RUNTIME-001`; test mock adapter tidak membuktikan eksekusi CDN di browser.

## Pekerjaan audit yang tetap terbuka

- `PC-DATA-001`: audit data-integrity menyeluruh, termasuk kegagalan storage native, reload/autosave tertunda, backup/restore, merge/replace, dan kuota browser.
- `PC-RUNTIME-001`: smoke test runtime Skulpt aktual, timeout, Stop, input, isolasi test case, dan kegagalan CDN.
- `PC-FUNC-001`: matriks navigasi katalog/detail, filter, pagination, progression, dan route ID/EN.
- Audit accessibility, performance, SEO, dan content quality tetap mengikuti backlog domain masing-masing.
