---
title: "Fundamental Python Bab 10: Meracik Cetakan Pabrik (Fungsi / Function)"
description: "Jangan menulis ulang kode yang sama. Pelajari konsep modularitas, beda parameter dan argumen, serta rahasia return melalui pembuatan Fungsi."
pubDate: 2026-10-10T10:45:00+07:00
coverImage: "../../assets/images/bab-10-fungsi-dan-modularitas-python.webp"
tags:
  [
    "tutorial-python",
    "dasar-pemrograman",
    "fungsi",
    "function-python",
    "pemula",
  ]
isDraft: false
---

Selamat! Anda telah mencapai bab puncak dari Seri Fundamental Python ini. Dari **[Bab 5](/blog/bab-5-input-dan-output-python/)** hingga **[Bab 9](/blog/bab-9-perulangan-looping-python/)**, Anda telah menguasai Input, Tipe Data, Operator Matematika, Pengkondisian, dan Perulangan.

Sekarang, bayangkan Anda ingin membuat sebuah aplikasi berskala besar. Di Bab 9, kita belajar bahwa _Looping_ berguna untuk mengeksekusi kode berulang kali di satu tempat yang sama. Namun, bagaimana jika ada satu barisan logika yang sama persis, tetapi Anda butuh memanggilnya di puluhan halaman yang berbeda-beda?

Mengkopi dan mem-_paste_ barisan kode tersebut secara manual di mana-mana adalah sebuah bencana.

## Tragedi UI Android dan Logika Mesin Pabrik

Di awal karier saya sebagai pengembang aplikasi Android (_Android Developer_), saya belum memahami konsep _Design System_ dan Modularisasi. Saat membuat desain antarmuka (UI), saya bisa menulis ulang pengaturan warna, bayangan, dan lengkungan tombol (_button_) di banyak halaman aplikasi. Analogi ini menggambarkan pentingnya memakai ulang bagian kode; satu fungsi saja belum otomatis menjadi sebuah _Design System_.

Suatu hari, saya memutuskan untuk sedikit mengubah warna dasar tombol tersebut. Akibatnya? Saya harus menelusuri ratusan baris kode, membuka puluhan halaman satu per satu, dan merevisi kode warnanya secara manual. Itu adalah mimpi buruk yang sangat membuang waktu dan menguras emosi.

Sejak saat itu, saya sadar akan pentingnya **Modularisasi**. Saya menyadari bahwa bentuk dasar tombol itu semuanya sama. Yang membedakan hanyalah **teks di dalam tombolnya** dan **aksi saat ditekan**. Saya pun menciptakan satu buah cetakan tombol universal (sebuah modul baku). Setelah cetakan itu jadi, saya tidak perlu lagi menulis ulang desain tombol dari nol. Saya cukup "memanggil" cetakan tersebut dan menyisipkan teks yang berbeda-beda.

Di dunia nyata, konsep modularitas ini bekerja persis seperti mesin pabrik. Pabrik otomotif tidak membuat pintu mobil dari nol dengan memanaskan dan menempa besi setiap kali ada pesanan. Mereka membuat satu "cetakan baku". Saat pesanan datang, mereka tinggal memanggil cetakan tersebut.

## Iron Man dan Otomatisasi Zirah

![Ilustrasi Iron Man Suit Up](../../assets/images/ilustrasi-ironman-suits.webp)

Untuk memvisualisasikan cara kerjanya, bayangkan Tony Stark di film _Iron Man_. Saat tiba-tiba diserang musuh di jalanan, Tony Stark tidak punya waktu untuk melebur besi, memasang kabel sirkuit, dan merakit pelontar energi dari awal secara manual.

Jauh hari sebelumnya, ia sudah merakit modul-modul zirah tersebut di laboratoriumnya dan membungkusnya dalam satu sistem cetakan. Saat bahaya datang, ia hanya perlu memanggil satu perintah otomatis (misalnya `deploy_suit()`). Sistem akan langsung bekerja merakit zirahnya secara instan.

Secara teori formal, cetakan mesin atau modul zirah ini kita sebut sebagai **Fungsi (Function)**.
Fungsi adalah blok kode bernama yang didefinisikan untuk melakukan tugas tertentu dan dapat dipanggil dari bagian lain program. Fungsi dapat menerima data melalui parameter dan, jika diperlukan, mengembalikan nilai dengan `return`. Secara sederhana, fungsi adalah "mesin pabrik mini" di dalam program Anda: Anda cukup memasukkan bahan baku, mesin memprosesnya, dan dapat mengeluarkan hasil tanpa Anda perlu mengulang seluruh instruksi.

Di Python, kita menggunakan kata kunci `def` (singkatan dari _Define_ / Definisikan) untuk membangun mesin pabrik kita sendiri.

---

## 1. Merakit Fungsi Dasar (`def`)

Mari kita buat sebuah cetakan sapaan paling sederhana di **[Python Playground](/python-playground/)**.

```python
# Tahap 1: Mendefinisikan fungsi (isi fungsi belum dijalankan)
def sapa_pengunjung():
    print("Selamat datang di aplikasi kami!")
    print("Semoga hari Anda menyenangkan.")

# Tahap 2: Menekan tombol sakelar mesin (Memanggil fungsi)
sapa_pengunjung()
sapa_pengunjung()
```

**Perhatikan:** Saat Python mencapai `def`, definisi fungsi diproses dan nama fungsi diikat ke objek fungsi. Namun, instruksi di dalam bloknya **belum dijalankan** sampai fungsi dipanggil setelah didefinisikan. Karena kita memanggilnya dua kali, sapaannya akan tercetak dua kali tanpa harus menulis ulang kalimat `print`-nya.

## 2. Parameter vs Argumen (Jangan Sampai Tertukar!)

Fungsi di atas terlalu kaku. Bagaimana jika kita ingin menyapanya secara spesifik sesuai nama pengunjungnya? Di sinilah pemula sering kali salah paham dan tertukar istilah. Kita butuh **Parameter** dan **Argumen**.

Perbedaannya sangat jelas secara eksplisit:

- **Parameter:** Adalah nama yang ditulis di dalam tanda kurung saat Anda mendefinisikan fungsi. Ketika fungsi dipanggil, parameter menerima nilai yang dipasangkan dengannya. Ibaratnya, parameter adalah **label tempat bahan baku** di mesin pabrik.
- **Argumen:** Adalah nilai atau ekspresi yang Anda berikan di dalam tanda kurung saat memanggil fungsi. Ibaratnya, argumen adalah **bahan baku sungguhan** yang dimasukkan ke tempat tadi.

```python
# 'nama_user' adalah PARAMETER (Mangkok kosong di dalam cetakan)
def sapa_pengunjung(nama_user):
    print("Selamat datang, " + nama_user + "!")

# "Herdi" dan "Tony Stark" adalah ARGUMEN (Bahan baku nyata yang dikirim masuk)
sapa_pengunjung("Herdi")
sapa_pengunjung("Tony Stark")
```

## 3. Pintu Keluar: `print` vs `return` (Analogi ATM)

![Ilustrasi Mesin ATM Print vs Return](../../assets/images/ilustrasi-mesin-atm.webp)

Ini adalah konsep paling krusial dalam pembuatan fungsi. Apa bedanya fungsi yang menampilkan informasi dengan `print` dan fungsi yang mengembalikan nilai menggunakan `return`? Mari gunakan analogi **Mesin ATM**.

- **Fungsi yang menampilkan hasil dengan `print`:** Ibarat Anda menekan menu **Cek Saldo** di ATM. Mesin menampilkan angka Rp100.000 di layar. Anda bisa melihatnya, tetapi tampilan itu bukan nilai yang dikirim kembali ke bagian program yang memanggil fungsi. Jika fungsi tidak mengembalikan nilai, hasil pemanggilannya adalah `None`.
- **Fungsi yang mengembalikan nilai dengan `return`:** Ibarat mesin ATM memberikan uang hasil transaksi kepada Anda. Dalam program, nilai (_value_) tersebut dikirim kembali ke bagian kode yang memanggil fungsi. Anda bisa menyimpannya ke variabel atau langsung mengolahnya dengan operasi matematika lain.

Mari kita buat kedua fungsi tersebut secara berdampingan agar Anda bisa melihat perbedaannya secara nyata:

```python
# 1. Fungsi TANPA Pengembalian (Simulasi Cek Saldo)
def cek_saldo():
    saldo_sementara = 100000
    print("Saldo Anda saat ini: Rp", saldo_sementara)
    # Nilai hanya dicetak ke layar, tidak bisa diambil/diolah mesin lagi

# 2. Fungsi DENGAN Pengembalian (Simulasi Tarik Tunai)
def hitung_sisa_saldo(saldo, jumlah_tarik):
    return saldo - jumlah_tarik # Nilai hasil perhitungan dikembalikan kepada pemanggil

# ---------------- EKSEKUSI PROGRAM ---------------- #

# Kita panggil fungsi Cek Saldo (Hanya mencetak teks di layar)
cek_saldo()

# Kita hitung sisa saldo setelah menarik uang, lalu simpan nilai baliknya ke variabel
sisa_saldo = hitung_sisa_saldo(100000, 50000)

# Nilai balik tersebut bisa diolah lagi, misalnya dikurangi biaya jajan kopi
print("Saya jajan kopi Rp 20.000, sisa saldo:", sisa_saldo - 20000)
```

Jika `hitung_sisa_saldo` hanya menggunakan `print(saldo - jumlah_tarik)` alih-alih `return`, hasilnya memang tampil di layar, tetapi variabel `sisa_saldo` akan menerima `None`. Akibatnya, operasi pengurangan pada baris terakhir akan gagal karena `None` tidak bisa dikurangi dengan angka. Perlu diingat, ketika Python menjalankan `return`, fungsi langsung selesai; instruksi setelah `return` di dalam fungsi yang sama tidak dijalankan.

---

## Tantangan Terakhir: Boss Fight (Kalkulator Menu)

Ini adalah ujian akhir (_Boss Fight_) Anda. Kita akan merangkai semua ilmu menjadi satu mahakarya: **Program Kalkulator Interaktif Bangun Datar**.

Program ini akan menggunakan perulangan tanpa henti (`while True`) untuk menampilkan menu. Jika pengguna menekan "1", program memanggil Fungsi Luas Segitiga. Jika "2", memanggil Fungsi Luas Persegi Panjang. Jika "3", putaran waktu dihentikan (`break`).

**Tugas Anda:**
Saya telah menyusun kerangka cetakan pabriknya di bawah ini. Tugas Anda adalah melengkapi bagian-bagian yang kosong (`___`) dengan logika sintaks yang tepat, berdasarkan ilmu dari Bab 5 hingga Bab 10!

```python
# 1. Definisikan Fungsi Luas Segitiga (Wajib gunakan return)
def luas_segitiga(alas, tinggi):
    ___ 0.5 * alas * tinggi

# 2. Definisikan Fungsi Luas Persegi Panjang (Wajib gunakan return)
def luas_persegi_panjang(panjang, lebar):
    ___ panjang * lebar

# 3. Perulangan Menu Utama (Time Loop)
___ True:
    print("\n--- MENU KALKULATOR ---")
    print("1. Hitung Luas Segitiga")
    print("2. Hitung Luas Persegi Panjang")
    print("3. Keluar")

    # Input pilihan (Ingat tipe data input selalu teks!)
    pilihan = input("Masukkan pilihan (1/2/3): ")

    ___ pilihan == "1":
        a = float(input("Masukkan alas: "))
        t = float(input("Masukkan tinggi: "))
        # Memanggil fungsi luas_segitiga dan argumennya dicetak
        print("Hasil Luas Segitiga:", luas_segitiga(a, t))

    ___ pilihan == "2":
        p = float(input("Masukkan panjang: "))
        l = float(input("Masukkan lebar: "))
        # Memanggil fungsi luas_persegi_panjang
        print("Hasil Luas Persegi Panjang:", ___(p, l))

    ___ pilihan == "3":
        print("Terima kasih telah menggunakan kalkulator!")
        ___  # Hancurkan perulangan waktu ini!

    ___:
        print("Pilihan tidak valid, coba lagi.")
```

Berhasilkah Anda menyelesaikannya di **[Python Playground](/python-playground/)** dengan struktur fungsi dan indentasi yang benar? Ingat, jika pengguna memasukkan teks yang bukan angka saat program menjalankan `float()`, Python akan memunculkan `ValueError`. Jika iya, salin seluruh kode rampung Anda dan pamerkan di kolom komentar! Anda kini resmi telah menamatkan fondasi dasar logika mesin.

_(Artikel ini adalah Bagian ke-10 sekaligus penutup dari Seri Fundamental Python. Teruslah berkarya, merakit cetakan, dan menulis kode!)_
