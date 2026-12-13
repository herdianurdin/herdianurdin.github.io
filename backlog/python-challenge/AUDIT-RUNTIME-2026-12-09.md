# Audit Awal Runtime Python Challenge — PC-RUNTIME-001

**Tanggal audit:** 9 Desember 2026
**Status:** Audit awal; status akhir ditetapkan pada 12 Desember 2026 — lihat [laporan QA dan penutupan](AUDIT-RUNTIME-QA-2026-12-12.md).
**Target:** branch `feat/python-challenge`
**Runtime:** Skulpt `1.2.0` dengan URL dan SRI yang dipin di `src/config/integrations/python-playground.ts`

## 1. Tujuan dan batas audit

Memeriksa perilaku runtime yang benar-benar digunakan halaman Python Challenge: inisialisasi Skulpt, isolasi antar-test case, input fixture, output, error, batas waktu, pembatalan, dan kegagalan pemuatan CDN.

Review source dan unit test bukan pengganti QA browser. Test adapter saat ini memakai mock Skulpt; test loader memakai dokumen mock. Karena itu, hasil di bawah membedakan bukti source dari perilaku yang masih harus dibuktikan pada runtime `1.2.0` di browser.

## 2. Temuan yang didukung source

### R-01 — Pembatalan tidak memaksa Promise suspension selesai

**Prioritas sementara:** P2 — perlu konfirmasi reproduksi browser.

Adapter mengatur `AbortSignal` untuk jalur `input()` dan memeriksa flag pembatalan melalui callback breakpoint Skulpt. Ini mendukung pembatalan kooperatif ketika eksekusi mencapai titik yield/breakpoint, misalnya pada loop `while`/`for`.

Namun `time.sleep()` pada Skulpt `1.2.0` membuat Promise timer melalui `Sk.setTimeout`; Promise itu tidak menerima `AbortSignal`. `asyncToPromise` menunggu Promise tersebut diselesaikan sebelum melanjutkan eksekusi. Memanggil `runtime.cancel()` tidak menyelesaikan timer yang sedang menunggu.

**Dampak yang diperkirakan:** saat Stop ditekan selama `time.sleep(3)`, UI dapat tetap berada pada status berjalan sampai timer selesai. Kode setelah `sleep()` juga dapat berjalan sebelum adapter mengembalikan status `cancelled`. Timer lebih lama dari batas suite 30 detik berpotensi membuat penyelesaian aktual melewati batas tersebut; batas suite saat ini meminta cancellation, bukan terminasi paksa.

**Reproduksi browser yang diperlukan:**

```python
import time
print("before")
time.sleep(3)
print("after")
```

Mulai test, tekan Stop ketika jeda sedang berlangsung, lalu catat waktu sampai UI berhenti, status akhir, dan apakah `after` muncul. Hasil ini akan menentukan apakah perlu mitigasi pada adapter atau cukup dicatat sebagai batas cancellation Skulpt.

**Batas klaim:** temuan ini hanya menyangkut Promise suspension seperti `time.sleep()` pada runtime yang dipin. Ini bukan bukti bahwa semua eksekusi Python tidak dapat dihentikan. Loop kooperatif dan input memiliki jalur pembatalan tersendiri.

### R-02 — Belum ada integration test otomatis memakai Skulpt CDN yang dipin

**Jenis:** celah cakupan verifikasi; bukan bug runtime yang sudah terbukti.
**Prioritas:** P2.

- `tests/python-challenge-runner.test.mjs` menguji orkestrasi dengan runtime mock.
- `tests/python-runtime-adapter.test.mjs` menggunakan objek Skulpt mock.
- `tests/python-challenge-runtime-loader.test.mjs` menggunakan dokumen mock.

Test tersebut berharga untuk kontrak internal, tetapi belum membuktikan perilaku Skulpt `1.2.0` sesungguhnya, termasuk format exception, modul standar, suspension, dan output di browser.

### R-03 — Ada indikasi isolasi module antar-test case di source Skulpt

Adapter memanggil `Sk.importMainWithBody()` untuk setiap test case. Pada Skulpt `1.2.0`, implementasi fungsi tersebut mereset `Sk.sysmodules`, path module, dan compiler sebelum memuat entry point baru. Ini bukti source yang mendukung isolasi module/global antar-case, tetapi tetap perlu satu verifikasi browser karena unit adapter tidak menggunakan runtime sebenarnya.

## 3. Konfigurasi runtime yang teridentifikasi

| Bagian                   | Konfigurasi                       |
| ------------------------ | --------------------------------- |
| Skulpt                   | `1.2.0`, URL dan SRI dipin        |
| Mode bahasa              | Python 3 (`Sk.python3`)           |
| Batas per eksekusi       | 10.000 ms                         |
| Yield interval           | 25 ms                             |
| Pemeriksaan cancellation | 25 ms                             |
| Batas suite              | 30.000 ms                         |
| Maksimum test case       | 20                                |
| Batas output per case    | 100.000 karakter                  |
| Eksekusi case            | Berurutan, satu runtime per suite |

Batas per-eksekusi Skulpt dan batas suite runner merupakan dua mekanisme berbeda. Jangan menyebut batas suite sebagai hard timeout sebelum cancellation untuk seluruh jenis suspension terbukti efektif.

## 4. Matriks QA browser pada saat audit awal

| ID    | Skenario                                                                                                                      | Hasil yang diharapkan / dicatat                                                                                                  |
| ----- | ----------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| RT-01 | Case isolation: jalankan beberapa case dengan source yang menginisialisasi variabel global bernama sama dan mencetak nilainya | Setiap case menghasilkan nilai awal yang sama; tidak ada state `__main__` yang bocor.                                            |
| RT-02 | `input()` dengan fixture yang cukup                                                                                           | Prompt masuk ke output, fixture dikonsumsi berurutan, nilai fixture tidak otomatis di-echo.                                      |
| RT-03 | Jumlah pemanggilan `input()` melebihi fixture                                                                                 | Case berstatus `input_exhausted`; case berikutnya tetap diproses.                                                                |
| RT-04 | Syntax error dan runtime error Python                                                                                         | Error ditampilkan sebagai hasil case; runner tetap dapat melanjutkan ke case berikutnya.                                         |
| RT-05 | `while True: pass`                                                                                                            | Per-case limit menghasilkan `timeout`; browser tetap responsif.                                                                  |
| RT-06 | Stop ketika `while True: pass` berjalan                                                                                       | Stop diproses secara kooperatif; suite berstatus `cancelled`, case tersisa `skipped`.                                            |
| RT-07 | `time.sleep(3)`, lalu Stop ketika tidur                                                                                       | Catat waktu respons Stop, output setelah sleep, dan status akhir untuk mengonfirmasi R-01.                                       |
| RT-08 | Output lebih dari 100.000 karakter                                                                                            | Case berhenti dengan status `output_limit`; output tidak tumbuh tanpa batas.                                                     |
| RT-09 | Blokir request `cdn.jsdelivr.net`, lalu jalankan test                                                                         | UI melaporkan runtime gagal dimuat, tidak menandai test lulus, dan halaman tetap dapat dipulihkan setelah blokir dilepas/reload. |

## 5. Keputusan sementara pada saat audit awal

Belum ada perubahan source yang direkomendasikan sebelum RT-07 direproduksi pada browser. Jangan mengganti konfigurasi timer Skulpt atau mengklaim hard-stop sebagai solusi tanpa tes: perubahan pada scheduler global dapat memengaruhi fungsi standar lain yang juga memakai timer.

Pada 12 Desember 2026, audit PC-RUNTIME-001 ditutup dengan status **Done** dalam batas bukti yang dijelaskan pada [laporan QA dan penutupan](AUDIT-RUNTIME-QA-2026-12-12.md). Kesenjangan automated browser integration test dengan Skulpt CDN aktual dipisahkan sebagai tindak lanjut P2 **PC-RUNTIME-INT-001**.

## 6. Referensi source

**Catatan status:** dokumen ini mempertahankan temuan dan rencana uji pada tanggal audit awal. Hasil QA dan keputusan penutupan 12 Desember 2026 tercatat pada [AUDIT-RUNTIME-QA-2026-12-12.md](AUDIT-RUNTIME-QA-2026-12-12.md).

- [Python Challenge runner](../../src/scripts/python-challenge/runner.mjs)
- [Python Challenge runner controller](../../src/scripts/python-challenge/runner-controller.mjs)
- [Skulpt runtime adapter](../../src/scripts/playground/adapters/python/skulpt-python-runtime-adapter.mjs)
- [Skulpt runtime loader](../../src/scripts/python-challenge/runtime-loader.mjs)
- [Pinned runtime configuration](../../src/config/integrations/python-playground.ts)
- [Skulpt 1.2.0 `time.sleep()` implementation](https://github.com/skulpt/skulpt/blob/1.2.0/src/lib/time.js)
- [Skulpt 1.2.0 `asyncToPromise()` implementation](https://github.com/skulpt/skulpt/blob/1.2.0/src/misceval.js)
- [Skulpt 1.2.0 `importMainWithBody()` implementation](https://github.com/skulpt/skulpt/blob/1.2.0/src/import.js)
