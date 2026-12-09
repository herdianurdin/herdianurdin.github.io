# Python Challenge — Panduan Authoring Challenge

Panduan ini dipakai saat menambah atau mengubah file JSON challenge. Validator utama adalah `pythonChallengeSchema`; pemeriksaan lintas-file dilengkapi oleh `tests/python-challenge-content.test.mjs`. Jika panduan ini berbeda dari source atau test aktif, source dan test menjadi acuan.

## 1. Lokasi dan cara kerja data

Simpan satu challenge dalam satu file JSON langsung di folder:

```text
src/content/python-challenges/<nama-file>.json
```

Loader pada `src/content.config.ts` hanya mengambil pola `*.json` dari folder tersebut. Jangan menaruh file di subfolder kecuali pola loader diubah terlebih dahulu.

Saat build, Astro memvalidasi seluruh file menggunakan `src/config/challenges/python/schema.mjs`, lalu katalog dan halaman detail statis dibuat untuk bahasa Indonesia dan Inggris. Satu file JSON sudah berisi kedua bahasa; tidak perlu membuat file JSON terpisah untuk ID dan EN.

Nama file mengikuti konvensi yang disarankan: gunakan `challengeId`, misalnya `py-basic-014.json`. Nama file tidak divalidasi oleh schema, tetapi nama yang konsisten memudahkan pemeliharaan.

## 2. Kontrak field JSON

Schema aktif menggunakan `schemaVersion: 1`.

| Field | Tipe dan aturan validator | Keterangan authoring |
|---|---|---|
| `schemaVersion` | Literal angka `1` | Versi struktur JSON, bukan versi materi challenge. Jangan ubah untuk revisi soal biasa. |
| `challengeId` | String lowercase kebab-case: huruf kecil, angka, dan tanda hubung; tidak boleh diawali/diakhiri tanda hubung | ID stabil yang tidak berubah ketika judul atau slug diperbaiki. Harus unik di seluruh collection. |
| `challengeVersion` | Integer positif (`1` atau lebih) | Naikkan ketika definisi/penilaian berubah secara semantik. Digunakan sebagai bagian key progres dan source tersimpan. |
| `slug` | String lowercase kebab-case | Dipakai sebagai URL detail pada kedua bahasa. Harus unik di seluruh collection. |
| `order` | Integer non-negatif (`0` atau lebih) | Menentukan urutan katalog, prasyarat, dan challenge berikutnya. Gunakan nilai yang unik di seluruh collection. |
| `difficulty` | Salah satu: `beginner`, `easy`, `intermediate`, `advanced` | Pilih tingkat kesulitan yang paling sesuai dengan kemampuan yang diuji, bukan panjang instruksi. |
| `tags` | Array berisi 1–10 string lowercase kebab-case | Gunakan tag yang relevan dan konsisten. Label yang belum ada di kamus UI akan ditampilkan dengan tanda hubung diganti spasi. |
| `title` | Object `{ "id": string, "en": string }`; keduanya wajib berisi teks setelah trim | Judul Indonesia dan Inggris harus sepadan maknanya. |
| `problemStatement` | Object `{ "id": string, "en": string }`; keduanya wajib berisi teks setelah trim | Pernyataan masalah yang jelas, mandiri, dan tidak bergantung pada informasi yang hanya ada pada bahasa lain. |
| `instructions` | Object dengan `id` dan `en`; masing-masing array minimal satu string yang tidak kosong setelah trim | Langkah harus paralel dan tidak saling bertentangan antarbahasa. |
| `starterCode` | String | Kode awal yang tampil di editor. Schema mengizinkan string kosong; secara editorial, berikan kerangka awal bila itu membantu tujuan belajar. |
| `testCases` | Array berisi 1–20 object test case | Semua kasus ditampilkan kepada pengguna dan bersifat publik. Tidak ada test tersembunyi. |

### Field di dalam `testCases`

| Field | Tipe dan aturan validator | Keterangan authoring |
|---|---|---|
| `id` | String lowercase kebab-case dan unik di dalam satu challenge | Gunakan ID ringkas yang mudah dikenali, misalnya `sample-1` atau `empty-input`. |
| `label` | Object `{ "id": string, "en": string }`; kedua label wajib terisi | Nama kasus yang terlihat pengguna. |
| `stdin` | Array string, maksimal 100 elemen; boleh kosong | Setiap elemen menyediakan satu jawaban untuk satu pemanggilan `input()`. |
| `expectedOutput` | String | Output yang diharapkan. Perbandingan dilakukan secara exact setelah normalisasi line ending; spasi dan newline terminal tetap bermakna. String kosong valid. |

### Contoh template yang sesuai schema

Contoh berikut menunjukkan bentuk data dan perilaku `stdin`/`expectedOutput`. Ganti ID, slug, materi, dan fixture sebelum menjadikannya challenge baru.

```json
{
  "schemaVersion": 1,
  "challengeId": "py-basic-014",
  "challengeVersion": 1,
  "slug": "jumlah-dua-angka",
  "order": 140,
  "difficulty": "beginner",
  "tags": ["input-output", "arithmetic"],
  "title": {
    "id": "Jumlah Dua Angka",
    "en": "Sum Two Numbers"
  },
  "problemStatement": {
    "id": "Buat program yang membaca dua angka dan menampilkan jumlahnya.",
    "en": "Write a program that reads two numbers and prints their sum."
  },
  "instructions": {
    "id": [
      "Baca dua angka menggunakan input().",
      "Ubah input menjadi bilangan bulat sebelum dijumlahkan.",
      "Tampilkan hasil penjumlahan."
    ],
    "en": [
      "Read two numbers using input().",
      "Convert the input values to integers before adding them.",
      "Print the sum."
    ]
  },
  "starterCode": "angka_pertama = int(input())\nangka_kedua = int(input())\n",
  "testCases": [
    {
      "id": "sample-1",
      "label": {
        "id": "Contoh bilangan kecil",
        "en": "Small numbers"
      },
      "stdin": ["2", "3"],
      "expectedOutput": "5\n"
    },
    {
      "id": "sample-2",
      "label": {
        "id": "Contoh bilangan lebih besar",
        "en": "Larger numbers"
      },
      "stdin": ["10", "20"],
      "expectedOutput": "30\n"
    }
  ]
}
```

Catatan: contoh ID dan `order` di atas hanya template. Pastikan nilainya belum dipakai oleh file lain sebelum menyalin.

## 3. Aturan penting yang tidak seluruhnya berasal dari schema

Schema Zod memvalidasi bentuk satu file. Ada aturan lintas-file yang diperiksa oleh test content:

- `challengeId` harus unik di seluruh collection.
- `slug` harus unik di seluruh collection.
- `order` harus unik di seluruh collection.
- Setiap file challenge harus valid terhadap schema.
- Collection harus memiliki sekurang-kurangnya 13 challenge; test juga memastikan sepuluh challenge tambahan `py-basic-004` sampai `py-basic-013` tetap tersedia.
- Test content memeriksa kelengkapan bilingual pada `title`, `problemStatement`, dan `instructions`, serta keberadaan tag dan test case.

Dengan demikian, menambah file baru saja belum cukup. Jangan mengubah ID atau urutan challenge lama tanpa memeriksa dampaknya pada URL, progres, dan urutan unlock.

## 4. Aturan versi dan identitas

Jangan samakan dua field versi:

- `schemaVersion` berubah ketika struktur/kontrak format JSON berubah dan kode schema/loader ikut diperbarui.
- `challengeVersion` berubah ketika definisi atau penilaian challenge berubah secara semantik.

Naikkan `challengeVersion` ketika perubahan mengubah apa yang harus dilakukan atau bagaimana jawaban dinilai, misalnya perubahan problem, starter code yang mengubah interpretasi tugas, instruksi substantif, kontrak input, daftar test case, atau expected output. Perbaikan typo atau terjemahan yang tidak mengubah tugas tidak wajib menaikkan versi.

Progres dan source disimpan berdasarkan pasangan `challengeId` + `challengeVersion`. Versi baru karena itu menjadi record terpisah; jangan mengandalkan progres versi lama otomatis berpindah ke versi baru.

`challengeId` adalah identitas stabil untuk satu rangkaian challenge. `slug` adalah identitas rute. Pertahankan keduanya jika hanya memperbaiki teks judul. Bila perlu mengubah slug URL, pastikan tautan/SEO dan pasangan halaman ID/EN ikut diperiksa.

## 5. Menulis input dan expected output

`stdin` adalah array string, bukan satu string berisi seluruh input:

```json
"stdin": ["17", "Bandung"]
```

Fixture tersebut memasok `"17"` ke pemanggilan `input()` pertama, lalu `"Bandung"` ke pemanggilan kedua. Perbedaan penting:

- `"stdin": []` berarti program tidak menerima input.
- `"stdin": [""]` berarti ada satu input berupa baris kosong.
- `"stdin": ["a", "b"]` berarti ada dua pemanggilan input yang dilayani.

Jika program meminta input lebih banyak daripada isi array, runner mengembalikan `input_exhausted`. Prompt yang diberikan ke `input("Masukkan angka: ")` ikut ditulis ke stdout dan ikut dibandingkan dengan `expectedOutput`; nilai input yang dibaca tidak otomatis di-echo.

`expectedOutput` harus ditulis sebagai string yang benar-benar dihasilkan program. Contoh `print(5)` biasanya membutuhkan `"5\\n"` pada representasi JSON. Runner menormalisasi `CRLF` dan `CR` menjadi `LF`, tetapi tidak menjalankan `trim()` dan tidak mengabaikan spasi atau newline terminal.

Karena semua test case bersifat publik dan dirender ke halaman detail, jangan menaruh token, data pribadi, jawaban rahasia, atau asumsi anti-cheat di dalam fixture. Tujuannya memberikan umpan balik belajar yang dapat diperiksa pengguna.

## 6. Langkah menambah challenge

1. Baca `schema.mjs` dan beberapa file JSON yang sudah ada sebelum menulis soal baru.
2. Pilih `challengeId`, `slug`, dan `order` yang belum dipakai. Ikuti kebiasaan penamaan repository dan simpan file langsung di `src/content/python-challenges/`.
3. Isi seluruh field berdasarkan tabel schema. Pastikan `title`, `problemStatement`, `instructions`, dan label test case mempunyai versi ID dan EN yang setara.
4. Tulis `starterCode` yang sesuai tujuan belajar. Jalankan secara manual setiap test case pada runtime Python yang dipakai aplikasi sebelum menetapkan `expectedOutput`.
5. Pastikan setiap challenge memiliki minimal satu kasus dan maksimal 20; setiap kasus maksimal 100 nilai `stdin`.
6. Periksa urutan challenge. Karena `order` dipakai untuk katalog dan sequential unlock, jangan menyisipkan urutan baru tanpa memikirkan prasyarat challenge setelahnya.
7. Jalankan validasi dan pemeriksaan proyek sesuai checklist berikut.

## 7. Checklist sebelum publish

- [ ] File berada langsung di `src/content/python-challenges/` dan berekstensi `.json`.
- [ ] JSON dapat diparse dan seluruh field wajib tersedia.
- [ ] `schemaVersion` tetap `1`, kecuali ada perubahan kontrak schema yang disengaja.
- [ ] `challengeId`, `slug`, dan `order` unik di seluruh collection.
- [ ] `challengeVersion` sesuai dampak semantik perubahan.
- [ ] Teks ID dan EN konsisten, jelas, dan tidak saling bertentangan.
- [ ] Difficulty dan 1–10 tags sesuai isi soal.
- [ ] Ada 1–20 test case; ID test case unik di dalam challenge.
- [ ] Jumlah input tiap test case tidak melebihi 100; input kosong dibedakan dari tanpa input.
- [ ] Semua expected output dijalankan ulang dan newline/spasi sudah diperiksa.
- [ ] Tidak ada data privat atau test rahasia karena seluruh fixture tampil pada halaman.
- [ ] Halaman detail ID dan EN menggunakan slug yang sama serta berfungsi.
- [ ] Urutan katalog dan unlock tetap sesuai tujuan belajar.

## 8. Verifikasi lokal

Dari root repository jalankan:

```powershell
npm test
npx astro check
npm run build
```

`tests/python-challenge-content.test.mjs` memvalidasi semua JSON di folder content terhadap schema dan melakukan pemeriksaan lintas-file serta keberadaan route. `npm test` menjalankan seluruh test suite, bukan hanya test content. `astro check` dan production build memastikan collection dapat diproses dan halaman statis dapat dihasilkan.

Jangan menandai authoring selesai hanya karena JSON valid. Baca hasil render halaman ID/EN dan pastikan expected output pada test case benar-benar mewakili tujuan soal.

## 9. Source of truth

- Schema: `src/config/challenges/python/schema.mjs`
- Loader collection: `src/content.config.ts`
- Data: `src/content/python-challenges/*.json`
- Route detail ID/EN: `src/pages/challenges/python/[slug].astro`, `src/pages/en/challenges/python/[slug].astro`
- Test content: `tests/python-challenge-content.test.mjs`
- Runner dan kontrak output: `src/scripts/python-challenge/runner.mjs`
- Runtime limits dan adapter: `src/scripts/playground/adapters/python/skulpt-python-runtime-adapter.mjs`
- Arsitektur keseluruhan: `ARCHITECTURE.md`
