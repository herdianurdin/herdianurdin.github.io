# Backlog Audit Performa Python Challenge

### [PC-PERF-001] Bangun baseline performa katalog dan detail
- **Status:** Todo
- **Prioritas:** P1
- **Tujuan:** mengetahui biaya halaman sebelum runtime digunakan dan setelah runtime dimuat.
- **Cakupan minimum:**
  - ukuran HTML/CSS/JS awal dan request awal katalog/detail;
  - CodeMirror, Skulpt, dan standard library: kapan dimuat, ukuran transfer, cache, dan waktu siap;
  - interaksi pertama Run, waktu tiap test case, serta responsivitas selama eksekusi;
  - layout shift dan perubahan ukuran panel saat editor/runtime muncul;
  - cold cache vs warm cache, desktop vs mobile, jaringan/CPU throttling.
- **Metode:** gunakan kondisi, perangkat, browser, versi build, jaringan, dan cache yang dicatat; ulangi beberapa kali; laporkan median/rentang dan variasi, bukan satu skor Lighthouse.
- **Acceptance criteria:** baseline dapat direproduksi; initial page load dipisahkan dari runtime execution; rekomendasi optimasi terhubung dengan temuan terukur.
- **Bukti:** laporan ukuran build, DevTools trace/network waterfall, Web Vitals bila relevan, dan tabel lingkungan pengujian.
