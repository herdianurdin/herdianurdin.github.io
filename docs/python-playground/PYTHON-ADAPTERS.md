# Adapter Python: Editor dan Runtime

Dokumen ini menjelaskan adapter spesifik Python yang menghubungkan library editor dan runtime ke kontrak Playground.

## Batas tanggung jawab

- `codemirror-editor-adapter.mjs` satu-satunya modul adapter Python yang mengetahui API CodeMirror 5.
- `skulpt-python-runtime-adapter.mjs` satu-satunya modul adapter Python yang mengetahui API Skulpt.
- `python-playground.js` menjadi entrypoint/presenter browser: menyediakan DOM textarea, prompt input, terminal output, file map, dan fungsi terjemahan, lalu menginjeksikannya ke adapter.
- Workspace core tidak mengimpor atau membaca `window.CodeMirror` maupun `window.Sk`.

## Editor CodeMirror

```js
const editor = createPythonCodeMirrorEditorAdapter({
  CodeMirror: window.CodeMirror,
}).mount({
  textarea: document.getElementById("code-editor"),
  initialValue: files[activeFile],
  onChange: scheduleAutosave,
});
```

Handle mempertahankan metode yang dipakai halaman: `getValue()`, `setValue()`, `focus()`, dan `refresh()`. `destroy()` melepas listener perubahan dan mengembalikan textarea melalui `toTextArea()`.

Opsi default mengikuti implementasi sebelumnya: Python mode, Dracula theme, line numbers, indent 4, bracket matching, line wrapping, dan fixed gutter nonaktif.

## Runtime Skulpt

Aset CodeMirror dimuat saat halaman editor dibuka karena editor diperlukan untuk menampilkan workspace. File runtime Skulpt dan standard library dimuat berurutan ketika pengguna pertama kali menekan Run, menggunakan URL versi-pinned dan SRI dari `src/config/integrations/python-playground.ts`. Promise pemuatan disimpan agar aset tidak dimuat ulang selama halaman tetap terbuka. Pola ini menunda transfer runtime besar dari pemuatan awal halaman.

Adapter menerima `Skulpt`, pembaca file workspace, callback input DOM, dan translator melalui dependency injection. `execute({ source, output })` mengonfigurasi Skulpt, menjalankan `main.py`, serta mengembalikan status `completed` atau error terstruktur. Error memuat informasi diagnostik seperti tipe error, kategori, lokasi sumber bila tersedia, dan error asli untuk kebutuhan debugging. Pesan yang ditampilkan kepada pengguna dipetakan ke key terjemahan adapter Python untuk bahasa Indonesia dan Inggris; bukan lagi sekadar memakai pesan generik dari key lama.

**Mode bahasa:** adapter secara eksplisit memakai `Skulpt.python3` melalui opsi `__future__`. Mode ini berlaku pada Python Playground dan Python Challenge karena keduanya memakai adapter yang sama. Contoh perilaku yang harus dipertahankan: `print(7 / 2)` menghasilkan `3.5`, dan `print("A", end="")` memungkinkan output dilanjutkan pada baris yang sama. Pemeriksaan kompatibilitas menolak runtime yang tidak menyediakan flag Python 3, agar konfigurasi tidak diam-diam jatuh kembali ke default Python 2 Skulpt.

`read()` tetap memprioritaskan file built-in Skulpt dan menggunakan file workspace untuk modul proyek. `inputfunTakesPrompt`, batas eksekusi 10 detik, dan yield interval 25 ms dipertahankan.

Skulpt 1.2.0 tidak menyediakan cancellation handle umum untuk pemanggilan `asyncToPromise`. Adapter memakai opsi `killableWhile`, `killableFor`, dan callback `breakpoints` milik Skulpt untuk melakukan cooperative cancellation pada loop `while` dan `for`. Callback memeriksa permintaan berhenti dan menghasilkan suspension berkala agar browser sempat memproses interaksi pengguna. Ketika program menunggu `input()`, adapter meneruskan `AbortSignal` sehingga prompt dapat dibatalkan juga.

Ini bukan hard-kill untuk setiap operasi: kode JavaScript/Python yang memblokir thread atau operasi internal yang tidak melewati loop suspendable dapat menunda respons tombol Stop. Batas waktu eksekusi 10 detik tetap dipertahankan sebagai pengaman tambahan.

## Runtime diagnostics

Diagnostik P1 memetakan error Python yang umum ke pesan terjemahan yang lebih spesifik, termasuk kategori seperti `SyntaxError`, `IndentationError`, `NameError`, `UnboundLocalError`, `TypeError`, `ZeroDivisionError`, `ImportError`, `ModuleNotFoundError`, `IndexError`, `KeyError`, `AttributeError`, `ValueError`, `AssertionError`, dan beberapa error runtime/I/O. Daftar tersebut merupakan kategori yang ditangani adapter, bukan jaminan bahwa setiap error dari seluruh library pihak ketiga memiliki pesan khusus.

Untuk kesalahan pemula yang umum—misalnya `if kondisi:` diikuti baris isi yang tidak lebih menjorok—adapter memiliki heuristik diagnostik yang memberi petunjuk indentasi lebih spesifik ketika Skulpt melaporkan `SyntaxError` umum. Pemeriksaan ini mengenali beberapa compound statement (`if`, `elif`, `else`, `for`, `while`, `def`, `class`, `try`, `except`, `finally`, `with`, dan bentuk `async` terkait), melewati baris kosong/komentar, serta mengabaikan isi string multiline. Ini tetap heuristik ringan, bukan parser Python penuh; sintaks kompleks atau kasus yang ambigu tetap mengikuti pesan error parser.

CodeMirror/Dracula: stylesheet eksternal memakai pola `media="print"` lalu beralih ke `media="all"` setelah stylesheet selesai dimuat agar tidak menghalangi render awal. Warna komentar Dracula di-override karena warna default `#6272a4` pada latar `#282a36` tidak mencapai rasio kontras teks normal WCAG AA; override `#b2bad7` mencapai rasio di atas 7:1 pada latar editor dan tetap di atas 5:1 pada latar seleksi/active line.

Jika traceback Skulpt menyediakan informasi yang cukup, adapter menyertakan lokasi baris sumber pada diagnostik. Untuk beberapa kasus sintaks yang belum selesai, adapter juga memakai pemeriksaan ringan terhadap string atau delimiter yang belum ditutup untuk memberi petunjuk yang lebih membantu. Pemeriksaan ini bersifat heuristik, bukan parser Python penuh. Error yang tidak dikenali tetap memperoleh pesan fallback terlokalisasi.

## Perilaku yang harus dipertahankan

- Modul Python di workspace dapat diimpor melalui reader.
- Built-in file Skulpt tetap dapat dibaca.
- `input()` tetap menampilkan prompt dan menunggu jawaban pengguna; prompt yang sedang aktif dapat dibatalkan melalui Stop.
- Output tetap dikirim ke presenter terminal sehingga batas tampilan 100.000 karakter tetap berlaku.
- Error Python ditampilkan melalui diagnostik terlokalisasi berdasarkan jenis/kategori error dan lokasi sumber bila tersedia; blok error dan timeout diawali satu baris kosong, sedangkan output eksekusi normal tidak diberi baris tambahan.
- Adapter tidak mengubah kebijakan file, localStorage, ZIP, modal, explorer, autosave, atau layout.

## Pengujian

```bash
node --test tests/python-editor-adapter.test.mjs tests/python-runtime-adapter.test.mjs
npm test
```

Tes adapter menggunakan mock CodeMirror dan Skulpt. Tes tersebut memverifikasi kontrak API dan wiring, bukan eksekusi browser/CDN aktual. Uji manual dua bahasa, input dan pembatalan saat prompt aktif, import modul, output panjang, timeout, pembatalan loop `while`/`for`, serta tampilan desktop/mobile tetap diperlukan. Pada 2 Desember 2026, pengembang melaporkan QA browser untuk pesan diagnostik ID/EN dan pemulihan eksekusi setelah error telah berhasil.

**Smoke test Python 3 setelah perubahan runtime:** jalankan `print(7 / 2)` dan pastikan output `3.5`; jalankan `print("A", end="")` diikuti `print("B")` dan pastikan output `AB`; jalankan tantangan yang menggunakan `input()` untuk memastikan fixture input masih berfungsi. Tes unit dengan mock hanya memastikan `Skulpt.python3` diteruskan; tes tersebut tidak menggantikan smoke test pada Skulpt 1.2.0 aktual di browser.
