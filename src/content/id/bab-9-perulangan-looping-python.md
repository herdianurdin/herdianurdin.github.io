---
title: "Fundamental Python Bab 9: Menolak Jadi Pekerja Paksa (Perulangan / Looping)"
description: "Kemalasan adalah kebajikan tertinggi seorang programmer. Pelajari cara menyuruh komputer melakukan pekerjaan repetitif dengan for, while, dan break."
pubDate: 2026-10-10T10:40:00+07:00
updatedDate: 2026-11-29
coverImage: "../../assets/images/bab-9-perulangan-looping-python.webp"
tags: ["tutorial-python", "dasar-pemrograman", "looping", "for-while", "pemula"]
isDraft: false
---

Di **[Bab 8 sebelumnya](/blog/bab-8-pengkondisian-if-else-python/)**, kita telah membuat aplikasi kita menjadi lebih cerdas karena mampu mengambil keputusannya sendiri melalui struktur `if-else`. Kini, saatnya kita melipatgandakan kekuatan aplikasi tersebut.

Ada sebuah pepatah terkenal di dunia teknologi: _"Kemalasan adalah sifat terbaik yang bisa dimiliki oleh seorang programmer."_

Tentu saja, ini bukan kemalasan dalam arti berbaring seharian tanpa melakukan apa-apa. Ini adalah kemalasan yang cerdas. Di dunia nyata, kita dipaksa untuk melakukan rutinitas yang repetitif dan membosankan setiap hari—makan, mandi, menempuh perjalanan sekolah atau kantor—dan kita tidak bisa melewatkan siklus tersebut.

Namun, ketika duduk di depan komputer, seorang _programmer_ menolak keras untuk menjadi pekerja manual.

## Otomatisasi dan Menolak Bekerja Dua Kali

Sebagai seorang _developer_, saya mengelola beberapa aplikasi di Google Play Store dan mempublikasikan konten web. Dulu, saya bisa menghabiskan waktu berjam-jam hanya untuk melakukan pekerjaan repetitif: mengklik tombol _rename_ pada ratusan file gambar, atau mengonversi format `.png` ke `.webp` satu per satu. Saya juga harus memantau metrik organik (_App Store Optimization_) aplikasi saya secara manual setiap hari.

Karena merasa "malas" dan kelelahan membuang waktu untuk rutinitas tersebut, saya akhirnya merancang sebuah skrip Python dan perintah otomatis dadakan. Hasilnya? Pekerjaan konversi gambar dan penarikan data metrik yang tadinya memakan waktu berjam-jam, kini selesai hanya dalam satu detik dengan satu kali klik.

Skrip tersebut mengambil alih pekerjaan repetitif itu tanpa pernah mengeluh, tanpa meminta istirahat, dan tanpa melakukan kesalahan (_human error_). Rahasia di balik keajaiban otomatisasi ini adalah konsep yang kita sebut dengan **Perulangan (Looping)**.

Secara teori formal, **Iterasi (Perulangan)** adalah sebuah struktur kontrol aliran (_control flow_) yang memungkinkan satu blok kode dieksekusi berulang kali. Pengulangan dapat dilakukan dengan menelusuri item dalam suatu urutan data, atau selama sebuah kondisi logika masih bernilai benar.

## Doctor Strange dan Jebakan Waktu

![Ilustrasi Doctor Strange Time Loop](../../assets/images/ilustrasi-doctor-strange-time-loop.webp)

Untuk memahami konsep perulangan yang bergantung pada kondisi, ingatlah momen klimaks dalam film _Doctor Strange_ (2016). Strange menghadapi entitas kosmik raksasa bernama Dormammu yang jauh lebih kuat darinya. Ia tahu ia tidak bisa menang secara fisik.

Apa yang ia lakukan? Strange menggunakan sihir untuk menjebak Dormammu di dalam sebuah siklus waktu tanpa batas (_infinite loop_). Setiap kali Dormammu membunuh Strange, waktu mereset dirinya kembali ke awal dengan kalimat ikonik: _"Dormammu, I've come to bargain!"_

Siklus itu berulang ratusan kali dan tidak akan pernah berhenti, KECUALI satu syarat atau kondisi terpenuhi: Dormammu menyerah. Dalam pemrograman, kita menggunakan logika yang sama persis untuk mengeksekusi perulangan.

Di Python, dua bentuk perulangan yang akan kita pelajari adalah **`for` loop** dan **`while` loop**. Keduanya sama-sama mengulang kode, tetapi cara menentukan kapan harus melanjutkan dan berhenti berbeda.

---

## 1. Perulangan `for` (Menelusuri Urutan Data)

Perulangan `for` digunakan untuk **mengambil dan memproses item satu per satu dari suatu urutan atau objek yang bisa ditelusuri (_iterable_)**. Contohnya, kita bisa menelusuri setiap nama dalam daftar, setiap karakter dalam teks, atau deret angka dari `range()`. Jadi, `for` tidak terbatas pada kasus ketika jumlah putarannya sudah diketahui sejak awal.

Untuk latihan awal, kita akan memasangkan `for` dengan fungsi `range()`. Fungsi ini menghasilkan deret bilangan dengan batas akhir yang tidak ikut dimasukkan. Buka **[Python Playground](/python-playground/)** dan jalankan kode ini:

```python
# Komputer akan mengulang kode di bawahnya sebanyak 5 kali
for angka in range(5):
    print("Saya tidak akan mengulangi kesalahan yang sama, janji ke-", angka)
```

Jika Anda menjalankannya, komputer akan mencetak kalimat tersebut lima kali dengan nilai `angka` dari `0` hingga `4` (bukan 1 sampai 5). Mengapa? Karena `range(5)` secara default dimulai dari `0` dan berhenti sebelum mencapai angka `5`. Jadi, nilai yang dihasilkan adalah `0, 1, 2, 3, 4`—tepat lima angka.

Perilaku ini berkaitan dengan konvensi **zero-based indexing**, yaitu penomoran indeks yang dimulai dari nol dan digunakan Python untuk mengakses item dalam urutan data. Namun, bukan berarti semua komputer atau semua proses penghitungan selalu harus dimulai dari nol. Jika Anda ingin deret `1` sampai `5`, tulislah `range(1, 6)`. Anda bisa membaca penjelasan resmi tentang [`for` dan `range()` di dokumentasi Python](https://docs.python.org/3/tutorial/controlflow.html#the-range-function).

## 2. Perulangan Kondisional (`while` Loop)

Berbeda dengan contoh `for` di atas, perulangan `while` akan terus menjalankan blok kode **selama kondisi yang diperiksa bernilai `True`**. Jumlah putarannya sering kali belum diketahui sejak awal karena bergantung pada perubahan kondisi tersebut. Inilah mantra _time-loop_ milik Doctor Strange. Kondisi diperiksa sebelum setiap putaran; ketika hasilnya `False`, perulangan berhenti.

```python
baterai = 3

# Selama nilai baterai lebih besar dari 0, blok di bawah ini terus dieksekusi
while baterai > 0:
    print("Baterai masih ada:", baterai, "persen. Mesin menyala!")

    # Ini sangat PENTING! Kita harus mengurangi nilai baterai
    # Jika tidak dikurangi, baterai akan selalu bernilai 3, dan perulangan tidak akan pernah berhenti!
    baterai = baterai - 1

print("Baterai habis, mesin mati.")
```

## 3. Kendali Putaran (`break` dan `continue`)

![Ilustrasi Kendali Putran](../../assets/images/ilustrasi-kendali-putaran.webp)

Terkadang, Anda ingin menghentikan perulangan sebelum selesai atau melewati sisa pekerjaan pada satu putaran. Untuk mengendalikan perulangan, kita menggunakan dua perintah khusus:

- **`break` (Hentikan):** Langsung mengakhiri perulangan terdalam yang sedang memuat perintah tersebut. Jika perulangan bersarang di dalam perulangan lain, `break` tidak otomatis menghentikan perulangan luarnya.
- **`continue` (Lanjutkan ke putaran berikutnya):** Melewati sisa kode pada putaran yang sedang berjalan, lalu melanjutkan ke iterasi berikutnya. Pada `for`, Python mengambil item berikutnya; pada `while`, kondisi diperiksa kembali.

Perhatikan bedanya dalam kode ini:

```python
for angka in range(1, 6): # Deret angka 1 sampai 5
    if angka == 3:
        continue # Saat angka mencapai 3, abaikan perintah print di bawah, langsung lompat ke 4
    if angka == 5:
        break    # Saat angka mencapai 5, hentikan perulangan sebelum print dijalankan

    print("Mengeksekusi angka:", angka)

# Hasil di layar: 1, 2, dan 4.
# Angka 3 dilewati oleh continue, sedangkan saat mencapai 5
# break menghentikan perulangan sebelum angka 5 dicetak.
# Rujukan: https://docs.python.org/3/tutorial/controlflow.html#break-and-continue-statements
```

---

## Tantangan Bab 9: Membuat Simulasi Login Sederhana

Mari kita padukan ilmu Bab 8 (If-Else) dengan Bab 9 (While Loop & Break).

Bayangkan Anda sedang membuat simulasi pemeriksaan _password_ sederhana di Python Playground. Program akan meminta pengguna memasukkan _password_ berulang kali, lalu berhenti (`break`) ketika input cocok dengan teks rahasia yang sudah ditentukan. Dalam latihan ini, setiap tebakan dimasukkan manual oleh pengguna. Jadi, ini **bukan serangan _brute-force_** yang mencoba kombinasi kata sandi secara otomatis.

**Tugas Anda:**
Saya telah membuat kerangka kodenya di bawah ini, tetapi saya sengaja mengosongkan beberapa perintah kuncinya (ditandai dengan `___`). Lengkapilah kode tersebut di **[Python Playground](/python-playground/)**!

```python
# 'while True' membuat perulangan yang terus berjalan sampai dihentikan, misalnya dengan break
___ True:
    tebakan = ___("Masukkan kata sandi rahasia: ")

    ___ tebakan == "algoritma2026":
        print("Akses Diterima! Selamat datang di sistem.")
        ___ # Hancurkan perulangan abadi ini karena password sudah benar!
    ___:
        print("Akses Ditolak! Coba lagi.")

print("Sistem telah terbuka, perulangan berhenti.")
```

Ganti bagian yang kosong (`___`) dengan logika sintaks yang tepat (`while`, `input`, `if`, `else`, atau `break`). Jika Anda berhasil merakit simulasi tersebut, _copy_ kode utuh Anda dan _paste_ di kolom komentar!

**Catatan keamanan:** Kode ini hanya latihan alur program di Playground, bukan contoh sistem autentikasi untuk aplikasi sungguhan. Kata sandi ditulis langsung di kode dan jumlah percobaan tidak dibatasi. Sistem nyata membutuhkan pengelolaan kredensial dan perlindungan tambahan; jangan gunakan contoh latihan ini untuk menguji akun atau layanan milik pihak lain.

_(Artikel ini adalah Bagian ke-9 dari Seri Fundamental Python)._

[Baca Selanjutnya: Bab 10 - Menyusun Fungsi / Blueprint Terakhir >>](/blog/bab-10-fungsi-dan-modularitas-python/)
