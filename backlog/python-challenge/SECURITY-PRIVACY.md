# Backlog Review Keamanan dan Privasi Python Challenge

### [PC-SEC-001] Review batas keamanan runtime client-side dan data lokal
- **Status:** Done
- **Prioritas:** P1
- **Tujuan:** memastikan batas kepercayaan, eksekusi kode, dan penyimpanan pengguna dijelaskan dan tidak menimbulkan klaim keamanan yang keliru.
- **Cakupan minimum:**
  - threat model Skulpt di browser dan seluruh test case yang tersedia di client;
  - batas timeout dan cooperative cancellation, termasuk operasi blocking yang tidak dapat dihentikan seketika;
  - penggunaan SRI/version-pinned CDN, kegagalan pemuatan runtime, dan kebijakan resource;
  - output/user content dirender sebagai teks, bukan HTML yang dieksekusi;
  - data IndexedDB terikat origin/profile, backup yang diunduh pengguna, dan paparan data terhadap JavaScript pada origin yang sama;
  - tidak ada token, password, kredensial, atau klaim anti-cheat/validasi server-side.
- **Acceptance criteria:** threat model tertulis; batas produk disampaikan secara akurat; tidak ada rahasia disimpan; setiap risiko memiliki mitigasi proporsional atau keputusan penerimaan risiko.
- **Bukti:** review source/configuration, skenario uji relevan, dan catatan keputusan risiko.
- **Keputusan risiko (12 Desember 2026):** Pemilik proyek menerima dua risiko residual untuk versi Python Challenge saat ini: runtime berjalan pada main thread tanpa isolasi proses/batas memori keras, serta data IndexedDB dan file backup tidak dienkripsi oleh aplikasi.
- **Mitigasi dan batas keputusan:** Pemberitahuan keamanan dan privasi ID/EN telah ditambahkan pada dialog informasi. Pengguna diberi tahu agar tidak memasukkan password, token, kredensial, atau data sensitif. Penerimaan ini bukan klaim bahwa runtime merupakan sandbox terisolasi atau bahwa data telah dienkripsi; evaluasi isolasi runtime dan enkripsi tetap dapat menjadi pekerjaan arsitektur tersendiri.
- **Verifikasi penutupan:** 262 test dilaporkan lulus; `npm run build` dan `npm run preview` dikonfirmasi berjalan aman; QA browser untuk pemberitahuan ID/EN, desktop, mobile, dan zoom 200% dikonfirmasi aman. Hasil QA manual tercatat pada `AUDIT-SEC-QA-2026-12-12.md`.
