# Python Challenge — Standar Penulisan dan Review Test Case

Dokumen ini menetapkan cara merancang, menulis, dan memeriksa test case Python Challenge. Acuan teknisnya adalah `src/config/challenges/python/schema.mjs`, `src/scripts/python-challenge/runner.mjs`, adapter Skulpt bersama, dan test aktif di folder `tests/`. Jika dokumen ini berbeda dari implementasi atau hasil test, source dan test menjadi sumber kebenaran.

## 1. Tujuan dan batas test case

Test case memberi umpan balik yang dapat diperiksa pengguna: sebuah source Python dijalankan terhadap fixture input yang diketahui, lalu stdout dibandingkan dengan output yang diharapkan.

Semua test case bersifat **publik**. Halaman detail merender label, `stdin`, dan `expectedOutput` ke HTML. Jangan memperlakukan fixture sebagai test rahasia, anti-cheat, atau validasi server-side. Pengguna dapat membaca dan mengubah source serta memahami contoh penilaiannya.

Test case harus menguji persyaratan yang tertulis pada problem statement dan instruksi. Jangan menghukum solusi untuk perilaku yang tidak diminta atau tidak didefinisikan oleh soal.

## 2. Kontrak teknis yang harus diikuti

| Bagian | Kontrak aktif | Dampak pada penulis soal |
|---|---|---|
| Jumlah kasus | 1–20 per challenge | Schema menolak daftar kosong atau lebih dari 20 kasus. |
| ID kasus | Lowercase kebab-case dan unik di dalam challenge | Gunakan ID ringkas dan stabil seperti `sample-1`, `zero-value`, atau `empty-line`. |
| Input | `stdin` adalah array string, maksimal 100 elemen | Setiap elemen melayani satu pemanggilan `input()`. |
| Output | `expectedOutput` adalah string | String kosong valid. Jangan menulis output sebagai angka atau array JSON. |
| Urutan eksekusi | Kasus dijalankan satu demi satu | Jangan mengasumsikan test case berjalan paralel. |
| Runtime | Satu adapter Skulpt dibuat untuk satu rangkaian Run All Tests | Source yang sama dieksekusi ulang pada setiap kasus. Jangan menganggap setiap kasus memperoleh instance Skulpt baru. |
| Batas per kasus | Execution limit Skulpt 10 detik | Kasus harus singkat dan deterministik; jangan sengaja membuat loop panjang. |
| Batas seluruh suite | 30 detik, termasuk pemuatan runtime | Suite yang melewati batas dihentikan; kasus yang belum dijalankan dilewati. |
| Batas stdout | 100.000 karakter per kasus | Hindari output besar; uji perilaku output panjang hanya bila relevan dengan tujuan soal. |

Batas tersebut berasal dari implementasi saat ini dan dapat berubah bersama kode. Periksa `PYTHON_CHALLENGE_RUNNER_DEFAULTS` dan `PYTHON_RUNTIME_DEFAULTS` sebelum memperbarui panduan atau menambah materi.

## 3. Merancang cakupan kasus

Rancang jumlah kasus secukupnya untuk membuktikan persyaratan penting. Tidak ada angka ideal yang berlaku untuk semua soal. Gunakan kategori berikut sebagai daftar pertimbangan, bukan kewajiban menambah kasus yang tidak relevan.

| Kategori | Pertanyaan review | Contoh penggunaan |
|---|---|---|
| Contoh dasar | Apakah contoh utama pada instruksi menghasilkan jawaban yang benar? | Penjumlahan dua bilangan positif. |
| Variasi normal | Apakah solusi bekerja pada nilai lain, bukan hanya angka contoh? | Bilangan dengan besar berbeda. |
| Batas konsep | Apakah batas yang disebutkan dalam soal ditangani? | Nol, nilai minimum/maksimum yang ditetapkan soal. |
| Cabang logika | Apakah setiap cabang yang diwajibkan pernah diuji? | Kondisi benar dan salah; tepat di batas, di bawah, dan di atas batas. |
| Input khusus | Apakah input kosong, string, spasi, atau jumlah input berbeda memang bagian dari kontrak soal? | Satu baris kosong untuk soal yang secara eksplisit meminta menangani input kosong. |
| Perulangan / koleksi | Apakah kasus nol, satu, dan beberapa elemen relevan sudah dipertimbangkan? | Jumlah item pada daftar atau pengulangan. |

Prinsip pemilihan:

1. Setiap kasus harus punya alasan: persyaratan atau perilaku apa yang dibuktikan?
2. Hindari dua kasus yang hanya mengulang hal sama tanpa menambah cakupan.
3. Pilih nilai kecil dan mudah dihitung untuk latihan dasar agar pengguna dapat menelusuri prosesnya.
4. Untuk kondisi batas, tulis batasnya di problem statement atau instruksi; jangan menguji asumsi yang tidak pernah disampaikan.
5. Jangan menambahkan input invalid kecuali soal memang meminta program memvalidasi atau menangani input tersebut.
6. Hindari nilai acak, waktu saat ini, jaringan, file lokal, locale perangkat, dan faktor lingkungan lain yang membuat hasil tidak deterministik.

## 4. Menulis fixture `stdin`

`stdin` bukan satu string multi-baris. Ia adalah daftar jawaban berurutan untuk panggilan `input()`.

```json
"stdin": ["17", "Bandung"]
```

Program akan menerima `"17"` pada panggilan `input()` pertama, lalu `"Bandung"` pada panggilan kedua. Nilai fixture dikirim sebagai string; bila soal meminta angka, source solusi biasanya perlu mengonversinya, misalnya dengan `int(input())` atau `float(input())`.

Perbedaan yang wajib dipahami:

```json
"stdin": []
```

Tidak menyediakan input. Program yang memanggil `input()` akan memperoleh status `input_exhausted`.

```json
"stdin": [""]
```

Menyediakan satu input berupa string kosong. Ini berbeda dari tidak ada input.

```json
"stdin": ["", "7"]
```

Menyediakan dua jawaban: baris kosong untuk panggilan pertama, lalu `"7"` untuk panggilan kedua.

Setiap elemen array menyediakan satu pemanggilan `input()`. Jumlah elemen dibatasi maksimal 100 oleh schema. Jangan menaruh beberapa jawaban dalam satu elemen kecuali soal secara sengaja meminta satu input yang berisi beberapa nilai dan program harus mem-parsing nilai tersebut sendiri.

### Prompt dari `input()`

Jika source memakai `input("Masukkan nama: ")`, teks prompt ikut ditulis ke stdout dan harus tercantum pada `expectedOutput`. Nilai fixture yang dibaca tidak otomatis di-echo ke stdout.

Contoh source:

```python
nama = input("Nama: ")
print(f"Halo, {nama}")
```

Untuk `stdin: ["Ayu"]`, output yang diharapkan adalah:

```text
Nama: Halo, Ayu
```

Representasi JSON-nya:

```json
"expectedOutput": "Nama: Halo, Ayu\n"
```

## 5. Menulis `expectedOutput` dengan tepat

Runner membandingkan stdout dan `expectedOutput` menggunakan exact string equality setelah normalisasi line ending:

- `CRLF` (`\r\n`) dan `CR` (`\r`) dinormalisasi menjadi `LF` (`\n`).
- Spasi di awal/akhir baris tetap diperhitungkan.
- Baris kosong tetap diperhitungkan.
- Newline terminal tetap diperhitungkan.
- Runner tidak menjalankan `trim()`, tidak meruntuhkan spasi, dan tidak membuang baris kosong.

`print(5)` biasanya menghasilkan `5` diikuti newline. Karena itu JSON umumnya ditulis:

```json
"expectedOutput": "5\n"
```

Bukan:

```json
"expectedOutput": "5"
```

String kosong hanya benar bila program memang tidak menghasilkan stdout:

```json
"expectedOutput": ""
```

Sebelum menetapkan nilai, jalankan source dan salin hasil stdout aktual, lalu periksa spasi dan newline secara eksplisit. Jangan mengubah expected output hanya agar solusi yang salah menjadi lulus.

## 6. Contoh rancangan test case

Misalnya challenge meminta program membaca dua bilangan bulat dan mencetak jumlahnya. Contoh berikut menguji contoh dasar dan variasi nilai tanpa memperkenalkan aturan di luar soal.

```json
"testCases": [
  {
    "id": "sample-1",
    "label": { "id": "Contoh dasar", "en": "Basic example" },
    "stdin": ["2", "3"],
    "expectedOutput": "5\n"
  },
  {
    "id": "zero-value",
    "label": { "id": "Dengan nol", "en": "With zero" },
    "stdin": ["0", "8"],
    "expectedOutput": "8\n"
  },
  {
    "id": "negative-value",
    "label": { "id": "Dengan bilangan negatif", "en": "With a negative number" },
    "stdin": ["-4", "9"],
    "expectedOutput": "5\n"
  }
]
```

Contoh ini hanya sesuai bila challenge memang meminta operasi penjumlahan bilangan bulat dan instruksinya tidak membatasi input ke bilangan positif. Jangan menyalin kasus nol atau negatif untuk soal yang tidak mendukung nilai tersebut.

## 7. Status hasil yang perlu dipahami reviewer

Runner mengembalikan status per kasus, antara lain:

| Status | Arti | Catatan authoring |
|---|---|---|
| `passed` | Eksekusi selesai dan stdout cocok persis | Expected output harus mencerminkan output yang ditetapkan soal. |
| `wrong_output` | Eksekusi selesai tetapi stdout berbeda | Periksa solusi dan expected output; jangan otomatis mengendurkan pembanding. |
| `runtime_error` | Program mengalami error yang tidak dipetakan ke status khusus | Error bukan output yang bisa ditulis sebagai `expectedOutput`. |
| `input_exhausted` | Program meminta input lebih banyak dari fixture | Periksa jumlah pemanggilan `input()` dan isi `stdin`. |
| `timeout` | Batas eksekusi per kasus tercapai | Tinjau apakah algoritma atau fixture membuat pekerjaan tidak realistis. |
| `output_limit` | stdout melewati batas karakter | Kurangi output jika berlebihan, atau tinjau relevansi tujuan kasus. |
| `cancelled` / `skipped` | Pengguna menghentikan run atau suite berhenti sebelum kasus dijalankan | Bukan hasil lulus. |

Error atau output mismatch pada sebuah kasus tidak otomatis menghentikan kasus berikutnya. Namun Stop manual atau batas suite menghentikan eksekusi selanjutnya. Status suite `passed` hanya bila semua kasus lulus.

## 8. Runtime reuse dan batas isolasi

Runner membuat satu runtime adapter untuk seluruh rangkaian Run All Tests, lalu memanggil `execute()` secara berurutan untuk setiap kasus. Pada setiap kasus, runner membuat ulang input queue, output collector, dan penghitung batas output.

Ini **bukan** bukti bahwa seluruh state interpreter selalu terisolasi seperti menjalankan setiap kasus di proses atau worker yang benar-benar baru. Adapter menggunakan objek Skulpt bersama dan mengandalkan perilaku reset internal pada jalur eksekusi Skulpt. Karena itu:

- Jangan menulis test case yang bergantung pada urutan kasus lain.
- Setiap kasus harus dapat dipahami dan dinilai secara mandiri.
- Hindari ketergantungan pada state global yang sengaja dibuat oleh kasus sebelumnya.
- Jangan menyatakan runner sebagai sandbox aman atau anti-cheat.
- Audit isolasi dengan Skulpt browser aktual tetap bagian dari `PC-RUNTIME-001`; unit test runner bermock tidak membuktikan semua perilaku runtime browser.

## 9. ID, label, dan perubahan versi

- `id` kasus harus lowercase kebab-case dan unik di dalam satu challenge. Gunakan nama yang menjelaskan tujuan kasus, bukan nomor acak tanpa makna.
- `label.id` dan `label.en` wajib ada dan harus menunjuk ke skenario yang sama.
- Hindari mengubah ID kasus tanpa alasan; ID yang stabil memudahkan pembacaan hasil dan pemeliharaan test.
- Naikkan `challengeVersion` jika perubahan `stdin`, jumlah kasus, cakupan penilaian, atau `expectedOutput` mengubah makna/tingkat keberhasilan challenge.
- Perbaikan typo pada label tanpa perubahan makna tidak dengan sendirinya mengharuskan kenaikan versi.

## 10. Checklist review sebelum publish

- [ ] Setiap kasus menguji satu persyaratan atau perilaku yang jelas.
- [ ] Ada 1–20 kasus; semua `id` unik dan sesuai pola lowercase kebab-case.
- [ ] Setiap label mempunyai teks Indonesia dan Inggris yang sepadan.
- [ ] Setiap elemen `stdin` berupa string; panjang array tidak melebihi 100.
- [ ] `[]`, `[""]`, dan beberapa input dipilih sesuai kontrak soal.
- [ ] Jumlah pemanggilan `input()` pada solusi acuan sesuai fixture.
- [ ] Prompt `input()` dimasukkan ke stdout yang diharapkan bila digunakan.
- [ ] Expected output diuji ulang; spasi, baris kosong, dan newline terminal diperiksa.
- [ ] Nilai batas dan edge case ditambahkan hanya bila relevan dengan problem statement.
- [ ] Tidak ada hasil yang bergantung pada random, waktu, jaringan, file eksternal, atau lingkungan perangkat.
- [ ] Kasus tidak bergantung pada urutan atau state kasus sebelumnya.
- [ ] Test case tidak berisi data privat, token, atau klaim bahwa fixture bersifat rahasia.
- [ ] Perubahan penilaian sudah disertai keputusan `challengeVersion` yang tepat.

## 11. Test dan source of truth

Test yang paling relevan:

- `tests/python-challenge-runner.test.mjs`: exact output, line ending, whitespace, prompt, fixture input, kasus berurutan, error, timeout, output limit, Stop, dan kegagalan memuat runtime.
- `tests/python-challenge-content.test.mjs`: validasi seluruh file JSON, keunikan ID/slug/order, bilingual copy, route, dan koneksi UI.
- `src/config/challenges/python/schema.mjs`: validator struktur JSON dan batas field.
- `src/scripts/python-challenge/runner.mjs`: kontrak input/output, status, serta batas suite.
- `src/scripts/playground/adapters/python/skulpt-python-runtime-adapter.mjs`: batas eksekusi dan integrasi Skulpt.

Jalankan dari root repository:

```powershell
npm test
npx astro check
npm run build
```

Unit test runner memakai runtime mock. Untuk mengesahkan perilaku Skulpt 1.2.0 aktual, lakukan browser smoke test terpisah sesuai `PC-RUNTIME-001`. Jangan menandai audit runtime selesai hanya berdasarkan hasil `npm test`.
