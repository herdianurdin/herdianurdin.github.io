# Backlog Audit Fungsional Python Challenge

Catatan review statis terbaru: [PC-FUNC-001 — Audit Fungsional 9 Desember 2026](AUDIT-FUNC-2026-12-09.md). Dua temuan UI P2 tercatat; verifikasi browser dan remediation masih terbuka.

### [PC-FUNC-001] Audit alur pengguna dan navigasi challenge
- **Status:** Done
- **Prioritas:** P0
- **Tujuan:** membuktikan alur utama berjalan konsisten pada katalog dan detail.
- **Cakupan minimum:**
  - filter belum selesai/selesai, hitungan, pagination, reset halaman saat filter berubah;
  - 13 challenge: kartu, urutan, status terkunci/terbuka, dan navigasi next;
  - ID/EN, language switch, route langsung, refresh, Back/Forward;
  - kondisi progres kosong, progres parsial, challenge selesai non-kontigu, dan versi challenge berubah.
- **Acceptance criteria:** semua skenario memiliki expected/actual; tidak ada jalur UI yang melewati prasyarat; keyboard/mouse menghasilkan outcome yang sama.
- **Bukti:** test automated yang relevan dan matriks QA browser.

**Temuan statis:** `PC-FUNC-001-F01` (tombol Run aktif sebelum listener runner terpasang) dan `PC-FUNC-001-F02` (empat tag belum dilokalkan pada halaman detail). Detail bukti, dampak, dan reproduksi ada pada dokumen audit.

### [PC-DATA-001] Audit penyimpanan dan portabilitas progres
- **Status:** Done
- **Prioritas:** P0
- **Tujuan:** memastikan progres/solusi tidak dinyatakan tersimpan sebelum transaksi berhasil.
- **Cakupan minimum:** IndexedDB unavailable, open/transaction/write failure, quota/access error, autosave/flush, reload, backup export/import, merge/replace, malformed/future version, serta solusi dengan ukuran batas.
- **Acceptance criteria:** status UI sesuai hasil repository; kegagalan tidak menghapus/menimpa data valid; import preview dan strategi merge deterministik; next challenge hanya muncul setelah completion tersimpan.
- **Bukti:** unit/integration test repository dan QA browser dengan storage normal serta simulasi kegagalan.

### [PC-RUNTIME-001] Audit runtime Skulpt pada browser aktual
- **Status:** In Progress
- **Prioritas:** P0
- **Tujuan:** memverifikasi runtime sesungguhnya, bukan hanya mock adapter.
- **Cakupan minimum:** multi-case isolation, input(), output matching, syntax/runtime error, timeout per case, suite deadline, Stop pada loop/input, operasi blocking, output cap, dan kegagalan CDN.
- **Acceptance criteria:** perilaku aktual didokumentasikan; batas cooperative cancellation dinyatakan secara jujur; browser tetap responsif; test case berikutnya tidak tercemar state sebelumnya.
- **Bukti:** matriks browser dan hasil test dengan versi Skulpt yang dipin.
