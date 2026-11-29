---
title: "Fundamental Python Bab 4: Berkenalan dengan Python dan Senjata Utama Kita"
description: "Kenali alasan Python banyak digunakan untuk belajar pemrograman, otomasi, web, data, dan AI. Pelajari sejarah singkatnya dan jalankan kode pertama Anda."
pubDate: 2026-10-10T10:15:00+07:00
updatedDate: 2026-11-29
coverImage: "../../assets/images/bab-4-berkenalan-dengan-python.webp"
tags: ["tutorial-python", "dasar-pemrograman", "sejarah-python", "pemula"]
isDraft: false
---

Pada **[Bab 3 sebelumnya](/blog/bab-3-cara-menulis-algoritma/)**, Anda telah membuktikan bahwa Anda tidak gegabah. Anda telah berhasil merancang _Pseudocode_ (cetak biru) untuk menghitung luas segitiga. Anda telah menyusun logika dengan aman di atas kertas.

Sekarang, saatnya kita membuka layar hitam sesungguhnya dan menerjemahkan logika tersebut ke dalam bahasa pemrograman tingkat tinggi. Dan bahasa yang akan menemani perjalanan kita adalah **Python**.

Namun, dari ribuan bahasa pemrograman yang ada di dunia, mengapa kita harus repot-repot memilih Python? Mengapa bukan Java, C++, atau JavaScript?

## Keajaiban di Akhir Tahun 2020 (Pengalaman Pribadi)

Saya menemukan jawaban dari pertanyaan di atas melalui pengalaman personal. Tepat di akhir tahun 2020, saya mengikuti kelas _Machine Learning_ dari Dicoding. Sebelumnya, saya adalah pemakai setia bahasa Pascal dan C++.

Di bahasa pemrograman lama seperti C++ atau Java, jika Anda hanya ingin menyuruh komputer menampilkan teks di layar, Anda harus menuliskan ritual kode yang panjang dan kaku:

```cpp
#include <iostream>
int main() {
    std::cout << "Tampilkan teks ini";
    return 0;
}
```

Namun, saat saya masuk ke kelas _Machine Learning_ tersebut dan berkenalan dengan Python, saya benar-benar tercengang. Untuk menampilkan teks yang sama, di Python saya hanya perlu menulis **satu baris** tanpa basa-basi:

```python
print("Tampilkan teks ini")
```

Sintaksnya sangat manusiawi, bersih, ringkas, dan tidak dipenuhi oleh tanda kurung kurawal atau titik koma yang sering membuat _programmer_ frustrasi (seperti yang saya ceritakan di Bab 2). Python benar-benar membiarkan kita fokus pada solusi (algoritma), bukan pada kerumitan tata bahasa.

## Python untuk Otomasi, Data, dan Keamanan

![Ilustrasi Hacker dan Python](../../assets/images/hacker-python.webp)

Di tahun 2020 itu juga, saya sedang gemar-gemarnya mencoba berbagai distro Linux, hingga akhirnya jatuh hati pada Linux Mint edisi Debian. Di dalam ekosistem Linux, saya mencoba mempelajari berbagai _tools_ untuk _cybersecurity_.

Dari pengalaman tersebut, saya mengenal Python sebagai salah satu bahasa yang banyak dipakai untuk membuat _script_ otomasi, mengolah data, membuat prototipe, dan membantu pekerjaan keamanan jaringan. Namun, bukan berarti rata-rata _tools_ keamanan dibuat dengan Python. Ekosistem keamanan juga menggunakan beragam bahasa dan teknologi sesuai kebutuhan alatnya.

Berbekal rasa penasaran, saya pernah membuat eksperimen _bot_ otomatis (_auto-viewer_ YouTube dan _auto-visitor_ situs) menggunakan Python dan _library_ Selenium. Pengalaman itu saya anggap sebagai pelajaran teknis, bukan strategi yang patut ditiru untuk menaikkan angka kunjungan. Menggunakan bot untuk membuat tayangan atau interaksi palsu bertentangan dengan kebijakan platform; lalu lintas otomatis juga dapat dikategorikan sebagai _invalid traffic_ dalam layanan iklan. Otomasi sebaiknya digunakan untuk pekerjaan yang sah, misalnya pengujian aplikasi pada lingkungan uji, bukan memanipulasi metrik publik. [Kebijakan YouTube tentang fake engagement](https://support.google.com/youtube/answer/3399767) dan [kebijakan Google tentang invalid traffic](https://support.google.com/adsense/answer/16737) menjelaskan batasan tersebut.

Python banyak digunakan untuk otomasi, pengembangan _backend_ web, analisis data, komputasi ilmiah, dan _machine learning_. Python juga dapat dipakai untuk membuat aplikasi _desktop_ atau _mobile_ melalui kerangka kerja tertentu, tetapi untuk aplikasi _mobile_ native, Android dan iOS memiliki ekosistem bahasa serta alat pengembangan masing-masing.

Cerita film dan serial kadang menampilkan adegan peretasan dengan terminal yang penuh teks. Namun, adegan fiksi tidak bisa dijadikan bukti bahasa pemrograman apa yang sebenarnya digunakan. Di dunia nyata, bahasa dipilih berdasarkan kebutuhan sistem, perangkat, dan alat yang tersedia.

## Monty Python dan Misteri Logo Ular

![Ilustrasi Sejarah Python](../../assets/images/sejarah-python.webp)

Meskipun saat ini Python banyak digunakan dalam otomasi, data, dan teknologi AI, sejarah kelahirannya ternyata sederhana dan sedikit konyol.

Python mulai dikembangkan oleh **Guido van Rossum** di Belanda pada akhir 1980-an, dan versi awalnya dirilis pada tahun 1991. Nama "Python" bukan diambil dari nama ular piton. Saat mulai mengembangkan bahasa ini, Guido sedang membaca naskah serial komedi BBC _Monty Python's Flying Circus_. Ia menginginkan nama yang pendek, unik, dan sedikit misterius. [FAQ resmi Python menjelaskan asal nama tersebut](https://docs.python.org/3/faq/general.html).

Lalu, mengapa logo Python berbentuk dua ular berwarna biru dan kuning? Menurut FAQ merek dagang Python Software Foundation, bentuk logo tersebut didasarkan pada representasi ular dari kebudayaan Maya. Jadi, logo itu bukan sekadar hasil komunitas yang mengubah nama bahasa menjadi simbol ular. [Penjelasan resmi logo Python](https://www.python.org/psf/trademarks-faq/) dapat dibaca di situs Python Software Foundation.

## Peluang Karier: Dari Pemula hingga Berbagai Industri

Menguasai Python adalah investasi jangka panjang karena bahasa ini digunakan di beberapa bidang yang berbeda. Namun, Python bukan satu-satunya alat dan tidak otomatis menjamin pekerjaan; Anda tetap perlu mempelajari konsep, ekosistem, dan kebutuhan bidang yang dipilih.

- **Web Developer:** Python dapat digunakan untuk pengembangan _backend_ dengan kerangka kerja seperti Django, Flask, atau FastAPI.
- **Data Scientist & AI/ML Engineer:** Menggunakan ekosistem pustaka seperti NumPy, pandas, scikit-learn, dan PyTorch untuk mengolah data, eksperimen, dan membangun model.
- **Automation & Cybersecurity:** Menulis _script_ untuk mengotomatisasi tugas, memproses log, menguji layanan, atau membantu analisis keamanan sesuai izin dan ruang lingkup pengujian.
- **Desktop dan Mobile:** Python memiliki pilihan seperti Tkinter, Kivy, atau BeeWare, tetapi pilihan teknologi harus disesuaikan dengan platform, performa, dan kebutuhan distribusi aplikasi.

## Senjata Kita: Python Playground

![Ilustrasi Cloud Playground](../../assets/images/playground-python.webp)

Biasanya, rintangan terberat bagi pemula (terutama yang memiliki laptop spesifikasi rendah atau prosesor Celeron lama) adalah saat proses instalasi. Menginstal Python, mengatur _Environment Variable_, dan memasang kode editor (IDE) di laptop sering kali menimbulkan banyak _error_ instalasi yang mematikan semangat belajar di hari pertama.

Untuk mengatasi hal tersebut, kita akan melewatkan proses instalasi lokal yang merepotkan. Saya telah menyediakan lingkungan latihan yang bisa dibuka langsung dari _browser_ (misalnya Google Chrome atau Firefox), sehingga Anda tidak perlu memasang Python di laptop terlebih dahulu.

Perkenalkan senjata utama kita selama seri tutorial ini:
👉 **[Python Playground](/python-playground/)**

Ada satu hal penting yang perlu diketahui: Playground ini bukan layanan _cloud_ yang menjalankan kode di server. Editor menggunakan CodeMirror, sedangkan kode Python dijalankan di dalam _browser_ menggunakan Skulpt, yaitu implementasi Python berbasis JavaScript. Artinya, proses eksekusi tetap memakai CPU dan RAM perangkat Anda. Anda tidak perlu memasang Python secara lokal, tetapi performa tetap bergantung pada kemampuan perangkat dan _browser_. Playground ini cocok untuk latihan dasar, bukan pengganti penuh instalasi Python standar; sebagian fitur atau pustaka Python mungkin tidak tersedia. [Dokumentasi Skulpt](https://skulpt.org/) menjelaskan bahwa Skulpt menjalankan Python di _browser_ dan belum mencakup seluruh fitur Python.

Di _website_ tersebut, Anda bisa mengetikkan kode di layar kiri, menekan tombol **Jalankan**, dan melihat hasilnya di layar kanan. Koneksi internet diperlukan untuk membuka halaman dan memuat komponen yang dibutuhkan. Jika program latihan berjalan terlalu lama, Playground akan menghentikan eksekusinya setelah batas waktu yang disediakan.

---

## Tantangan Bab 4: Pemberontakan Pertama Anda

Sepanjang sejarah ilmu komputer, ada sebuah tradisi populer. Banyak tutorial pemrograman memulai bahasa baru dengan mencetak teks `"Hello, World!"` ke layar.

Tradisi itu sudah terlalu membosankan. Kita akan membuat gebrakan baru. Kita akan mendeklarasikan diri kepada komputer bahwa Anda bukan lagi sekadar pengguna, melainkan sang pencipta.

**Tugas Anda:**

1. Buka tautan **[Python Playground](/python-playground/)**.
2. Di kolom teks (editor), ketikkan perintah ini secara persis (perhatikan huruf kecil pada perintah awal dan tanda kutip ganda yang mengapit teks):

```python
print("Halo mesin, saya adalah majikan barumu!")
```

3. Tekan tombol **Jalankan**.

Jika teks tersebut muncul di layar, selamat! Anda baru saja mengeksekusi instruksi Python pertama Anda. Salin (_copy_) baris kode yang berhasil Anda jalankan tersebut, lalu pamerkan di kolom komentar di bawah sebagai tanda absen bahwa mesin telah takluk di tangan Anda!

Di materi selanjutnya, kita akan mulai bermain-main dengan komunikasi interaktif, di mana komputer tidak hanya menampilkan teks, tetapi juga menanyakan informasi kepada Anda.

_(Artikel ini adalah Bagian ke-4 dari Seri Fundamental Python)._

[Baca Selanjutnya: Bab 5 - Berbicara dengan Mesin (Input & Output) >>](/blog/bab-5-input-dan-output-python/)
