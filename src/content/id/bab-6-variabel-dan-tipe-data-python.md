---
title: "Fundamental Python Bab 6: Variabel dan Tipe Data (Menyortir Memori Mesin)"
description: "Jangan biarkan kode Anda menjadi gudang yang berantakan. Pelajari teori formal variabel, aturan penamaan, dan klasifikasi tipe data dasar di Python."
pubDate: 2026-10-10T10:25:00+07:00
updatedDate: 2026-11-29
coverImage: "../../assets/images/bab-6-variabel-dan-tipe-data-python.webp"
tags:
  ["tutorial-python", "dasar-pemrograman", "variabel", "tipe-data", "pemula"]
isDraft: false
---

Pada **[Bab 5 sebelumnya](/blog/bab-5-input-dan-output-python/)**, kita telah membuat komputer mampu mendengarkan ketikan pengguna melalui perintah `input()`. Namun, ada satu celah logika dalam proses tersebut: saat komputer bertanya dan Anda menjawab, ke mana jawaban itu pergi? Jika tidak disimpan, data tersebut akan menguap dan dilupakan oleh mesin sedetik kemudian.

Agar komputer memiliki "ingatan", kita harus mengatur ruang penyimpanannya. Dan berbicara soal ruang penyimpanan, saya memiliki sebuah pengalaman buruk yang tidak akan pernah saya lupakan.

## Tragedi Gudang Arsip dan Logika WALL-E

![Ilustrasi Tragedi Gudang Arsip](../../assets/images/ilustrasi-tragedi-gudang-arsip.webp)

Beberapa tahun yang lalu, saya pernah merangkap tugas untuk mengelola arsip dokumen kesiswaan. Suatu hari, ada pihak yang mendadak membutuhkan satu dokumen Kartu Keluarga spesifik milik seorang siswa.

Itu seharusnya menjadi tugas sederhana. Namun, yang terjadi adalah kepanikan luar biasa. Ribuan dokumen—mulai dari foto, fotokopi ijazah, hingga berkas administrasi guru—semuanya dibuang dan ditumpuk begitu saja ke dalam satu lemari besar tanpa map, tanpa label nama, dan tanpa dipisahkan berdasarkan jenisnya. Saya harus membongkar seluruh isi lemari selama berjam-jam hanya untuk menemukan satu lembar kertas.

Kekacauan semacam inilah yang paling dibenci oleh komputer.

Dalam sistem pemilahan sampah, material biasanya perlu dipisahkan berdasarkan jenisnya agar lebih mudah diproses. Gagasan mengelompokkan barang ini juga mengingatkan saya pada film animasi _WALL-E_, ketika robot kecil itu mengumpulkan dan memadatkan sampah di bumi yang sudah ditinggalkan manusia.

Namun, analogi gudang dan pemilahan ini bukan berarti Python bekerja persis seperti petugas kebersihan. Python justru cukup fleksibel: Anda tidak harus mendeklarasikan tipe data variabel sebelum menggunakannya. Yang perlu kita pahami adalah bagaimana nama dihubungkan dengan nilai, bagaimana nama yang baik ditulis, dan bagaimana Python mengenali tipe suatu nilai.

Untuk mencegah kode Anda menjadi gudang arsip yang berantakan, kita akan mempelajari tiga konsep dasar: **Variabel, Konstanta, dan Tipe Data.**

---

## 1. Variabel dan Konstanta

Dalam analogi dunia nyata, jika memori komputer adalah sebuah gudang besar, nama variabel bisa kita bayangkan seperti label pada map atau kardus. Label membantu kita mengenali barang yang sedang dibicarakan. Namun, jangan menganggap variabel Python sebagai kotak fisik dengan alamat RAM yang tetap.

Secara formal, **nama dalam Python merujuk pada objek**. Ketika kita menulis assignment seperti `umur = 17`, nama `umur` dihubungkan dengan objek bilangan bulat `17`. Jika kemudian kita menulis `umur = 18`, nama tersebut dihubungkan lagi dengan objek `18`. Jadi, variabel lebih tepat dipahami sebagai nama (_identifier_) yang terikat pada suatu objek atau nilai, bukan ruang memori bernama yang harus dideklarasikan terlebih dahulu. Python juga tidak mewajibkan kita menuliskan tipe variabel sebelum menggunakannya.

Contoh variabel di Python:

```python
umur = 17      # Nama 'umur' dihubungkan dengan objek integer 17
umur = 18      # Nama 'umur' sekarang dihubungkan dengan objek integer 18
print(umur)    # Akan mencetak angka 18
```

Penjelasan lebih formal dapat dibaca di dokumentasi Python tentang [pengikatan nama (_name binding_)](https://docs.python.org/3/reference/executionmodel.html#binding-of-names).

Sementara itu, **konstanta** adalah nama yang nilainya dimaksudkan untuk tidak berubah selama program berjalan. Python tidak memiliki kata kunci khusus yang mengunci sebuah nama agar mustahil diberi nilai baru. Karena itu, penulisan nama dengan **HURUF KAPITAL DAN GARIS BAWAH** merupakan konvensi agar programmer lain tahu bahwa nilai tersebut dimaksudkan sebagai konstanta. Ini adalah aturan gaya penulisan, bukan larangan yang ditegakkan otomatis oleh Python.

```python
PI = 3.14
GRAVITASI = 9.8
```

Konvensi penulisan konstanta dengan huruf kapital juga tercantum dalam [PEP 8](https://peps.python.org/pep-0008/#constants).

## 2. Aturan Penamaan Variabel (Identifier)

Sama halnya dengan map arsip yang membutuhkan label jelas agar mudah dicari, penamaan variabel (_identifier_) tidak boleh dilakukan sembarangan.

Saat me-_review_ kode milik orang lain, momen paling menjengkelkan adalah ketika saya menemukan variabel dengan nama satu huruf seperti `t`, `x`, `y`, atau singkatan aneh seperti `dt1`. Membaca kode seperti itu memaksa saya berubah menjadi _Sherlock Holmes_, memecahkan misteri ratusan baris kode hanya untuk menebak data apa yang sebenarnya sedang disimpan di dalam variabel `t` tersebut.

**Aturan Emas:** Nama variabel harus mendeskripsikan secara jelas nilai yang ditampungnya.

Nama identifier tidak boleh memakai spasi. Dalam Python, nama umumnya ditulis menggunakan huruf, angka, dan garis bawah (`_`); angka tidak boleh menjadi karakter pertama. Huruf besar dan kecil juga dibedakan, sehingga `nama_siswa` dan `Nama_Siswa` adalah dua nama yang berbeda.

Ada beberapa gaya penulisan nama yang sering ditemui:

- `camelCase`: Kata pertama diawali huruf kecil, kata berikutnya diawali huruf besar. (Contoh: `namaLengkapSiswa`)
- `PascalCase` atau `CapWords`: Setiap kata diawali huruf besar. (Contoh: `NamaLengkapSiswa`). Gaya ini lazim dipakai untuk nama kelas Python.
- `kebab-case`: Kata dipisahkan dengan tanda strip. (Contoh: `nama-lengkap-siswa`). **Gaya ini tidak dapat dipakai sebagai identifier Python**, karena tanda strip (`-`) merupakan operator pengurangan.
- `snake_case`: Kata dipisahkan dengan garis bawah / _underscore_. (Contoh: `nama_lengkap_siswa`).

**Catatan:** Untuk nama variabel dan fungsi, pedoman gaya Python [PEP 8](https://peps.python.org/pep-0008/#function-and-variable-names) merekomendasikan huruf kecil dengan garis bawah jika diperlukan, yaitu **`snake_case`**. Nama kelas biasanya menggunakan `PascalCase`, sedangkan nama konstanta biasanya menggunakan huruf kapital.

Ada beberapa aturan sintaks yang perlu diperhatikan:

1. Nama tidak boleh diawali angka. (Contoh salah: `1nama = "Budi"`)
2. Nama tidak boleh mengandung spasi atau tanda baca/operator seperti `-` dan `@`. Garis bawah (`_`) boleh digunakan. (Contoh salah: `nama-siswa = "Budi"`)
3. Nama tidak boleh sama dengan kata kunci Python (_keyword_), seperti `if`, `for`, `class`, `True`, atau `False`. (Contoh salah: `if = 10`)

**Jangan samakan kata kunci dengan nama bawaan (_built-in_) Python.** `print`, `list`, dan `str` bukan kata kunci, sehingga secara sintaksis nama-nama itu boleh saja dipakai sebagai variabel. Namun, sebaiknya dihindari karena akan menutupi fungsi bawaan dengan nama yang sama. Misalnya, setelah `print = "Budi"`, pemanggilan `print("Halo")` tidak lagi memanggil fungsi `print` bawaan.

Aturan identifier dan daftar kata kunci dapat dilihat pada [dokumentasi resmi Python](https://docs.python.org/3/reference/lexical_analysis.html#identifiers).

## 3. Tipe Data Dasar

![Ilustrasi Tipe Data Dasar](../../assets/images/ilustrasi-tipe-data-dasar.webp)

Setelah mengenal nama variabel, hal selanjutnya adalah memahami **tipe data** dari nilai yang dihubungkan dengan nama tersebut.

Secara sederhana, **tipe data** menunjukkan jenis suatu objek dan memengaruhi operasi yang dapat dilakukan terhadapnya. Python menggunakan sistem tipe dinamis: tipe melekat pada objek atau nilai, bukan ditetapkan secara permanen pada nama variabel. Karena itu, nama yang sama dapat dihubungkan dengan nilai dari tipe berbeda pada waktu yang berbeda.

Berikut adalah empat tipe data dasar yang baik untuk mulai Anda kuasai. Ini bukan daftar seluruh tipe data yang tersedia di Python:

- **String (`str`):** Tipe data untuk teks, seperti nama, kalimat, atau nomor telepon yang tidak akan dihitung sebagai angka. Nilai string ditulis di antara tanda kutip tunggal (`'...'`) atau ganda (`"..."`). Python juga mendukung tanda kutip tiga untuk teks beberapa baris.
  ```python
  nama_aplikasi = "Buku Algoritma"
  nomor_hp = "08123456789"
  ```
- **Integer (`int`):** Tipe data untuk bilangan bulat, tanpa bagian pecahan. Nilainya bisa positif, negatif, atau nol, dan ditulis tanpa tanda kutip. Python mendukung bilangan bulat dengan presisi arbitrer, selama memori yang tersedia mencukupi.
  ```python
  jumlah_unduhan = 4500
  suhu_ruangan = -5
  ```
- **Float (`float`):** Tipe data untuk bilangan pecahan (floating-point). Dalam penulisan angka desimal Python, **pemisah desimal menggunakan titik (`.`), bukan koma (`,`)**.
  ```python
  berat_badan = 65.5
  rating_aplikasi = 4.8
  ```
  Perlu diingat, `float` umumnya menggunakan representasi biner sehingga beberapa pecahan desimal tidak dapat disimpan secara tepat. Untuk perhitungan keuangan yang membutuhkan presisi desimal, Python menyediakan modul [`decimal`](https://docs.python.org/3/library/decimal.html).
- **Boolean (`bool`):** Tipe data untuk nilai logika yang hanya memiliki dua kemungkinan: `True` (Benar) atau `False` (Salah). **Huruf pertamanya wajib kapital**. Tipe data ini ibarat sakelar untuk menentukan kondisi logika hidup atau mati.
  ```python
  status_aktif = True
  sedang_hujan = False
  ```

Untuk melihat tipe suatu nilai secara langsung, Anda dapat menggunakan fungsi bawaan `type()`:

```python
print(type("Halo"))  # <class 'str'>
print(type(17))      # <class 'int'>
print(type(4.8))     # <class 'float'>
print(type(True))    # <class 'bool'>
```

Dokumentasi Python juga menjelaskan tipe numerik [`int` dan `float`](https://docs.python.org/3/library/stdtypes.html#numeric-types-int-float-complex).

---

## Tantangan Bab 6: Misi Inspeksi Sintaks

Pemahaman terhadap aturan variabel dan tipe data adalah pondasi yang tidak bisa ditawar. Mari kita uji ketajaman mata Anda dalam melakukan inspeksi kode.

**Tugas Anda:**
Di bawah ini terdapat empat baris kode Python yang ditulis oleh _programmer_ ceroboh. Perhatikan baik-baik: tidak semuanya salah secara sintaks. Ada nama yang valid tetapi kurang deskriptif atau tidak mengikuti gaya penulisan Python, dan ada pula yang benar-benar membuat sintaks gagal.

```python
x = "Buku Algoritma"
2data = 2026
status-aktif = True
UangSaku = 15000.50
```

1. **Perbaiki keempat nama variabel di atas** agar menjadi deskriptif, menggunakan standar penulisan _snake_case_, dan tetap valid sebagai identifier Python. (Hindari penggunaan nama yang terlalu umum seperti `x` atau nama yang diawali angka seperti `2data`).
2. Tentukan apa **Tipe Data** dari masing-masing nilai di atas secara berurutan!

Ingat: `x` dan `UangSaku` sebenarnya valid secara sintaks, tetapi kurang sesuai dengan pedoman penamaan yang digunakan dalam latihan ini. Sebaliknya, `2data` tidak valid karena diawali angka, sedangkan `status-aktif` bukan satu identifier karena tanda strip dibaca sebagai operator pengurangan.

Silakan tuliskan jawaban perbaikan variabel dan analisis tipe data Anda di kolom komentar di bawah ini! Jangan biarkan sistem menolak kode Anda!

_(Artikel ini adalah Bagian ke-6 dari Seri Fundamental Python)._

[Baca Selanjutnya: Bab 7 - Operator (Matematika Mesin) >>](/blog/bab-7-operator-aritmatika-python/)
