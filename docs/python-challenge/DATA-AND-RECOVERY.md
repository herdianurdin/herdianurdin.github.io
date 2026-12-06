# Python Challenge — Penyimpanan dan Pemulihan Data

Dokumen ini menjelaskan kontrak penyimpanan lokal, autosave, status progres, backup, restore, dan ekspor solusi. Implementasi pada source code tetap menjadi sumber kebenaran jika ada perbedaan.

## 1. Prinsip penyimpanan

- Python Challenge bersifat **local-first**. Progres dan solusi disimpan di browser pengguna, bukan di backend atau akun.
- Penyimpanan menggunakan IndexedDB dengan nama database `jurnal-it-python-challenge` dan versi schema database `1`.
- Database memiliki dua object store: `progress` dan `solutions`.
- Kedua store menggunakan compound key `[challengeId, challengeVersion]`. Perubahan versi challenge menghasilkan record terpisah; progres versi lama tidak otomatis dipindahkan ke versi baru.
- Browser dapat membatasi kuota, menghapus data best-effort, atau menolak operasi storage. Permintaan `navigator.storage.persist()` hanya best-effort dan bukan jaminan data tidak akan dihapus.

Source utama:

- `src/scripts/python-challenge/storage/indexeddb-repository.mjs`
- `src/scripts/python-challenge/storage/records.mjs`
- `src/scripts/python-challenge/storage/progress-controller.mjs`
- `src/scripts/python-challenge/progress-page-controller.mjs`

## 2. Autosave solusi

Editor menyimpan source secara otomatis setelah pengguna berhenti mengubah isi editor selama **500 ms**. Controller menyimpan source sebagai record yang berisi `challengeId`, `challengeVersion`, `source`, dan `updatedAt`.

Alur normal:

1. Perubahan editor memanggil `scheduleSourceSave(source)`.
2. Timer debounce 500 ms dijadwalkan ulang setiap ada perubahan berikutnya.
3. Saat timer berjalan, `flushSource()` meneruskan record ke `repository.saveSolution()`.
4. Status `saved` hanya dikirim setelah operasi penyimpanan berhasil. Kegagalan menghasilkan status `failed`; controller tidak boleh menyatakan source tersimpan.
5. Saat pengguna menekan Run, runner menjadwalkan source editor terkini lalu `beginAttempt()` melakukan `flushSource()` sebelum mencatat percobaan.

Jika source belum berubah dari source yang terakhir dipulihkan/disimpan, controller tidak membuat write yang tidak perlu. Saat halaman dibuka, solusi yang tersimpan untuk pasangan challenge/version dipulihkan; jika belum ada solusi, editor menggunakan `starterCode`.

## 3. Kegagalan menyimpan source dan progres

Penyimpanan source dan progres adalah dua operasi yang berbeda. Kegagalan menulis source tidak otomatis menggagalkan penulisan progres atau menghentikan eksekusi test.

- `beginAttempt()` mengembalikan `sourceSaveResult` terpisah dari status penyimpanan progres.
- Jika source gagal disimpan tetapi progres berhasil ditulis, test tetap dapat berjalan. Dialog hasil menampilkan peringatan bahwa source belum tersimpan dan menyediakan aksi **Unduh .py**.
- Aksi **Unduh .py** mengambil isi editor saat ini (CodeMirror bila tersedia, atau textarea sebagai fallback), bukan hanya record terakhir di IndexedDB.
- Jika progres berhasil disimpan sebagai `completed` setelah seluruh test publik lulus, tantangan dapat ditandai selesai walaupun source gagal disimpan. Karena itu, pengguna harus mengunduh file `.py` sebelum meninggalkan halaman ketika peringatan penyimpanan source muncul.
- Jika storage tidak tersedia, eksekusi latihan tetap dapat dicoba, tetapi progres dan source tidak dapat dipersistenkan; alur unlock yang membutuhkan progres akan gagal-tertutup sesuai aturan akses.

Status `completed` berarti semua test case publik lulus dan record progres berhasil disimpan. Status ini adalah umpan balik belajar, bukan sertifikasi, validasi server-side, atau bukti bahwa source solusi tersimpan.

## 4. Kebijakan ukuran source dan ekspor

Tidak ada lagi batas aplikasi **512 KiB per solusi** pada validasi record, backup JSON, atau ZIP. Source UTF-8 yang lebih besar dari batas lama dapat disimpan dan diproses selama browser dan format ekspor yang dipilih masih mampu menanganinya.

Batas yang tetap berlaku adalah batas keseluruhan format:

| Jalur | Batas | Yang dihitung |
|---|---:|---|
| IndexedDB | Tidak ada batas per solusi dari aplikasi | Tetap tunduk pada kuota dan kebijakan browser |
| Backup JSON | 10 MiB | Seluruh file JSON dalam UTF-8, termasuk metadata dan record |
| ZIP solusi | 50 MiB | Total byte UTF-8 source solusi sebelum kompresi; bukan ukuran akhir file ZIP |
| Unduh satu file `.py` | Tidak ada batas ukuran aplikasi yang ditetapkan | Tetap tunduk pada kemampuan browser dan ruang perangkat |

Konsekuensinya, source yang dapat disimpan di IndexedDB belum tentu dapat dimasukkan ke satu file backup/ZIP jika total ekspor melewati batas format tersebut. Ekspor JSON dapat dilakukan tanpa source dengan menonaktifkan opsi **Sertakan source code solusi**; progres tetap ikut diekspor.

Source:

- `src/scripts/python-challenge/backup.mjs`
- `src/scripts/python-challenge/download.mjs`
- `src/scripts/python-challenge/portability-controller.mjs`

## 5. Backup, restore, dan ekspor

### Backup JSON

- Format: `jurnal-it-python-challenge-backup`, schema version `1`.
- Mencakup array `progress` dan `solutions`, serta timestamp `exportedAt`.
- Solusi disertakan secara default; pengguna dapat menonaktifkannya.
- Masing-masing array dibatasi maksimal 1.000 record.
- Batas 10 MiB diperiksa pada pembuatan, serialisasi, dan pembacaan file.
- Import memvalidasi seluruh file sebelum perubahan data. Preview menampilkan konflik dan record versi challenge yang tidak ada pada katalog saat ini.

### Strategi restore

- **Merge** adalah pilihan default. Record digabung secara deterministik; hitungan percobaan tidak dijumlahkan karena backup bukan event history.
- **Replace** mengganti isi kedua object store. UI meminta konfirmasi eksplisit karena record lokal yang tidak ada di backup akan dihapus.
- Operasi perubahan dua store dilakukan dalam satu transaksi read-write. Kegagalan transaksi harus membatalkan perubahan, bukan meninggalkan restore setengah jalan.
- Record untuk challenge/version yang tidak ada di katalog aktif tetap dapat disimpan sebagai arsip; record tersebut tidak otomatis membuka challenge aktif.

### ZIP dan `.py`

- ZIP hanya berisi solusi yang sudah tersimpan di IndexedDB, disertai `README.md` dan `manifest.json`.
- ZIP dibuat secara lazy dengan `fflate`; library dimuat saat pengguna meminta ekspor.
- Unduh `.py` dari halaman detail mengambil source editor terkini. Nama file disanitasi sebelum digunakan.

## 6. Simulasi kegagalan source save untuk development

Pada development server, kegagalan write source dapat disimulasikan dengan query parameter:

```text
?debugPythonChallengeSave=fail
```

Simulasi ini hanya aktif ketika `import.meta.env.DEV === true`. Di luar development, parameter URL diabaikan. Proxy repository hanya menggagalkan `saveSolution`; operasi progres tetap menggunakan IndexedDB sesungguhnya. Console menampilkan peringatan bahwa simulasi aktif.

Gunakan simulasi untuk memeriksa bahwa:

1. status source tidak berubah menjadi `saved`;
2. write progres tetap dapat berhasil;
3. dialog hasil memberi peringatan source belum tersimpan;
4. tombol **Unduh .py** menghasilkan isi editor terkini;
5. tanpa query parameter, penyimpanan normal kembali digunakan.

Jangan gunakan query ini sebagai pengujian terhadap production dan jangan menambahkan mekanisme simulasi serupa ke build produksi.

## 7. Pengujian dan batas verifikasi

Unit test yang relevan:

- `tests/python-challenge-progress-controller.test.mjs`: debounce, flush sebelum run, restore, dan pemisahan kegagalan source/progres.
- `tests/python-challenge-indexeddb.test.mjs`: repository, snapshot, import, transaksi, serta round-trip source UTF-8 di atas batas lama 512 KiB.
- `tests/python-challenge-backup.test.mjs`: JSON, ukuran file, preview, merge/replace terkait repository, dan ZIP.
- `tests/python-challenge-debug-save-simulation.test.mjs`: memastikan simulasi kegagalan hanya aktif pada development.
- `tests/python-challenge-portability-ui.test.mjs` dan `tests/python-challenge-run-gating.test.mjs`: wiring UI hasil dan akses.

Jalankan `npm test` untuk unit test. Unit test IndexedDB/fake repository tidak menggantikan QA browser dengan IndexedDB native. Uji juga reload, kuota/storage failure, import merge dan replace, file malformed, serta ekspor saat ukuran mendekati batas.

**Catatan verifikasi lokal:** pemilik proyek mengonfirmasi pekerjaan autosave telah berhasil dilakukan dan patch regression test IndexedDB untuk source di atas 512 KiB telah diterapkan pada working tree lokal. Hasil akhir `npm test`, `npx astro check`, dan `npm run build` perlu dicatat dari eksekusi lokal yang sebenarnya; dokumen ini tidak mengklaim telah menjalankan perintah tersebut.
