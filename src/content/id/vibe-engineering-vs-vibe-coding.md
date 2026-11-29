---
title: "Vibe Engineering vs Vibe Coding: Analogi Liburan dan Pelajaran dari Firebase"
description: "Pahami pendekatan pengembangan dengan AI melalui studi kasus Python Quest: perencanaan sistem, autentikasi, konkurensi data, dan penggunaan Firebase."
pubDate: 2026-10-19T08:00:00+07:00
updatedDate: 2026-11-28
coverImage: "../../assets/images/vibe-engineering-vs-vibe-coding.webp"
tags:
  [
    "vibe-coding",
    "vibe-engineering",
    "react-js",
    "firebase",
    "studi-kasus",
    "prompt-engineering",
  ]
isDraft: false
---

Di kelas Rekayasa Perangkat Lunak, saya sering melihat siswa yang terkena fenomena FOMO AI—rasa takut tertinggal karena belum menggunakan kecerdasan buatan untuk merakit aplikasi secara instan. Untuk meluruskan pola pikir mereka, saya biasanya menggunakan sebuah analogi liburan.

Bayangkan Anda ingin pergi berlibur.

Jika Anda menggunakan pendekatan **Vibe Coding**, Anda akan langsung melompat ke dalam mobil dan menginjak gas tanpa tahu arah, tanpa rencana anggaran, dan tanpa memesan hotel. Hasilnya? Anda mungkin sampai di suatu tempat, tetapi kemungkinan besar Anda akan tersesat, kehabisan uang, atau tidur di pinggir jalan.

Sebaliknya, **Vibe Engineering** adalah ketika Anda duduk sejenak untuk menyusun rencana. Anda menentukan kota tujuan, menghitung _budget_, membuat _itinerary_ kegiatan, dan memesan tiket sejak jauh hari. Perjalanan Anda menjadi terstruktur, aman, dan efisien.

Analogi ini membantu menjelaskan dua cara menggunakan AI dalam pengembangan perangkat lunak. Di artikel ini, saya akan membahas perencanaan, cara memberi instruksi, serta beberapa masalah yang saya temui saat mengembangkan Python Quest. Istilah **vibe coding** dan **vibe engineering** di sini saya gunakan sebagai istilah populer untuk menggambarkan pendekatan kerja, bukan dua metodologi resmi dengan standar baku. Batas keduanya juga tidak selalu hitam-putih: penggunaan AI secara cepat tetap bisa disertai perencanaan, review, dan pengujian.

Jika Anda belum mengenal istilah dasarnya, mulai dari [Apa Itu Vibe Coding?](/blog/apa-itu-vibe-coding-ai/); artikel ini melanjutkan pembahasan ke proses rekayasa dan studi kasusnya.

## Miskonsepsi AI dan Eksperimen Python Quest

Sebelum kita membedah lebih jauh, ada satu miskonsepsi yang sering mampir ke saya: _"Apakah semua aplikasi buatan Bapak murni hasil ketikan AI?"_

Jawabannya: Tentu tidak. Untuk aplikasi Android yang tayang di Play Store, saya sangat selektif. Saya tetap **[bertahan dengan Native Kotlin dan XML](/blog/opini-native-kotlin-xml-vs-cross-platform/)** karena saya membutuhkan kestabilan arsitektur luring (_offline-first_). Di ekosistem _mobile_ ini, AI hanya saya gunakan sebagai asisten kecil untuk mencari _bug_ pemanggilan iklan (_AdMob_), bukan untuk merakit sistem dari nol.

Namun, untuk ranah pengembangan _web_, ceritanya berbeda. Saya melakukan eksperimen ekstrem menggunakan kecerdasan buatan secara penuh.

Hasil dari eksperimen itu adalah **[Python Quest](https://herdianurdin.my.id/python-quest/)**, sebuah _Learning Management System_ (LMS) interaktif untuk belajar logika pemrograman Python. Proyek inilah yang menjadi medan ujian sesungguhnya untuk melihat batas antara sekadar "memerintah AI" dan "merekayasa sistem dengan AI".

## Praktik Vibe Engineering: Merancang Sebelum Mengetik

![Ilustrasi programmer menyusun cetak biru arsitektur di papan tulis sebelum memberikan instruksi kepada robot AI](../../assets/images/ilustrasi-programmer-dengan-cetak-biru.webp)

Platform Python Quest dibangun menggunakan **[React JS](https://react.dev/)**, di-_hosting_ gratis melalui GitHub Pages, dan ditenagai oleh **[Firebase](https://firebase.google.com/)** untuk sistem autentikasi serta _database_ waktu nyata (_realtime_).

Jika saya langsung meminta AI membuat seluruh sistem tanpa rancangan awal, saya mungkin hanya akan menyuruh mesin: _"Buatkan saya web LMS pakai React dan Firebase."_

Namun, saya memilih pendekatan **vibe engineering**. Langkah yang saya lakukan di awal sama sekali tidak menyentuh kode operasional:

1.  **Perancangan Database:** Saya menyusun rancangan struktur data JSON berdasarkan kebutuhan fitur, pola akses, dan batasan proyek. Saya kemudian meminta **[Google AI Studio (Gemini)](https://aistudio.google.com/)** untuk mengkritik rancangan tersebut. Saran AI tetap saya perlakukan sebagai bahan evaluasi, bukan keputusan final; struktur data, aturan akses, dan cara membaca/menulis harus diperiksa kembali terhadap kebutuhan aplikasi dan dokumentasi Firebase.
2.  **Pembuatan Mock UI:** Setelah rancangan awal ditinjau, saya meminta AI membangun Antarmuka Pengguna (UI) menggunakan data palsu (_mock data_). Pada tahap ini, integrasi autentikasi dan _database_ sengaja ditunda agar tampilan dan alur dasar dapat diuji tanpa mencampur terlalu banyak sumber masalah.
3.  **Audit Arsitektur Visual:** Meskipun sudah dikendalikan, kode UI yang dihasilkan AI masih sering berantakan dan tidak modular (berlawanan dengan **[prinsip dasar UI/UX yang baik](/blog/apa-itu-ui-ux-designer-wireframe-mockup/)**). Saya harus turun tangan melakukan pembersihan (_refactoring_) agar struktur _folder_ dan komponennya rapi sebelum melangkah ke tahap selanjutnya.

## Masalah Integrasi Firebase: Pelajaran dari Python Quest

Walaupun rancangan awal sudah dibuat, integrasi autentikasi dan database tetap membawa risiko baru. Ketika saya menggabungkan antarmuka dengan sistem autentikasi untuk membedakan hak akses _Admin_ dan _Player_, muncul beberapa masalah. Berikut adalah catatan pengalaman saya di proyek tersebut; tanpa meninjau versi kode dan log saat kejadian, saya tidak akan mengklaim satu penyebab teknis sebagai diagnosis pasti:

- **Masalah Routing dan Status Login:** Setelah autentikasi diterapkan, halaman publik seperti _landing page_ sempat ikut terkunci. Salah satu hal yang perlu diperiksa pada pola seperti ini adalah apakah aplikasi sudah menunggu status autentikasi selesai diinisialisasi sebelum menjalankan _route guard_. Firebase menjelaskan bahwa `currentUser` dapat bernilai `null` ketika proses inisialisasi belum selesai; observer `onAuthStateChanged` membantu aplikasi merespons status login yang sudah diketahui. Halaman publik dan halaman yang memang membutuhkan login juga harus dibedakan dengan jelas.
- **Potensi Race Condition:** _Race condition_ bukan sekadar dua pengguna mengirim data pada waktu berdekatan. Masalah ini muncul ketika beberapa operasi berjalan bersamaan dan hasil akhirnya bergantung pada urutan eksekusi—misalnya dua proses membaca lalu menulis ulang nilai yang sama (_read-modify-write_) tanpa mekanisme konflik. Pada Firebase Realtime Database, `set()` mengganti data pada lokasi yang dituju. Untuk item baru dalam daftar, `push()` menghasilkan key unik; untuk perubahan yang bergantung pada nilai terkini di lokasi yang sama, gunakan `runTransaction()` untuk perubahan berbasis nilai terkini, atau operasi atomik seperti `increment()` untuk kasus penghitung. Jadi, dua pemain mengirim kode bersamaan tidak otomatis membuat data tertimpa apabila tiap kiriman disimpan pada lokasi unik. Dalam proyek saya, gejalanya tampak seperti benturan data; penyebab persisnya tetap harus dibuktikan dari struktur path, pola tulis, dan log.
- **Performa dan Penggunaan Firebase:** Saat uji coba dengan sekitar 20 pengguna bersamaan, aplikasi melambat dan penggunaan Firebase meningkat. Namun, jumlah pengguna itu sendiri tidak cukup untuk menyimpulkan bahwa kuota koneksi terlampaui atau satu _query_ menjadi penyebabnya. Pada Realtime Database, penggunaan dipengaruhi antara lain oleh jumlah dan ukuran data yang diunduh, listener yang aktif, query, serta koneksi simultan. Listener `onValue()` pada lokasi yang terlalu tinggi dapat mengirim snapshot besar setiap kali data di bawahnya berubah. Tanpa catatan metrik dari Firebase Usage saat pengujian, saya tidak bisa memastikan komponen kuota mana yang menjadi penyebab utama.

Coba bayangkan jika saya tidak memiliki **[fondasi logika algoritma dasar](/blog/bab-1-mengenal-algoritma-dan-pola-pikir/)**. Saya akan lebih sulit menelusuri masalah alur data, urutan operasi, dan akses pengguna. Fondasi logika membantu mengajukan dugaan yang tepat, tetapi diagnosis tetap perlu dibuktikan melalui pemeriksaan kode, log, dan metrik.

## Dari Prompt Umum ke Instruksi yang Terukur

![Ilustrasi perbandingan dokumen spesifikasi PRD yang tebal dan rapi melawan selembar kertas kosong dengan satu coretan](../../assets/images/ilustrasi-dokumen-prd-vs-dokumen-kosong.webp)

Pelajaran utamanya bukan bahwa prompt pendek selalu buruk atau prompt panjang selalu baik. Instruksi yang efektif memberi konteks yang cukup, batasan, hasil yang diharapkan, serta cara memverifikasi hasilnya. Untuk tugas sederhana, prompt singkat bisa memadai. Untuk sistem yang memiliki banyak peran dan alur data, spesifikasi dan tahapan kerja yang lebih terstruktur akan membantu.

**Contoh instruksi yang terlalu umum:**

> _"Buatkan saya aplikasi LMS seperti Ruangguru pakai React."_

Instruksi ini belum menjelaskan pengguna, fitur, aturan akses, struktur data, atau kriteria penerimaan. AI masih harus menebak banyak keputusan.

**Contoh instruksi yang lebih terarah:**

Sebelum meminta AI menulis kode, siapkan dokumen teknis seperti _Product Requirements Document_ (PRD), _user flow_, model data, aturan akses, dan skenario pengujian. Setelah itu, minta AI mengerjakan satu bagian dengan batasan yang jelas.

> _"Berdasarkan PRD dan user flow terlampir, buat komponen Header dan Sidebar dengan React menggunakan mock data. Jangan hubungkan API atau database pada tahap ini. Sertakan asumsi yang Anda pakai, kondisi loading dan error yang perlu ditangani, serta daftar pemeriksaan agar saya bisa meninjau hasilnya."_

Setelah hasil dibuat, periksa kode, jalankan pengujian, dan tinjau apakah implementasinya benar-benar sesuai kebutuhan. Dokumen dan prompt membantu mengurangi ambiguitas, tetapi tidak menjamin kode bebas bug.

## Kesimpulan

Aplikasi yang dibuat dengan bantuan AI tidak otomatis buruk, sebagaimana aplikasi yang direncanakan panjang juga tidak otomatis benar. Risiko muncul ketika kode diterima tanpa memahami kebutuhan, memeriksa keamanan dan hak akses, menguji skenario nyata, serta memantau kinerja dan biaya.

Jika Anda ingin menggunakan AI secara bertanggung jawab, mulailah dengan masalah yang ingin diselesaikan, susun batasan dan alur sistem, kerjakan secara bertahap, lalu verifikasi hasilnya. Untuk kasus Firebase, pelajari cara menyimpan data, menangani perubahan bersamaan, mengelola listener, dan memantau penggunaan melalui dokumentasi resminya:

- [Membaca dan menulis data di Firebase Realtime Database](https://firebase.google.com/docs/database/web/read-and-write)
- [Batas penggunaan Realtime Database](https://firebase.google.com/docs/database/usage/limits)
- [Memantau penggunaan Realtime Database](https://firebase.google.com/docs/database/usage/monitor-usage)
- [Memulai Firebase Authentication di web](https://firebase.google.com/docs/auth/web/start)

Kecerdasan buatan adalah alat bantu yang kuat. Namun, keputusan desain, pengujian, dan tanggung jawab atas sistem tetap berada pada pengembang.
