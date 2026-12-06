# Backlog Audit Aksesibilitas Python Challenge

### [PC-A11Y-001] Audit aksesibilitas katalog dan halaman detail
- **Status:** Todo
- **Prioritas:** P0
- **Tujuan:** memastikan fitur inti dapat digunakan tanpa mouse dan dipahami oleh assistive technology.
- **Cakupan minimum:**
  - urutan Tab/Shift+Tab pada header, filter, kartu, pagination, editor, tombol run/stop, dan aksi modal;
  - accessible name tombol/link, heading hierarchy, landmarks, label editor dan test case;
  - dialog: pembukaan, focus placement, focus trap native, Escape/close, focus restoration, serta hidden action yang tidak dapat difokus;
  - status run/storage/progress diumumkan tanpa pengumuman berlebihan;
  - kontras teks/status, focus indicator, zoom 200%, viewport mobile, dan reduced motion;
  - interaksi CodeMirror dan fallback textarea.
- **Acceptance criteria:** tidak ada blocker keyboard; nama kontrol deskriptif; dialog mengembalikan fokus dengan benar; status penting dapat diketahui SR; masalah kontras dicatat dengan rasio dan pasangan warna.
- **Bukti:** checklist manual, kombinasi browser/screen reader, screenshot bila relevan, dan automated checker sebagai pelengkap—not a substitute.
