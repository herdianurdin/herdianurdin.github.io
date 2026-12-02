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

Adapter menerima `Skulpt`, pembaca file workspace, callback input DOM, dan translator melalui dependency injection. `execute({ source, output })` mengonfigurasi Skulpt, menjalankan `main.py`, serta mengembalikan status `completed` atau error terstruktur. Error memuat informasi diagnostik seperti tipe error, kategori, lokasi sumber bila tersedia, dan error asli untuk kebutuhan debugging. Pesan yang ditampilkan kepada pengguna dipetakan ke key terjemahan adapter Python untuk bahasa Indonesia dan Inggris; bukan lagi sekadar memakai pesan generik dari key lama.

`read()` tetap memprioritaskan file built-in Skulpt dan menggunakan file workspace untuk modul proyek. `inputfunTakesPrompt`, batas eksekusi 10 detik, dan yield interval 25 ms dipertahankan.

Skulpt 1.2.0 yang digunakan proyek tidak menyediakan cancellation handle terdokumentasi untuk pemanggilan `asyncToPromise`. Karena itu `cancel()` mengembalikan status `unsupported`; adapter tidak berpura-pura menghentikan kode. Batas waktu eksekusi tetap menjadi pengaman yang tersedia.

## Runtime diagnostics

Diagnostik P1 memetakan error Python yang umum ke pesan terjemahan yang lebih spesifik, termasuk kategori seperti `SyntaxError`, `IndentationError`, `NameError`, `UnboundLocalError`, `TypeError`, `ZeroDivisionError`, `ImportError`, `ModuleNotFoundError`, `IndexError`, `KeyError`, `AttributeError`, `ValueError`, `AssertionError`, dan beberapa error runtime/I/O. Daftar tersebut merupakan kategori yang ditangani adapter, bukan jaminan bahwa setiap error dari seluruh library pihak ketiga memiliki pesan khusus.

Jika traceback Skulpt menyediakan informasi yang cukup, adapter menyertakan lokasi baris sumber pada diagnostik. Untuk beberapa kasus sintaks yang belum selesai, adapter juga memakai pemeriksaan ringan terhadap string atau delimiter yang belum ditutup untuk memberi petunjuk yang lebih membantu. Pemeriksaan ini bersifat heuristik, bukan parser Python penuh. Error yang tidak dikenali tetap memperoleh pesan fallback terlokalisasi.

## Perilaku yang harus dipertahankan

- Modul Python di workspace dapat diimpor melalui reader.
- Built-in file Skulpt tetap dapat dibaca.
- `input()` tetap menampilkan prompt dan menunggu jawaban pengguna.
- Output tetap dikirim ke presenter terminal sehingga batas tampilan 100.000 karakter tetap berlaku.
- Error Python ditampilkan melalui diagnostik terlokalisasi berdasarkan jenis/kategori error dan lokasi sumber bila tersedia; timeout tetap memiliki pesan berhenti program yang sesuai.
- Adapter tidak mengubah kebijakan file, localStorage, ZIP, modal, explorer, autosave, atau layout.

## Pengujian

```bash
node --test tests/python-editor-adapter.test.mjs tests/python-runtime-adapter.test.mjs
npm test
```

Tes adapter menggunakan mock CodeMirror dan Skulpt. Tes tersebut memverifikasi kontrak API dan wiring, bukan eksekusi browser/CDN aktual. Uji manual dua bahasa, input, import modul, output panjang, timeout, serta tampilan desktop/mobile tetap diperlukan. Pada 2 Desember 2026, pengembang melaporkan QA browser untuk pesan diagnostik ID/EN dan pemulihan eksekusi setelah error telah berhasil.
