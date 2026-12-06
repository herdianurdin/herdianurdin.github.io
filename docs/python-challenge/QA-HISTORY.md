# Python Challenge — QA Follow-up

> Arsip historis hasil tindak lanjut Stage 6 pada 5 Desember 2026. Angka test dan baseline di bawah hanya berlaku untuk checkpoint tersebut; dokumen ini bukan status QA Stage 7.4 atau hasil audit kualitas terkini. Lihat `backlog/python-challenge/` untuk pekerjaan audit aktif.

**Tanggal:** 5 Desember 2026
**Konteks:** tindak lanjut validasi lokal Stage 6
**Baseline source:** `feat/python-challenge` pada `755d0938a5d5b941e78bf588b69cf57e67a267b2`, ditambah patch Stage 6, import-fix, dan perbaikan Astro hints yang diterapkan lokal oleh pemilik proyek.

## Hasil verifikasi yang dilaporkan pemilik proyek

- `npm test`: 223/223 tes lulus setelah patch import-fix.
- `astro check`: 183 file, 0 errors, 0 warnings, dan 4 hints sebelum perbaikan stylesheet; setelah perbaikan stylesheet, 183 file, 0 errors, 0 warnings, dan 0 hints.
- Pengujian berikutnya: 222/223 tes lulus. Satu tes presentasi gagal karena masih mencari atribut inline `onload="this.media='all'"` yang sengaja dihapus untuk menghilangkan Astro hints.

## Keputusan dan tindak lanjut

- Pertahankan stylesheet CodeMirror/Dracula dengan `media="print"`, marker `data-activate-after-load`, dan fallback `<noscript>`.
- Script `is:inline` mengaktifkan stylesheet ke `media="all"` setelah event `load`, atau langsung bila `stylesheet.sheet` sudah tersedia.
- Perbarui tes presentasi agar memvalidasi mekanisme aktual tersebut pada Python Playground dan Python Challenge, bukan mengunci implementasi pada inline `onload` lama.
- Perubahan tes hanya menyelaraskan assertion dengan implementasi yang sudah lolos `astro check`; tidak mengubah runtime, editor, Skulpt, runner, atau perilaku penyimpanan.

## Verifikasi berikutnya

Jalankan:

```powershell
npm test
npx astro check
```

Target: semua tes lulus, 0 errors, 0 warnings, dan 0 hints.
