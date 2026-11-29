---
title: "Fundamental Python Bab 3: Cara Menulis Algoritma (Cetak Biru Aplikasi)"
description: "Belajar menulis algoritma melalui kalimat deskriptif, flowchart, dan pseudocode. Jangan membuat kode berantakan hanya karena malas merancang cetak biru."
pubDate: 2026-10-10T10:10:00+07:00
updatedDate: 2026-11-29
coverImage: "../../assets/images/bab-3-cara-menulis-algoritma.webp"
tags:
  ["tutorial-python", "dasar-pemrograman", "pseudocode", "flowchart", "pemula"]
isDraft: false
---

Di **[Bab 2 sebelumnya](/blog/bab-2-mengenal-pemrograman-dan-bahasa/)**, kita telah menyadari sebuah ironi besar: komputer adalah mesin yang sangat cepat, tetapi sangat bodoh. Ia menelan instruksi secara harfiah.

Jika kemarin Anda mencoba memecah instruksi "menyuruh robot DUM-E membuka pintu", Anda pasti merasakan betapa melelahkannya menstrukturkan bahasa mesin. Karena komputer menuntut instruksi yang sangat rinci dan kaku, seorang _programmer_ pantang hukumnya langsung mengetik baris kode (_coding_) ketika berhadapan dengan sebuah masalah.

Sama seperti membangun rumah yang membutuhkan gambar rancangan dari arsitek, membangun sebuah aplikasi juga membutuhkan cetak biru (_blueprint_) sebelum diubah menjadi baris kode.

Jika Anda pernah menonton serial _Prison Break_, Anda mungkin ingat Michael Scofield yang merancang rencana pelarian dengan memetakan koridor, jadwal penjaga, dan berbagai hambatan. Ia tidak hanya mengandalkan keberanian; ia menyusun langkah dan memperhitungkan kemungkinan yang dapat terjadi. Itulah analogi sederhana untuk pentingnya merancang algoritma sebelum bertindak.

## Tragedi Kode Berantakan dan Sistem yang Jebol

Dulu, di masa awal saya belajar pemrograman, saya pernah menjadi _developer_ yang arogan. Saya merasa sudah cukup pintar untuk langsung mengeksekusi kode tanpa coret-coret di kertas.

Saat itu, saya sedang membuat fitur autentikasi (_login_). Tanpa merancang alurnya lebih dulu, saya langsung mengetik kode untuk mengecek _email_ dan _password_. Hasilnya, kode saya penuh dengan pengulangan `if` (kondisi) yang bertumpuk-tumpuk. Pengecekan _email_ bercampur dengan pengecekan _password_ sehingga alurnya sulit dibaca dan dirawat.

Aplikasi itu memang berjalan, tapi kodenya sangat panjang dan kotor (_spaghetti code_). Saya sampai pusing sendiri membacanya. Pada akhirnya, saya harus membongkar ulang dan merapikannya dari nol. Membuang waktu berhari-hari untuk sebuah kesalahan yang bisa dihindari jika saya membuat cetak birunya dalam 10 menit.

Dampak dari rancangan alur yang keliru bisa jauh lebih fatal daripada kode yang kotor. Semasa kuliah, saya pernah menemukan celah pada alur pendaftaran sebuah situs kampus ketika memeriksa cara kerjanya. Temuan itu memperlihatkan bahwa pemeriksaan penting dilakukan di sisi _client_ (browser), tetapi tidak ditegakkan kembali di sisi _server_. Akibatnya, pengguna berpotensi melewati alur yang seharusnya wajib dilalui dengan memanipulasi permintaan dari browser.

Pelajaran teknisnya: kode JavaScript di browser tidak boleh dijadikan satu-satunya penjaga akses. Identitas pengguna harus diverifikasi oleh server atau layanan identitas tepercaya. Setelah itu, sisi server harus memeriksa otorisasi (apakah pengguna tersebut berhak mengakses sumber daya atau menjalankan tindakan tertentu). Validasi di sisi _client_ tetap berguna untuk memberi umpan balik cepat, tetapi bukan batas keamanan. Prinsip ini juga dijelaskan dalam panduan [OWASP Authorization Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html) dan [Input Validation Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html).

Pengalaman ini bukan ajakan untuk menguji situs pihak lain tanpa izin. Pengujian keamanan harus dilakukan pada sistem milik sendiri atau dalam ruang lingkup yang secara jelas diizinkan.

Itulah mengapa cetak biru sangat penting: ia membantu kita memikirkan alur normal, kondisi gagal, dan batas kepercayaan sebelum kode dibuat. Namun, rancangan yang baik tetap harus dilengkapi implementasi dan pengujian keamanan.

## 3 Cara Umum Merepresentasikan Algoritma

![Ilustrasi Arsitek Perangkat Lunak](../../assets/images/ilustrasi-arsitek-perangkat-lunak.webp)

Secara teknis, penulisan algoritma itu bersifat bebas. Tidak ada _compiler_ yang akan memberikan layar _error_ merah jika Anda salah eja. Syarat utamanya hanya tiga: **mudah dibaca, mudah dimengerti, dan mudah dipahami**.

Dalam pembelajaran pemrograman, ada beberapa cara umum untuk merepresentasikan algoritma. Tiga bentuk yang sering digunakan adalah kalimat deskriptif, _flowchart_, dan _pseudocode_. Ketiganya membantu menjelaskan alur yang sama dengan cara berbeda; tidak ada satu format _pseudocode_ universal yang wajib dipakai semua orang.

### 1. Kalimat Deskriptif (Teks Prosedur)

Ini adalah penulisan algoritma yang paling mirip dengan bahasa manusia sehari-hari. Strukturnya dibagi menjadi tiga bagian:

- **Judul:** Disertai penjelasan singkat tujuan algoritma.
- **Deklarasi:** Daftar "kardus penyimpanan" atau persiapan (variabel, tipe data, konstanta).
- **Deskripsi:** Langkah-langkah eksekusinya.

Mari kita gunakan satu contoh konsisten: **Menghitung Luas Persegi Panjang**.

**Contoh Kalimat Deskriptif:**

```text
Algoritma Menghitung Luas Persegi Panjang
{ Menghitung luas persegi panjang, mulai dari menerima input panjang dan lebar, menghitung luasnya, dan mencetak/menampilkan hasilnya }

Deklarasi:
panjang = real (bilangan yang dapat memiliki angka desimal)
lebar = real (bilangan yang dapat memiliki angka desimal)
luas = real (bilangan yang dapat memiliki angka desimal)

Deskripsi:
1. Minta pengguna memasukkan nilai panjang.
2. Minta pengguna memasukkan nilai lebar.
3. Hitung luas = panjang * lebar.
4. Tampilkan nilai luas.
```

### 2. Flowchart (Diagram Visual)

![Ilustrasi Flowchart Pemrograman](../../assets/images/flowchart.webp)

_Flowchart_ mengubah langkah-langkah dalam algoritma menjadi diagram. Diagram membantu pembaca melihat urutan proses, arah alur, dan percabangan secara visual. Simbol dokumentasi flowchart memiliki konvensi yang dijelaskan, antara lain, dalam [ISO 5807](https://committee.iso.org/standard/11955.html).

Untuk dasar ini, Anda hanya perlu fokus pada 5 simbol utama:

1. **Terminal (Oval):** Menandakan _Start_ (Mulai) dan _End_ (Selesai).
2. **Flow Lines (Garis alir):** Menghubungkan simbol dan menunjukkan arah aliran. Arah umum sering dibuat dari atas ke bawah atau kiri ke kanan, tetapi garis juga dapat berbalik untuk menggambarkan pengulangan.
3. **Data (Jajar Genjang):** Digunakan untuk proses _Input_ (meminta data) dan _Output_ (menampilkan data).
4. **Process (Persegi Panjang):** Digunakan untuk operasi matematika atau pengisian nilai.
5. **Decision (Belah Ketupat):** Menunjukkan pemeriksaan kondisi dan percabangan alur. Untuk contoh sederhana, keluarannya sering diberi label "Ya" dan "Tidak".

**Contoh Kalimat Flowchart:**
![Flowchart Luas Persegi Panjang](../../assets/images/contoh-flowchart-luas-persgi-panjang.webp)

### 3. Pseudocode (Jembatan Menuju Kode Asli)

![Ilustrasi Pseudocode](../../assets/images/ilustrasi-pseudocode.webp)

_Pseudocode_ secara harfiah berarti "kode semu". Ini adalah cara menuliskan langkah algoritma menggunakan struktur yang menyerupai instruksi program, tetapi tidak terikat pada sintaks bahasa pemrograman tertentu.

Penulisannya dapat dibuat mirip Python atau menggunakan kata-kata seperti `INPUT`, `IF`, `ELSE`, dan `OUTPUT`. Yang terpenting, orang lain dapat memahami alur logikanya. Karena tidak ada satu sintaks universal, gunakan konvensi secara konsisten dan jelaskan bila diperlukan.

**Contoh Pseudocode (Luas Persegi Panjang):**

```text
DEKLARASI
panjang, lebar, luas: real

DESKRIPSI
TULIS "Masukkan panjang:"
BACA panjang
TULIS "Masukkan lebar:"
BACA lebar

luas <- panjang * lebar

TULIS "Luas persegi panjang:", luas
```

Perhatikan bahwa alurnya sudah menjelaskan data yang diminta, proses perhitungan, dan hasil yang ditampilkan. Saat diterjemahkan ke Python, kita masih perlu menyesuaikan sintaks, konversi tipe data, serta cara membaca dan menampilkan input.

---

## Tantangan Bab 3: Menyusun Cetak Biru Pertama Anda

Sebelum kita akhirnya membuka layar hitam dan mengetik kode Python pertama kita di bab selanjutnya, Anda harus membuktikan bahwa Anda bisa merancang sebuah cetak biru dasar.

Kita sudah melihat bagaimana algoritma **Luas Persegi Panjang** ditulis. Sekarang, saya ingin Anda merancang algoritma untuk saudara dekatnya.

**Tugas Anda:**
Tuliskan algoritma dalam bentuk **Pseudocode** untuk menghitung **Luas Segitiga**.
_(Petunjuk rumus: Luas Segitiga = 0.5 × alas × tinggi.)_

Tentukan variabel yang diperlukan, minta pengguna memasukkan nilai alas dan tinggi, hitung luasnya, lalu tampilkan hasil. Gunakan tipe bilangan yang dapat menampung angka desimal. Sebagai latihan, tuliskan juga asumsi yang Anda gunakan, misalnya bahwa alas dan tinggi harus bernilai lebih dari nol. Simpan _pseudocode_ Anda di Notepad atau tuliskan langsung di kolom komentar di bawah!

Di materi selanjutnya, kita akan membawa _pseudocode_ ini ke dalam _Playground_ dan menghidupkannya!

_(Artikel ini adalah Bagian ke-3 dari Seri Fundamental Python)._

[Baca Selanjutnya: Bab 4 - Berkenalan dengan Python & Senjata Kita >>](/blog/bab-4-berkenalan-dengan-python/)
