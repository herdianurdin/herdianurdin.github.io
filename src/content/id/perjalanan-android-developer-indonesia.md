---
title: "Realitas Solo Android Developer: Bertahan di Ekosistem Google Play Console"
description: "Kisah nyata perjalanan dari blogger pemula, belajar dari tindakan penegakan Google Play, hingga membangun aset digital yang berkelanjutan di tengah kesibukan mengajar."
pubDate: 2026-10-01T09:56:00Z
updatedDate: 2026-11-28
coverImage: "../../assets/images/perjalanan-android-developer-indonesia.webp"
tags: ["solo-developer", "android", "google-play", "jurnal", "kotlin"]
isDraft: false
enSlug: "indonesian-solo-android-developer-journey"
---

Bertahan sebagai _solo developer_ di ekosistem Google Play bukanlah tentang siapa yang bisa membuat aplikasi paling canggih dalam semalam. Ini adalah permainan daya tahan, konsistensi pemeliharaan kode, dan kemampuan menelan ego saat berhadapan dengan penolakan algoritma.

Jauh sebelum saya memahami arsitektur aplikasi berbasis Kotlin atau optimasi _App Store Optimization_ (ASO), perjalanan ini dimulai dari ruang yang jauh lebih berantakan.

## Fase Kebingungan dan Kematian Teknologi

Tahun 2015, saya memulai semuanya sebagai seorang _blogger_ SMP yang labil. Saya membangun blog, melihat grafiknya naik, merasa tidak percaya diri, lalu menghapusnya. Siklus destruktif ini terus berulang. Di era itu, saya belum menyentuh baris kode sama sekali. Pemahaman teknologi saya terbatas pada instalasi ulang sistem operasi, _cleaning_ PC teman, dan bereksperimen dengan Linux Ubuntu.

Memasuki masa SMA (2016-2019), eksplorasi teknologi saya nyaris mati. Tidak ada pelajaran relevan, perangkat yang terbatas, dan kondisi finansial keluarga yang sedang terpuruk menutup akses saya untuk "ngoprek". Fase ini dipenuhi rentetan kegagalan akademis—dari penolakan SNMPTN, kegagalan SBMPTN, hingga tes kedinasan yang nihil hasil. Saya akhirnya masuk ke jurusan Teknik Informatika di sebuah kampus swasta di Cianjur, lebih karena tuntutan keluarga agar anaknya menjadi sarjana daripada ambisi pribadi.

## Pelajaran Pahit dari Akun Konsol Pertama

Tahun 2020 adalah titik balik. Di tengah krisis keuangan dan pandemi COVID-19, saya mulai mengambil berbagai pelatihan gratis di Dicoding—meraba-raba mulai dari _Machine Learning_, _Web Development_, hingga _Android_.

Di tengah keputusasaan mencari arah, saya membuka akun Google Play Console pertama. Karena belum memahami aturan hak cipta dan kebijakan Google, saya merilis kloningan _Flappy Bird_ menggunakan aset dan karakter aslinya. Aplikasi tersebut penuh _bug_, menerima peringatan terkait hak cipta, dan akun pertama saya akhirnya tidak dapat digunakan lagi.

Saya memakai kata _banned_ untuk menceritakan pengalaman itu secara umum. Namun, dalam kebijakan Google Play, penghapusan aplikasi, penangguhan aplikasi, dan terminasi akun adalah tindakan yang berbeda. Status formalnya harus mengikuti notifikasi penegakan yang dikirim Google.

> **Pelajaran Teknis Pertama:** Google Play melarang aplikasi atau akun developer yang melanggar hak kekayaan intelektual. Kegagalan ini memaksa saya memahami bahwa _development_ bukan hanya soal kode yang bisa di-_compile_, tetapi juga orisinalitas, lisensi, dan kepatuhan terhadap kebijakan ekosistem.

> **Catatan kebijakan:** Jika notifikasi Google menyatakan akun benar-benar diterminasi karena pelanggaran _Developer Distribution Agreement_, Google meminta developer untuk tidak mendaftarkan akun Play Console pengganti. Jalur yang tersedia adalah mengajukan banding melalui proses resmi. Kisah pribadi ini bukan anjuran untuk menghindari terminasi dengan membuat akun lain.

Jika ingin membaca refleksi yang lebih luas tentang lisensi, pembajakan, dan penghargaan terhadap karya pengembang, lanjutkan ke [Dari Pembajak Menjadi Pengembang](/blog/etika-software-dan-pembajakan/).

## Pivot ke Native Kotlin dan Kampus Merdeka

Menolak menyerah, saya mengikuti Jabar Coding Camp Batch 1 untuk kelas React Native dan keluar sebagai lulusan terbaik. Namun, tumpukan _framework_ _hybrid_ seperti Flutter dan React Native di otak saya justru membuat bingung. Akhirnya, saya mengambil keputusan arsitektural yang paling krusial: **kembali murni ke pengembangan Android Native menggunakan Kotlin.**

Keputusan ini diperkuat saat saya lolos program Kampus Merdeka bidang Android Developer dari Dicoding. Menjalani program ini bersamaan dengan beban kuliah normal, KKN, dan pengusulan UP—karena kampus tidak memberikan kompensasi jadwal—adalah masa yang paling menguras fisik dan mental. Namun, saya berhasil bertahan dan kembali menjadi lulusan terbaik.

## Merilis Aplikasi Pertama dan Strategi Bertahan

Setelah kasus tersebut, aplikasi berikutnya yang saya terbitkan melalui akun Play Console yang saya gunakan saat ini adalah **[Buku Algoritma dan Pemrograman](https://play.google.com/store/apps/details?id=buku.belajar.algoritmapemrograman)**.

Kurangnya mentor membuat saya buta arah soal monetisasi dan promosi, sampai akhirnya saya mengikuti kelas bersama Pak Rysa Sahrial, _founder_ Aliendroid. Dari sana, pemahaman saya tentang _App Store Optimization_ (ASO), riset kata kunci, tahap produksi, hingga strategi penempatan iklan (AdMob) mulai terbentuk.

| Nama Aplikasi                                                                                                                        | Kategori | Pencapaian & Status                   | Tahun Rilis |
| :----------------------------------------------------------------------------------------------------------------------------------- | :------: | :------------------------------------ | :---------: |
| [Buku Algoritma & Pemrograman](https://play.google.com/store/apps/details?id=buku.belajar.algoritmapemrograman)                      | Edukasi  | Rilis pertama pasca-mentoring.        |    2023     |
| [Asmaul Husna Arti dan Makna](https://play.google.com/store/apps/details?id=audio_dakwah.asmaul_husna_99.audio_belajar_asmaul_husna) |  Religi  | Mendapatkan traksi organik stabil.    |    2024     |
| [Simulasi CPNS](https://play.google.com/store/apps/details?id=tescpnsasn.simulasicatcpns.bimbelcpnsjadiasn)                          | Edukasi  | Top 7 Event (2024), Puncak _revenue_. |    2024     |
| [Tes Potensi Akademik](https://play.google.com/store/apps/details?id=psikotes.tespotensiakademikbappenas.ujiantpa)                   | Edukasi  | Portofolio pelengkap dan aset pasif.  |    2024     |

Aplikasi **[Simulasi CPNS](https://play.google.com/store/apps/details?id=tescpnsasn.simulasicatcpns.bimbelcpnsjadiasn)** menjadi titik puncak. Pada tahun 2024, aplikasi ini menembus _Top 7_ dalam sebuah _event_ dan menghasilkan Rp7,5 juta pertama saya dalam kurun waktu 3 bulan. Angka yang perlahan stabil di kisaran Rp600 ribu hingga Rp1 juta per bulan di tahun-tahun berikutnya (2025-2026).

Bagi sebagian _developer_ korporat, angka ini mungkin terlihat kecil. Namun, mengingat gaji awal saya sebagai guru honorer saat itu hanya Rp500 ribu per bulan (sebelum PPG naik menjadi Rp1,9 juta pada 2026), pendapatan pasif dari Play Console adalah penyambung hidup yang nyata.

## Mengapa Aplikasi Saya Tetap Bertahan?

Banyak _developer_ pemula yang _hype_ di awal lalu menghilang karena aplikasi mereka ditangguhkan ( _suspended_ ) oleh Google. Mengapa aplikasi saya bertahan bertahun-tahun tanpa ada pengembangan fitur baru secara masif? Jawabannya ada pada **rutinitas pemeliharaan teknis**.

Contoh berikut menunjukkan dependensi yang digunakan dalam sebuah proyek Kotlin. Nomor versi di bawah ini adalah versi stabil yang tercantum pada dokumentasi resmi saat artikel diperbarui pada **28 November 2026**. Versi tersebut bukan jaminan akan selalu menjadi versi terbaru; periksa catatan rilis sebelum menerapkannya ke proyek nyata.

```kotlin
// build.gradle.kts (module: app)
val roomVersion = "2.8.5"

dependencies {
    // AndroidX Core KTX
    implementation("androidx.core:core-ktx:1.19.1")

    // Google Mobile Ads SDK
    implementation("com.google.android.gms:play-services-ads:25.5.0")

    // User Messaging Platform untuk mengelola pilihan privasi pengguna
    implementation("com.google.android.ump:user-messaging-platform:4.0.0")

    // Room sebagai lapisan akses database SQLite
    implementation("androidx.room:room-runtime:$roomVersion")
    ksp("androidx.room:room-compiler:$roomVersion")
}
```

Catatan: contoh ini mengasumsikan plugin KSP dan repositori Google Maven sudah dikonfigurasi di proyek. Versi Google Mobile Ads SDK 25.5.0 mensyaratkan `minSdk` 24 atau lebih tinggi. Room membantu mengelola akses SQLite secara lebih terstruktur, tetapi tidak otomatis mencegah _memory leak_.

Saya secara rutin melakukan:

1. Memantau dan memperbarui `targetSdk` sesuai persyaratan Google Play. Per **31 Agustus 2026**, aplikasi baru dan setiap update yang dikirim ke Google Play wajib menargetkan Android 16 (API 36) atau lebih tinggi. Untuk aplikasi yang sudah ada, target minimal API 35 diperlukan agar tetap tersedia bagi pengguna baru pada perangkat dengan Android yang lebih baru. Ketentuan ini berbeda dari `minSdk` dan `compileSdk`.
2. Memperbarui dependensi kunci seperti _Google Mobile Ads SDK_ dan UMP, lalu menguji ulang integrasinya. UMP membantu mengelola pesan serta pilihan privasi dan persetujuan pengguna; penggunaan SDK saja tidak otomatis menjamin kepatuhan terhadap GDPR atau seluruh aturan privasi yang berlaku. Pesan dan alur persetujuan harus dikonfigurasi sesuai kebutuhan aplikasi dan wilayah pengguna.
3. Melakukan perbaikan kode minor (_refactoring_), menguji kompatibilitas, dan memeriksa kembali kebijakan Android serta Google Play setelah perubahan.

## Resolusi Akhir 2026

Hari ini, saya masih menerima penawaran melalui email untuk membeli akun Konsol Developer ini dengan harga $1.000 hingga $2.000. Tawaran itu selalu saya tolak. Penolakan ini juga sejalan dengan kebijakan Google Play: perpindahan kepemilikan akun developer harus melalui proses transfer resmi; jual-beli akun melalui marketplace pihak ketiga atau cara tidak sah dilarang.

Saat ini, keseharian saya dari Senin hingga Sabtu tersita oleh tanggung jawab sebagai guru dan operator sekolah. Perangkat lunak dan perangkat keras saya mulai tertinggal zaman, memori mulai penuh, dan harga komponen terus merangkak naik. Namun, pondasi teknis dan aset digital yang sudah berjalan ini adalah bukti nyata dari hasil jerih payah masa lalu.

Semoga, di akhir tahun 2026 ini, saya bisa kembali menyisihkan waktu dan _budget_ untuk memperbarui "senjata" (_device_), memperdalam ilmu kembali, dan terjun sepenuhnya sebagai _Software Developer_.

## Referensi Kebijakan dan Dokumentasi Teknis

- [Kebijakan Kekayaan Intelektual Google Play](https://support.google.com/googleplay/android-developer/answer/9888072)
- [Status akun, terminasi, dan proses banding Google Play](https://support.google.com/googleplay/android-developer/answer/9023898)
- [Kebijakan transfer kepemilikan akun developer](https://support.google.com/googleplay/android-developer/answer/10788890)
- [Persyaratan Target API Google Play](https://support.google.com/googleplay/android-developer/answer/11926878)
- [Rilis AndroidX Core](https://developer.android.com/jetpack/androidx/releases/core)
- [Panduan Google Mobile Ads SDK untuk Android](https://developers.google.com/admob/android/quick-start)
- [Panduan UMP SDK untuk Android](https://developers.google.com/admob/android/privacy)
- [Rilis AndroidX Room](https://developer.android.com/jetpack/androidx/releases/room)
