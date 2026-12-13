# Laporan QA dan Penutupan Runtime Python Challenge — PC-RUNTIME-001

**Tanggal penutupan:** 12 Desember 2026  
**Status:** Done — perilaku kritis telah diverifikasi; celah otomasi integration test dicatat sebagai tindak lanjut P2.  
**Target:** branch `feat/python-challenge`  
**Runtime:** Skulpt `1.2.0`, URL dan SRI dipin.

## 1. Ringkasan keputusan

Audit PC-RUNTIME-001 ditutup setelah review source dan test otomatis, ditambah konfirmasi QA browser dari pemilik proyek untuk skenario runtime paling kritis. Tidak ada perubahan source tambahan yang diperlukan sebagai bagian dari penutupan ini.

Penutupan tidak berarti semua skenario telah diuji ulang secara manual melalui halaman Python Challenge. Bukti dipisahkan menjadi: (a) QA browser yang dikonfirmasi pemilik proyek, (b) test otomatis pada runner/adapter, dan (c) review source Skulpt. Pengujian perilaku yang sama pada Python Playground tidak diulang karena kedua fitur menggunakan shared Python runtime; hasil terdahulu diterima sebagai bukti shared-runtime, bukan disajikan sebagai pengujian browser baru pada Python Challenge.

## 2. Temuan dan remediasi

### R-01 — Pembatalan saat Promise suspension

**Status:** Remediasi diterapkan dan diverifikasi melalui regression test serta QA browser yang dikonfirmasi pemilik proyek.

Adapter menggunakan custom suspension handler untuk `Sk.promise` yang terikat pada `AbortSignal`. Saat Stop diminta, handler menolak penantian dengan sentinel cancellation dan tidak melanjutkan continuation Python melalui `suspension.resume()`. Promise normal tetap dapat diselesaikan dan di-resume.

Test adapter mencakup dua kontrak: pembatalan pending Promise tidak me-resume Python meskipun Promise kemudian settle; Promise normal tetap di-resume dan hasilnya dipertahankan. Implementasi ini membatalkan kelanjutan Python, bukan menjamin resource eksternal yang tidak mendukung abort ikut dihentikan.

### R-02 — Belum ada automated browser integration test yang tersimpan di repository

**Status:** QA browser positif/negatif telah ditutup melalui `PC-RUNTIME-INT-001`; celah otomasi berulang tetap terbuka sebagai P2 `PC-RUNTIME-AUTO-001`.

Test runner, adapter, dan loader memakai runtime/DOM mock. Pemilik proyek kemudian mengonfirmasi browser QA dengan Skulpt `1.2.0` aktual untuk alur eksekusi UI, exact output, penyimpanan completion di IndexedDB, serta kegagalan CDN. Hasil browser QA tersebut dicatat pada `AUDIT-RUNTIME-INT-2026-12-13.md`. Namun, pada tree repository yang diperiksa tidak ditemukan test browser E2E dan workflow khusus yang dapat menjalankan ulang skenario tersebut secara otomatis. Karena itu, QA browser yang selesai tidak disamakan dengan otomasi regresi yang masih perlu dibuat.
### R-03 — Isolasi antar-test case

**Status:** Didukung review source Skulpt `1.2.0` dan pola eksekusi runner.

Runner mengeksekusi case berurutan. Adapter memanggil `Sk.importMainWithBody()` untuk setiap eksekusi; implementasi Skulpt `1.2.0` mereset state module (`Sk.sysmodules`), path module, dan compiler ketika entry point baru dimuat. Ini mendukung isolasi global/module antar-case. Bukti ini merupakan review source, bukan hasil E2E otomatis memakai CDN aktual.

## 3. Matriks bukti QA

| ID | Skenario | Bukti dan hasil | Klasifikasi |
|---|---|---|---|
| RT-01 | Isolasi state antar-test case | Runner mengeksekusi case secara berurutan; perilaku reset module didukung implementasi `importMainWithBody()` Skulpt 1.2.0. Tidak ada log pengujian browser khusus yang dicatat dalam penutupan ini. | Review source + test runner; bukan E2E manual baru |
| RT-02 | `input()` dengan fixture yang cukup | Test runner memverifikasi prompt masuk ke stdout, nilai fixture tidak di-echo, serta input line kosong dibedakan dari fixture kosong. | Test otomatis dengan runtime mock |
| RT-03 | Pemanggilan `input()` melebihi fixture | Test runner memverifikasi status `input_exhausted`. | Test otomatis dengan runtime mock |
| RT-04 | Syntax/runtime error dan kelanjutan case | Test adapter mencakup klasifikasi exception; test runner memverifikasi case berikutnya tetap diproses setelah runtime error. | Test otomatis dengan runtime mock |
| RT-05 | Infinite loop melewati batas eksekusi | Pemilik proyek mengonfirmasi eksekusi gagal setelah sekitar 10 detik; halaman tetap responsif dan tombol Run kembali aktif. | QA browser dikonfirmasi |
| RT-06 | Stop saat infinite loop berjalan | Pemilik proyek mengonfirmasi program langsung berhenti dan modal menampilkan “Pengujian Dihentikan”. UI tidak menampilkan label internal `cancelled` secara khusus; hasil dicatat berdasarkan perilaku dan pesan UI. | QA browser dikonfirmasi |
| RT-07 | Stop saat `time.sleep()` sedang menunggu | Pemilik proyek mengonfirmasi hasil pengujian setelah remediasi sudah sesuai harapan. Regression test adapter memastikan cancellation tidak me-resume continuation Python. | QA browser dikonfirmasi + test adapter |
| RT-08 | Output melampaui 100.000 karakter | Pemilik proyek menyatakan pengujian pembatasan output pada Python Playground telah lulus; shared runtime digunakan kembali oleh Python Challenge. Runner Python Challenge juga memiliki test otomatis untuk klasifikasi `output_limit`. | QA shared-runtime terdahulu + test runner |
| RT-09 | Kegagalan memuat CDN Skulpt | Pemilik proyek mengonfirmasi skenario kegagalan pemuatan runtime sudah diuji dan hasilnya sesuai harapan. Loader juga memiliki test otomatis untuk kegagalan pemuatan dengan dokumen mock. | QA browser dikonfirmasi + test loader |

## 4. Bukti test otomatis

Test suite yang relevan meliputi:

- `tests/python-challenge-runner.test.mjs`: urutan eksekusi case, fixture `input()`, input habis, output matching, kelanjutan setelah runtime error, timeout, output limit, Stop manual, suite deadline, dan kegagalan inisialisasi runtime.
- `tests/python-runtime-adapter.test.mjs`: konfigurasi Skulpt/Python 3, normalisasi exception, time limit, loop kooperatif, pembatalan Promise suspension, Promise normal, input abort, serta disposal.
- `tests/python-challenge-runtime-loader.test.mjs`: urutan pemuatan aset dan SRI, kompatibilitas Python 3, serta kegagalan pemuatan dengan dokumen mock.

Pemilik proyek sebelumnya melaporkan **262 test lulus tanpa error** untuk keseluruhan suite. Angka tersebut merupakan hasil yang dilaporkan pemilik proyek, bukan eksekusi ulang oleh penyusun laporan ini pada saat penutupan.

## 5. Batas dan risiko yang tetap berlaku

- Test loader menggunakan DOM mock; automated end-to-end test terhadap CDN Skulpt aktual di browser belum tersedia.
- Per-case execution limit 10.000 ms, suite timeout 30.000 ms, dan cancellation bukan hard process termination atau hard memory quota. Runtime tetap berjalan pada main thread browser.
- Batas output 100.000 karakter per case membatasi akumulasi stdout yang ditangkap runner, bukan pemakaian memori total oleh program Python.
- Cancellation handler mencegah continuation Python dilanjutkan setelah abort. Ia tidak dapat menghentikan operasi eksternal yang tidak menyediakan mekanisme abort.

## 6. Keputusan dan tindak lanjut

**Keputusan:** PC-RUNTIME-001 ditandai **Done**. R-01 telah diremediasi; RT-05, RT-06, RT-07, dan RT-09 telah dikonfirmasi melalui QA browser; RT-08 diterima berdasarkan bukti shared-runtime terdahulu dan test runner; RT-01 sampai RT-04 memiliki bukti review source/test otomatis dengan batas mock yang dijelaskan di atas.

**Tindak lanjut P2:** buat automated browser E2E test yang memuat Skulpt `1.2.0` aktual dan menjalankan alur Python Challenge end-to-end. Tindak lanjut ini dilacak sebagai `PC-RUNTIME-AUTO-001`. QA browser positif/negatif yang dikonfirmasi pemilik proyek telah ditutup terpisah sebagai `PC-RUNTIME-INT-001`.

## 7. Referensi

- [Audit awal PC-RUNTIME-001](AUDIT-RUNTIME-2026-12-09.md)
- [Python Challenge runner](../../src/scripts/python-challenge/runner.mjs)
- [Skulpt runtime adapter](../../src/scripts/playground/adapters/python/skulpt-python-runtime-adapter.mjs)
- [Skulpt runtime loader](../../src/scripts/python-challenge/runtime-loader.mjs)
- [Test runner](../../tests/python-challenge-runner.test.mjs)
- [Test runtime adapter](../../tests/python-runtime-adapter.test.mjs)
- [Test runtime loader](../../tests/python-challenge-runtime-loader.test.mjs)
- [Skulpt 1.2.0 `time.sleep()` implementation](https://github.com/skulpt/skulpt/blob/1.2.0/src/lib/time.js)
- [Skulpt 1.2.0 `asyncToPromise()` implementation](https://github.com/skulpt/skulpt/blob/1.2.0/src/misceval.js)
- [Skulpt 1.2.0 `importMainWithBody()` implementation](https://github.com/skulpt/skulpt/blob/1.2.0/src/import.js)
