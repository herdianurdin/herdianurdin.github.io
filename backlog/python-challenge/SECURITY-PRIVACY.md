# Backlog Review Keamanan dan Privasi Python Challenge

### [PC-SEC-001] Review batas keamanan runtime client-side dan data lokal
- **Status:** Todo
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
