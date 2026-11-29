---
title: "Mengapa Saya Bertahan dengan Native Kotlin + XML: Pilihan Teknis Berdasarkan Kondisi Saya"
description: "Pengalaman pribadi memilih Android Native Kotlin dan XML di laptop terbatas, dengan perbandingan yang lebih adil terhadap Jetpack Compose, Flutter, dan React Native."
pubDate: 2026-10-16T10:00:00+07:00
updatedDate: 2026-11-28
coverImage: "../../assets/images/opini-native-kotlin-xml-vs-cross-platform.webp"
enSlug: "why-i-stick-with-native-kotlin-xml"
tags:
  [
    "android-developer",
    "kotlin-android",
    "jetpack-compose",
    "flutter-vs-react-native",
    "opini-teknis",
  ]
isDraft: false
---

Coba buka LinkedIn atau grup komunitas _programmer_ hari ini. Anda pasti akan dihujani oleh narasi seperti: _"Flutter adalah masa depan!"_, _"React Native memangkas waktu development!"_, atau _"Segera tinggalkan XML dan beralihlah ke Jetpack Compose!"_

Narasi tersebut sering kali memicu rasa FOMO (_Fear Of Missing Out_) bagi _developer_ pemula. Namun, pilihan teknologi tidak seharusnya ditentukan oleh tren saja. **Perangkat yang kita miliki, kebutuhan aplikasi, kemampuan tim, dan biaya pemeliharaan** juga perlu dihitung.

Sebagai seorang _Solo Android Developer_ yang juga berprofesi sebagai guru, saya mengembangkan aplikasi dengan laptop kelas pekerja, bukan workstation kelas atas. Pengalaman saya dengan beberapa _toolchain_ tentu dipengaruhi kondisi perangkat dan proyek yang saya kerjakan.

Di artikel ini, saya membagikan alasan pribadi memilih **Native Kotlin dan XML**. Ini bukan pengujian benchmark yang membuktikan satu teknologi selalu lebih cepat, lebih ringan, atau lebih baik daripada yang lain. Hasil di proyek dan perangkat berbeda bisa saja berbeda.

## Ilusi Cross-Platform: Dependency Hell dan Ukuran APK

![Ilustrasi programmer frustrasi menghadapi error dependency package yang usang pada framework cross-platform](../../assets/images/ilustrasi-dependency-hell.webp)

Jauh sebelum saya mendalami bahasa pemrograman Kotlin, cinta pertama saya jatuh pada **[React Native](https://reactnative.dev/)** dan **[Flutter](https://flutter.dev/)**. Janjinya amat manis: tulis kode satu kali, aplikasi bisa berjalan mulus di Android dan iOS.

Namun, pengalaman saya saat itu memunculkan beberapa pertimbangan:

1. **Toolchain dan _Dependency Hell_:** Pada proyek React Native yang pernah saya rawat, folder `node_modules` memakan ruang penyimpanan dan pembaruan paket membutuhkan perhatian. Beberapa _library_ pihak ketiga yang saya gunakan menjadi usang atau tidak cocok dengan versi dependensi lainnya. Ini adalah pengalaman pada proyek saya, bukan berarti setiap proyek React Native pasti mengalami masalah yang sama. React Native juga memerlukan Node.js, JDK, dan Android Studio untuk menyiapkan lingkungan build Android.
2. **Ukuran Aplikasi:** Aplikasi Flutter menyertakan Flutter engine dan framework di paket rilisnya. Karena itu ada ukuran dasar tambahan dibanding aplikasi yang hanya menggunakan komponen UI Android. Namun, tidak tepat menyatakan semua aplikasi sederhana Flutter otomatis berukuran 20 MB atau lebih. Ukuran akhir bergantung pada kode, aset, font, paket pihak ketiga, arsitektur CPU, serta apakah yang diukur adalah debug build, APK rilis, atau ukuran unduhan setelah distribusi melalui Google Play.

Bagi target pengguna saya, ukuran unduhan tetap perlu diperhatikan. Namun, ukuran file bukan satu-satunya alasan pengguna memasang atau menghapus aplikasi. Kinerja, kegunaan, stabilitas, kualitas konten, dan kebutuhan penyimpanan juga berpengaruh. Seperti yang pernah saya singgung dalam **[Bongkar Realita Pendapatan AdMob Indonesia](/blog/realita-pendapatan-admob-indonesia-2026/)**, saya berusaha menjaga pengalaman pengguna dan kestabilan aplikasi.

## Patah Hati dengan Jetpack Compose

Jika _framework_ lintas platform bukan jawabannya, bukankah Google sudah merilis **[Jetpack Compose](https://developer.android.com/compose)** untuk ekosistem Native? Ya, benar. Compose adalah UI _toolkit_ modern yang deklaratif, bersih, dan cepat ditulis.

Namun, pengalaman pribadi saya dengan Compose pada saat itu tidak mulus.

Saat mengikuti pelatihan Android pada 2022, saya menggunakan laptop **Dell Latitude E5450 (Intel Core i5 Gen 5, RAM 16GB, SSD 256GB)**. Ketika mengerjakan proyek tersebut, proses _build_ dan `@Preview` terasa berat: kipas bekerja keras, Android Studio beberapa kali tidak responsif, dan saya harus menunggu cukup lama sebelum bisa melanjutkan pekerjaan.

Pada 2024, setelah beralih ke **Dell Latitude 5300 (Intel Core i5 Gen 8, Windows 11)**, saya mencoba Compose kembali. Pada proyek dan konfigurasi yang saya gunakan, proses _build_ serta pembaruan _preview_ masih terasa mengganggu ritme kerja.

Pengalaman ini tidak membuktikan bahwa Compose selalu berat atau tidak cocok untuk laptop menengah. Beban Android Studio dipengaruhi ukuran proyek, RAM, CPU, konfigurasi Gradle, plugin, serta apakah proses yang berjalan adalah sinkronisasi, kompilasi, atau rendering _preview_. Android Studio sendiri merekomendasikan spesifikasi lebih tinggi untuk proyek yang besar dan kompleks.

Compose tetap merupakan _toolkit_ UI modern yang layak dipertimbangkan. Saya hanya memutuskan bahwa pada kondisi perangkat, proyek, dan alur kerja saya saat itu, XML terasa lebih nyaman.

## Keunggulan Native Kotlin + XML untuk Spesifikasi Terbatas

![Ilustrasi aplikasi Android Native offline-first berukuran sangat kecil di bawah 10 MB dan stabil digunakan](../../assets/images/ilustrasi-offline-first-app.webp)

Akhirnya, saya kembali menggunakan kombinasi **Native Kotlin dan XML**. Bukan karena pilihan lain buruk, melainkan karena kombinasi ini paling sesuai dengan kebutuhan dan alur kerja saya saat itu.

### 1. Alur Kerja UI yang Lebih Nyaman bagi Saya

Saya lebih terbiasa mengatur _layout_ menggunakan XML dan _Design Editor_ Android Studio. Editor tersebut menyediakan tampilan Design dan Blueprint untuk membantu memeriksa hierarki serta tata letak _View_. Pada perangkat saya, alur ini terasa lebih responsif dibandingkan proses _build_ dan _preview_ Compose yang saya alami pada proyek sebelumnya.

Namun, jangan disimpulkan bahwa XML selalu lebih ringan atau Compose selalu berat. Compose memiliki sistem _preview_ tersendiri, sedangkan pengalaman keduanya dapat berubah mengikuti versi Android Studio, konfigurasi proyek, dan perangkat pengembang. XML juga memiliki kompromi: pengelolaan _layout_ kompleks dapat menjadi berlapis dan membutuhkan disiplin struktur.

### 2. Ukuran Paket Aplikasi yang Dapat Saya Kendalikan

Aplikasi **[Asmaul Husna Arti dan Makna](https://play.google.com/store/apps/details?id=audio_dakwah.asmaul_husna_99.audio_belajar_asmaul_husna)** yang saya kembangkan dengan Kotlin dan XML memiliki _output_ APK **di bawah 10 MB** pada build yang saya ukur. Aplikasi ini telah mencapai 50.000+ unduhan.

Saya tidak menganggap angka tersebut sebagai bukti bahwa Native Kotlin selalu lebih kecil daripada Flutter atau React Native. Aplikasi Native juga dapat membesar karena aset, font, SDK, dan dependensi. Sebaliknya, aplikasi Flutter dapat diperkecil dengan menghapus aset yang tidak digunakan, mengoptimalkan dependensi, dan mengukur _release build_. Flutter menyertakan engine yang menambah ukuran dasar beberapa megabyte terkompresi, tetapi ukuran unduhan akhir tetap bergantung pada konfigurasi aplikasi dan perangkat target. Karena itu, bandingkan ukuran unduhan rilis yang setara—bukan debug APK dengan paket rilis atau AAB.

### 3. Penyimpanan Lokal untuk Arsitektur _Offline-First_

Salah satu kebutuhan aplikasi saya adalah tetap dapat dipakai ketika koneksi internet tidak tersedia. Untuk penyimpanan data lokal di Android, saya menggunakan **[Room Database](https://developer.android.com/training/data-storage/room)**, sebuah lapisan abstraksi di atas SQLite yang menjadi bagian dari Android Jetpack.

Room membantu dengan verifikasi query SQL saat kompilasi, anotasi untuk mengurangi _boilerplate_, serta dukungan jalur migrasi database. Itu membuatnya sesuai untuk kebutuhan aplikasi saya. Namun, Room bukan jaminan bahwa aplikasi otomatis kompatibel dengan semua versi Android atau bebas masalah pemeliharaan. Pengembang tetap perlu memeriksa kompatibilitas versi library, menguji migrasi skema, dan merawat dependensi.

Perlu juga dibedakan bahwa Room menangani penyimpanan lokal pada perangkat. Sinkronisasi antarperangkat atau kolaborasi waktu nyata membutuhkan rancangan backend atau layanan tambahan.

## Kesimpulan: Pilih Berdasarkan Kebutuhan, Bukan FOMO

Tidak ada aturan bahwa Jetpack Compose hanya cocok untuk komputer kelas atas, atau Flutter dan React Native hanya layak dipakai oleh tim besar. Pilihan yang tepat bergantung pada jenis aplikasi, target platform, keahlian tim, integrasi native yang dibutuhkan, anggaran pemeliharaan, dan kemampuan perangkat untuk menjalankan toolchain.

Sebagai gambaran:

- **Kotlin + XML (Android Views):** masuk akal jika Anda sudah memiliki basis kode Views, nyaman dengan _layout_ XML, atau membutuhkan integrasi Android native dengan alur kerja yang sudah dikuasai.
- **Kotlin + Jetpack Compose:** layak dipilih untuk UI deklaratif modern pada aplikasi Android. Compose juga dapat berinteroperasi dengan sistem Views, sehingga migrasi bisa dilakukan bertahap.
- **Flutter:** menarik ketika berbagi UI dan logika lintas Android/iOS menjadi prioritas. Ukuran rilis perlu diukur dan dioptimalkan, bukan diasumsikan dari ukuran debug build.
- **React Native:** relevan bagi tim yang ingin menggunakan ekosistem JavaScript/TypeScript dan berbagi keterampilan web, dengan tetap memperhitungkan kebutuhan toolchain serta modul native.

Untuk saya, Native Kotlin + XML masih merupakan pilihan yang produktif dan dapat saya rawat. Pengguna di Play Store tidak menilai framework yang kita pakai; mereka merasakan apakah aplikasi bermanfaat, responsif, stabil, mudah dipakai, dan sesuai kebutuhan.

Jadi, pilih teknologi yang sanggup Anda bangun, uji, rilis, dan pelihara dengan baik. Jangan mengganti _stack_ hanya demi tren—tetapi jangan pula menolak teknologi baru tanpa mengujinya. _Keep it simple, keep coding!_

## Referensi Teknis

- [Android Studio: persyaratan sistem dan rekomendasi perangkat](https://developer.android.com/studio/install)
- [Jetpack Compose: UI Preview dan keterbatasannya](https://developer.android.com/develop/ui/compose/tooling/previews)
- [Android Views: Layout Editor untuk XML](https://developer.android.com/studio/views/layout-editor)
- [Flutter: mengukur dan mengoptimalkan ukuran aplikasi](https://docs.flutter.dev/perf/app-size)
- [Flutter FAQ: ukuran dasar Flutter Engine](https://docs.flutter.dev/resources/faq)
- [React Native: menyiapkan lingkungan pengembangan](https://reactnative.dev/docs/set-up-your-environment)
- [Android Room: penyimpanan data lokal](https://developer.android.com/training/data-storage/room)
