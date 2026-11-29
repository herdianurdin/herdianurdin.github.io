---
title: "Materi Dasar Komputer: Fungsi Motherboard, CPU, RAM, SSD, dan PSU"
description: "Mengenal fungsi motherboard, CPU, RAM, HDD, SSD, antarmuka SATA dan NVMe, serta cara memilih power supply komputer dengan aman."
pubDate: 2026-11-05T08:00:00+07:00
updatedDate: 2026-11-29
coverImage: "../../assets/images/komponen-inti-komputer-motherboard-cpu-ram-ssd-psu.webp"
tags: ["dasar-komputer", "hardware", "komponen-komputer", "smk-rpl", "smk-tkj"]
isDraft: false
---

Pada **[materi sebelumnya](/blog/cara-kerja-komputer-siklus-input-proses-output/)**, kita sudah sepakat bahwa wujud fisik (raga) komputer membutuhkan _software_ dan instruksi dari _brainware_ agar siklus kerjanya bisa berjalan. Kini, saatnya kita membuka pelindung _casing_ PC dan melihat langsung apa saja "organ dalam" yang menggerakkan mesin tersebut.

Sebagai pemula, mengetahui cara menekan tombol _power_ saja tidaklah cukup. Kamu harus memahami fungsi spesifik dari setiap keping elektronik yang tertanam di dalamnya, agar kelak bisa melakukan perbaikan atau perakitan secara mandiri.

Di Modul 2B ini, kita akan membedah anatomi komponen yang paling krusial: _Motherboard_ sebagai tulang punggung, CPU sebagai otak, PSU sebagai jantung kelistrikan, serta memahami teknologi daya ingat komputer melalui RAM dan media penyimpanan modern (_Storage_).

## 1. Tulang Punggung dan Sang Otak (Motherboard & CPU)

Jika komputer dibongkar, hal pertama yang paling menyita ruang adalah sebuah papan sirkuit raksasa yang menempel di dasar _casing_. Papan ini disebut **[Motherboard](https://id.wikipedia.org/wiki/Papan_induk)** (Papan Induk).

Fungsi utama _motherboard_ adalah menjadi papan utama yang menghubungkan komponen-komponen komputer dan menyediakan jalur komunikasi serta distribusi daya. Di atasnya terdapat soket CPU, slot RAM, slot ekspansi seperti PCIe untuk kartu grafis, konektor penyimpanan, dan berbagai _port_ seperti USB. CPU berkomunikasi langsung dengan beberapa komponen, sedangkan chipset membantu menghubungkan CPU dengan perangkat dan koneksi lainnya. Karena itu, soket, chipset, jenis RAM, dan dukungan antarmuka pada _motherboard_ menentukan komponen apa yang kompatibel. Baca [panduan motherboard dari Intel](https://www.intel.com/content/www/us/en/gaming/resources/how-to-choose-a-motherboard.html).

Di tengah-tengah _motherboard_ tersebut, tertancap sebuah cip berbentuk persegi kecil yang disebut **CPU (Central Processing Unit)**. Jika _motherboard_ adalah tulang punggungnya, maka CPU adalah otaknya.

CPU bertugas menjalankan instruksi program dan melakukan operasi seperti perhitungan serta pengolahan data. CPU bekerja bersama RAM, _cache_, dan komponen lain; CPU tidak menyimpan semua data kerja di dalam dirinya sendiri. Saat bekerja, CPU menghasilkan panas sehingga memerlukan sistem pendingin yang sesuai.

Pada banyak komputer desktop, **thermal paste** atau bahan antarmuka termal ditempatkan di antara penutup prosesor (_Integrated Heat Spreader_ / IHS) dan permukaan pendingin. Bahan ini membantu panas berpindah ke **heatsink** (komponen logam yang menyebarkan panas). Kipas membantu membuang panas dari heatsink; beberapa sistem menggunakan pendingin cair. Thermal paste bukan pelapis agar CPU tidak "meleleh", melainkan membantu perpindahan panas supaya suhu prosesor tetap dalam batas operasi. Beberapa pendingin bawaan sudah memiliki thermal paste yang dipasang dari pabrik. Lihat [panduan Intel tentang thermal interface material](https://www.intel.com/content/www/us/en/support/articles/000037209/processors.html).

## 2. Analogi: Perbedaan RAM dan Penyimpanan

![Ilustrasi dua karakter. Satu karakter berlari sangat cepat namun kehilangan kertas dari tangannya untuk melambangkan RAM, sedangkan karakter lain berjalan santai membawa brankas besi untuk melambangkan Storage](../../assets/images/perbedaan-ram-ssd-analogi-memori.webp)

Banyak siswa baru yang kebingungan mengapa komputer membutuhkan RAM (_Random Access Memory_) dan media penyimpanan seperti HDD atau SSD. Keduanya sama-sama menyimpan data, tetapi memiliki fungsi dan karakteristik berbeda. Untuk membedakannya, saya sering menggunakan analogi meja kerja dan lemari arsip:

1.  **Meja kerja sementara (RAM):**
    RAM menampung instruksi dan data yang sedang dipakai oleh sistem operasi serta aplikasi. Aksesnya cepat, tetapi bersifat sementara (_volatile_). Pada komputer biasa, isi RAM tidak dipertahankan setelah perangkat dimatikan atau kehilangan daya.
2.  **Lemari arsip bermedia cakram (HDD):**
    _Hard Disk Drive_ menyimpan data pada piringan magnetik yang berputar dan menggunakan komponen mekanis untuk membaca atau menulis data. HDD dapat menyimpan data saat komputer mati (_non-volatile_), tetapi aksesnya umumnya lebih lambat daripada SSD. Data tetap dapat hilang akibat kerusakan, penghapusan, atau faktor lainnya, jadi jangan menganggapnya sebagai satu-satunya cadangan.
3.  **Lemari arsip elektronik (SSD):**
    _Solid State Drive_ menyimpan data pada cip memori _flash_ tanpa piringan yang berputar. SSD juga bersifat _non-volatile_, sehingga data tetap tersimpan saat daya dimatikan. SSD umumnya memiliki waktu respons lebih cepat daripada HDD, tetapi kinerja dan ketahanannya berbeda menurut model dan cara penggunaan.

### Mengapa Kapasitas RAM Itu Penting?

Dalam ujian kejuruan, sering muncul pertanyaan esai: _"**Jelaskan hubungan antara kapasitas RAM dengan performa komputer**"_.

Untuk menjawabnya, gunakan logika "Meja Kerja". Anggap RAM sebagai meja tempat kamu membuka buku dan mengerjakan beberapa tugas, sedangkan HDD/SSD adalah lemari arsip untuk menyimpan semua buku. Jika kapasitas RAM terlalu kecil untuk beban kerja, sistem operasi mungkin harus lebih sering memindahkan sebagian data yang jarang dipakai ke penyimpanan (_paging_ atau _swap_). Karena penyimpanan umumnya lebih lambat daripada RAM, komputer dapat terasa tersendat.

Kapasitas RAM yang cukup membantu komputer menjalankan beberapa aplikasi dan menangani data aktif secara bersamaan. Namun, **RAM lebih besar tidak otomatis membuat semua komputer lebih cepat**. Hasilnya bergantung pada kebutuhan aplikasi, CPU, konfigurasi memori, dan apakah kapasitas RAM sebelumnya memang kurang. SSD dapat membantu mengurangi waktu tunggu dibanding HDD, tetapi tidak menggantikan fungsi RAM.

## 3. Komparasi Storage: Mengapa SSD Lebih Cepat dari HDD?

![Ilustrasi perbandingan visual antara bentuk SSD SATA yang berupa kotak pipih lebar di sebelah kiri, dan kepingan cip SSD NVMe M2 yang mungil serta tanpa kabel di sebelah kanan](../../assets/images/perbedaan-ssd-sata-dan-nvme.webp)

Banyak pengguna awam bertanya, mengapa SSD terasa lebih kencang? Jawabannya terletak pada arsitektur fisiknya. HDD mencari data secara mekanik dengan memutar piringan logam, sedangkan SSD membaca data secara elektrik melalui cip memori _flash_ (NAND), persis seperti _flashdisk_ namun berkapasitas raksasa. Ketiadaan komponen mekanik yang berputar ini membuat waktu respons SSD menjadi nyaris instan.

Sebelum membandingkan kecepatannya, kenali dua hal yang sering tercampur: **bentuk fisik (_form factor_)** dan **antarmuka/protokol**. M.2 adalah bentuk modul dan konektornya, bukan nama protokol. SSD M.2 dapat menggunakan antarmuka SATA atau PCIe. NVMe adalah protokol yang umumnya digunakan SSD melalui PCIe. Jadi, tidak semua SSD M.2 otomatis merupakan NVMe. Periksa spesifikasi laptop atau _motherboard_ sebelum membeli. Baca [FAQ Kingston tentang M.2, SATA, dan PCIe](https://www.kingston.com/id/ssd/ssd-faq).

- **SSD SATA 2,5 inci:** Bentuknya seperti kotak pipih dan biasanya memakai kabel data SATA serta kabel daya dari PSU. Ada juga SSD M.2 yang menggunakan antarmuka SATA.
- **SSD NVMe M.2:** Banyak SSD NVMe konsumen berbentuk modul M.2 yang dipasang langsung ke slot M.2 pada _motherboard_ tanpa kabel data terpisah. Namun, slot M.2 harus mendukung PCIe/NVMe dan ukuran modul yang sesuai.

Kecepatan SSD NVMe dipengaruhi oleh generasi PCIe, jumlah jalur (_lanes_), kemampuan SSD, dan dukungan sistem. Anggap generasi PCIe sebagai kapasitas jalan tol, sedangkan _lanes_ seperti jumlah lajurnya. Drive dan slot juga perlu saling mendukung; perangkat yang kompatibel dapat beroperasi pada kemampuan yang lebih rendah jika salah satu pihak membatasi kecepatannya.

Tabel berikut memberikan **gambaran kisaran kecepatan baca berurutan (_sequential read_) pada drive konsumen berkinerja tinggi**, bukan jaminan bahwa setiap produk pada generasi tersebut mencapai angka yang sama:

| Komponen Penyimpanan                 | Teknologi Dasar | Gambaran Kecepatan Baca Berurutan                                        | Antarmuka umum |
| :----------------------------------- | :-------------- | :----------------------------------------------------------------------- | :------------- |
| **HDD 7200 RPM** (putaran per menit) | Cakram magnetik | Sekitar 150–160 MB/s pada contoh drive; bergantung model dan posisi data | SATA           |
| **SSD SATA III**                     | Flash memory    | Hingga sekitar 550 MB/s pada model cepat                                 | SATA           |
| **SSD NVMe Gen 3 x4**                | Flash memory    | Hingga sekitar 3.500 MB/s pada contoh model cepat                        | PCIe 3.0 x4    |
| **SSD NVMe Gen 4 x4**                | Flash memory    | Hingga sekitar 7.450 MB/s pada contoh model cepat                        | PCIe 4.0 x4    |
| **SSD NVMe Gen 5 x4**                | Flash memory    | Hingga sekitar 14.800 MB/s pada contoh model cepat                       | PCIe 5.0 x4    |

Angka tersebut adalah spesifikasi baca berurutan maksimum (_sequential read up to_) dari contoh produk, bukan kecepatan yang dijamin untuk semua SSD pada generasi yang sama. Misalnya, lembar spesifikasi [Samsung 970 EVO Plus (PCIe 3.0)](https://download.semiconductor.samsung.com/resources/data-sheet/Samsung_NVMe_SSD_970_EVO_Plus_Data_Sheet_Rev.3.0_10129514071343.pdf), [Samsung 990 PRO (PCIe 4.0)](https://download.semiconductor.samsung.com/resources/data-sheet/Samsung_NVMe_SSD_990_PRO_Datasheet_Rev.1.0_10129514049640.pdf), dan [Samsung 9100 PRO (PCIe 5.0)](https://download.semiconductor.samsung.com/resources/data-sheet/Samsung_NVMe_SSD_9100_PRO_Datasheet_Rev.2.0_10149814992944.pdf) menunjukkan rating yang berbeda sesuai model dan kapasitas. Hasil nyata juga dipengaruhi kapasitas, suhu, kondisi drive, konfigurasi sistem, dan jenis beban kerja. Membaca satu file besar tidak sama dengan membuka banyak file kecil. Untuk memahami perbedaan bentuk M.2 dan antarmukanya, baca [FAQ Kingston tentang M.2, SATA, dan PCIe](https://www.kingston.com/id/ssd/ssd-faq).

Bagi kamu yang mengambil fokus jurusan RPL, **SSD dapat membuat komputer terasa lebih responsif**, terutama saat membuka aplikasi, memuat proyek, dan mengelola banyak file. Namun, kecepatan proses _build_ atau _compile_ juga dipengaruhi CPU, kapasitas RAM, perangkat lunak, dan kompleksitas proyek. SSD NVMe generasi lebih tinggi tidak otomatis membuat semua pekerjaan harian berkali-kali lebih cepat dibanding SSD SATA.

## 4. Jantung Kelistrikan (PSU) dan Pentingnya Wattage

Komponen terakhir namun tidak kalah penting adalah **Power Supply Unit (PSU)**. Tugas PSU adalah mengubah listrik bolak-balik (AC) dari stopkontak menjadi beberapa keluaran arus searah (DC) dengan tegangan yang dibutuhkan komponen komputer, lalu menyalurkan daya melalui kabel yang sesuai. Pada PSU komputer desktop, keluaran yang umum dikenal antara lain 12V, 5V, dan 3,3V. Motherboard dan perangkat lain kemudian menggunakan jalur daya tersebut sesuai kebutuhannya.

**Memahami Kapasitas Daya (_Wattage_)**

Label PSU biasanya mencantumkan kapasitas daya keluaran, misalnya 450W, 550W, 750W, atau lebih. Watt (W) adalah satuan daya, bukan satuan tegangan. Angka kapasitas PSU menunjukkan batas daya keluaran yang dapat disediakan sesuai spesifikasi; bukan berarti komputer akan terus-menerus memakai daya sebesar angka tersebut. Komponen mengambil daya sesuai beban kerjanya.

Saat memilih PSU, hitung atau perkirakan kebutuhan daya seluruh komponen ketika bekerja berat, perhatikan rekomendasi produsen kartu grafis/prosesor, serta sediakan _headroom_ yang wajar untuk lonjakan beban dan rencana peningkatan perangkat. Karena kebutuhan tiap konfigurasi berbeda, tidak ada aturan universal bahwa sistem dengan kebutuhan 400W selalu harus memakai PSU 550W atau 600W. Gunakan kalkulator daya dan spesifikasi komponen sebagai titik awal, lalu pilih model PSU yang benar-benar memiliki kapasitas keluaran sesuai label dan pengujian yang dapat dipercaya.

**Jangan menilai PSU hanya dari angka watt atau stiker efisiensi.** Sertifikasi seperti 80 PLUS terutama mengukur efisiensi energi, bukan jaminan menyeluruh atas keamanan atau kualitas komponen. Periksa ulasan pengujian independen, kualitas platform, garansi, serta fitur perlindungan seperti _over-voltage protection_ (OVP), _over-current protection_ (OCP), _short-circuit protection_ (SCP), dan _over-temperature protection_ (OTP). Cybenetics, misalnya, memisahkan penilaian efisiensi ETA dari sertifikasi keselamatan SAFE. Baca [penjelasan Cybenetics tentang sertifikasi PSU](https://cybenetics.com/index.php?nLang=en&option=safe-%28psus%29).

PSU berkualitas rendah atau tidak sesuai spesifikasi dapat menyebabkan sistem tidak stabil dan berisiko merusak perangkat. Namun, kerusakan tidak otomatis terjadi hanya karena PSU bekerja mendekati kapasitasnya. Pilih PSU sesuai beban dan gunakan pemasangan listrik yang aman. Jangan membuka casing PSU karena bagian dalamnya dapat menyimpan muatan listrik berbahaya meskipun kabel sudah dicabut.

---

Kini kamu telah mengenal komponen utama komputer: _motherboard_ yang menghubungkan komponen, CPU yang mengeksekusi instruksi, RAM sebagai memori kerja sementara, HDD/SSD sebagai penyimpanan non-volatile, serta PSU yang memasok daya DC ke sistem.

Di **Modul 3** selanjutnya, kita akan beralih ke sesi praktik. Kita akan mengenakan peralatan K3LH (Kesehatan dan Keselamatan Kerja) dan mempraktikkan langsung langkah demi langkah merakit semua kepingan ini menjadi satu sistem komputer yang utuh!
