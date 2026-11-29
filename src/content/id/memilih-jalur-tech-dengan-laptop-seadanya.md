---
title: "Quarter-Life Crisis di Ruang BEM: Memilih Jalur Tech dengan Laptop Seadanya"
description: "Kisah nyata dari semester 7: kepanikan pra-kelulusan, keterbatasan laptop, pengalaman Kampus Merdeka, dan pertimbangan memilih bidang Web, Mobile, Game, atau Machine Learning."
pubDate: 2026-10-07T16:00:00+07:00
updatedDate: 2026-11-29
coverImage: "../../assets/images/quarter-life-crisis-tech-path.webp"
tags: ["jurnal", "software-engineer", "kampus-merdeka", "mindset", "kehidupan"]
isDraft: false
enSlug: "choosing-tech-path-low-end-laptop"
---

Di tahun 2022, saat kami menginjak semester 7, sebuah diskusi krisis eksistensial meledak di ruang sekretariat BEM Fakultas Teknik. Di luar ruangan, suara tawa mahasiswa lain yang sedang asyik "mabar" menggema di lorong kampus tanpa beban. Namun di dalam ruangan itu, saya dan dua orang teman dihadapkan pada realitas yang menakutkan: status mahasiswa kami akan segera _expired_, modal kuliah yang keluar sudah sangat banyak, namun _skill_ kami untuk menghadapi dunia industri masih nol besar.

Saat itu, saya masih seorang generalis—bisa sedikit-sedikit tentang banyak hal, namun tidak menguasai apa pun. Diskusi kami berpusat pada satu pertanyaan krusial: _"Untuk mengejar Usulan Penelitian (UP) dan persiapan kerja nanti, kita harus fokus ke bidang software engineering yang mana?"_

## Janji Manis Kampus Merdeka dan Realita Hardware

Sebelum membedah ranah teknologi, kami sempat merencanakan pelarian melalui program Kampus Merdeka. Ekspektasi kami saat itu sangat tinggi: mendapat ilmu industri, menghindari kelas kampus yang monoton, dan tentunya, mendapat suntikan uang saku untuk bertahan hidup.

Kenyataannya tidak sesuai ekspektasi kami. Dalam informasi yang kami terima untuk skema _batch_ 3 yang kami ikuti, uang saku yang kami harapkan tidak tersedia. Di sisi lain, pengaturan konversi SKS di kampus tidak berjalan seperti yang kami pahami sejak awal, sehingga kami tetap harus mengikuti kelas reguler di tengah jadwal KKN, usulan penelitian, dan proyek Kampus Merdeka. Teman saya yang jago desain akhirnya membatalkan keikutsertaannya. Saya dan satu teman lain memilih tetap lanjut. Ini adalah pengalaman kelompok kami saat itu, bukan gambaran yang otomatis berlaku untuk semua peserta atau semua kampus.

Di tengah keputusasaan itu, kami membedah spesifikasi laptop yang kami miliki untuk menentukan bidang apa yang sanggup kami garap. Kami tertawa miris. Di antara kami, laptop saya—sebuah Dell Latitude E5450 (Core i5 Gen 5, RAM 16GB, SSD 256GB)—adalah kasta tertinggi. Teman-teman saya harus bertempur menggunakan laptop prosesor Celeron lama dengan RAM yang hanya 4 hingga 8 GB.

## Membedah 4 Pilar Teknologi (Berdasarkan Spesifikasi Pas-Pasan)

Dengan modal perangkat seadanya, saya mulai menjabarkan realita dari keempat bidang utama dalam pengembangan perangkat lunak kepada mereka:

### 1. Web Development: Kanvas Luas Penyelamat Celeron

Saya menjelaskan bahwa bidang web sangat luas. Kita bisa memulai dari halaman statis, lalu berkembang ke aplikasi interaktif, _Progressive Web Apps_ (PWA), dan _Single Page Applications_ (SPA). PWA dapat dipasang dan memanfaatkan kemampuan tertentu dari browser serta perangkat, tetapi tidak otomatis memiliki seluruh kemampuan atau perilaku aplikasi _native_. SPA sendiri adalah pola arsitektur aplikasi web, bukan teknologi khusus untuk membuat _game_; game berbasis web bisa dibuat dengan JavaScript dan teknologi grafis web.

- **Pondasi Dasar:** HTML, CSS, dan JavaScript murni (manipulasi DOM, bukan sekadar algoritma dasar).
- **Ekosistem:** Di _frontend_, Anda akan bertemu Node.js, TypeScript, dan _framework_ raksasa seperti React.js atau Next.js. Di _backend_, bahasanya lebih bervariasi.
- **Realita Hardware:** Ini sering menjadi titik awal yang relatif ringan. Untuk HTML, CSS, dan JavaScript sederhana, _code editor_ dan browser sudah cukup. Beban akan bertambah saat proyek memakai Node.js, _bundler_, _framework_, database lokal, banyak tab browser, atau proses _build_ sekaligus. Karena itu, jangan menganggap semua laptop Celeron pasti nyaman menjalankan setiap _toolchain_ web.
- **Tantangan:** Karena ekosistem dan peluang kerjanya teramat sangat luas, jika tidak ada pengarahan, Anda bisa hilang arah di tengah jalan.

### 2. Mobile Development: Perang Arsitektur

Untuk pengembangan aplikasi ponsel, dua ekosistem yang paling sering ditemui adalah Android dan iOS. Ada jalur _native_ dan _cross-platform_. Untuk membangun, menandatangani, dan menjalankan alur pengembangan iOS secara lokal, tool resmi Apple adalah Xcode yang berjalan di macOS. Tanpa Mac, Anda masih bisa belajar bahasa atau menulis kode lintas platform, tetapi untuk proses build dan pengujian iOS biasanya Anda memerlukan akses ke Mac sendiri atau layanan build berbasis Mac. Tidak perlu mengambil jalan pintas dengan sistem operasi yang tidak didukung.

- **Native (Android Studio/Kotlin):** Memberi akses langsung ke API dan komponen platform Android. Kotlin tidak otomatis membuat semua aplikasi lebih cepat; kinerja tetap bergantung pada desain dan implementasi. Android Studio juga cukup menuntut sumber daya. Dokumentasi saat ini mencantumkan minimum 8 GB RAM untuk IDE dan 16 GB untuk IDE bersama emulator, dengan rekomendasi 32 GB. Persyaratan ini berubah dari waktu ke waktu, jadi jangan digunakan untuk menilai secara retroaktif semua pengalaman laptop pada 2022. Pada perangkat terbatas, menguji lewat ponsel Android fisik dapat mengurangi beban dibanding menjalankan emulator.
- **Cross-Platform (Flutter):** Memungkinkan banyak bagian aplikasi dibuat dari satu basis kode untuk beberapa platform. Fitur _Hot Reload_ membantu melihat perubahan kode Dart dengan cepat saat aplikasi berjalan dalam mode _debug_, tetapi tidak menggantikan seluruh proses build; perubahan kode _native_ tetap memerlukan _full restart_. Flutter juga tidak otomatis lebih mudah atau selalu lebih lambat daripada aplikasi _native_. Kinerja dan kebutuhan perangkat bergantung pada UI, plugin, target platform, serta skala proyek. Dalam pengalaman kami saat itu, teman saya akhirnya mencoba beralih ke Flutter karena alur kerjanya lebih sesuai dengan perangkat dan kebutuhannya.

### 3. Game Development: Jebakan Fisika dan Blue Screen

Teman saya yang menyukai desain karakter awalnya merasa ini adalah jalurnya. Kebutuhan matematika dalam _game development_ bergantung pada jenis game dan peran yang dikerjakan. Game 2D sederhana bisa dimulai dengan logika, koordinat, dan aritmetika dasar. Trigonometri, vektor, matriks, dan fisika simulasi akan semakin penting ketika proyek bergerak ke mekanika yang lebih kompleks, 3D, animasi, atau simulasi.

- **Tantangan Ekosistem:** Waktu _development_ sangat lama karena harus memikirkan cerita, karakter, dan aset visual.
- **Tragedi Hardware:** Teman saya pernah memasang Unity dari sumber yang tidak resmi. Pada periode itu laptopnya mengalami _freeze_ dan _blue screen_. Saya tidak bisa memastikan bahwa sumber instalasi atau Unity menjadi penyebab langsung; kondisi perangkat, driver, sistem operasi, dan beban proyek juga dapat berpengaruh. Ia sempat mencoba Godot. Engine ini memiliki kebutuhan minimum yang relatif rendah untuk proyek sederhana—dokumentasi resminya mencantumkan 4 GB RAM minimum dan 8 GB rekomendasi untuk editor desktop—tetapi kebutuhan nyata tetap bergantung pada renderer, aset, dan kompleksitas game. Pada akhirnya, ia beralih membuat web jualan desain untuk tugas akhirnya (meski sekadar purwarupa penelitian).

### 4. Machine Learning & AI: Ranah Kaum Puris

Machine Learning dan AI memang membutuhkan kemauan untuk belajar matematika, membaca dokumentasi, dan bereksperimen. Namun, tidak semua pekerjaan di bidang ini menuntut tingkat matematika atau perangkat yang sama.

- **Fondasi matematika:** Aljabar, statistika, dan konsep aljabar linear sangat membantu untuk memahami model. Kalkulus lebih dibutuhkan pada topik lanjutan; Google Machine Learning Crash Course, misalnya, menyebut kalkulus sebagai bekal opsional untuk pemahaman lebih mendalam.
- **Jenis pekerjaan:** Mengintegrasikan model melalui API atau menggunakan model yang sudah dilatih berbeda dari melatih model besar sendiri. Tidak semua proyek membutuhkan _dataset_ raksasa atau GPU lokal.
- **Perangkat:** Eksperimen kecil dapat dilakukan pada laptop biasa atau lingkungan _cloud_. Pelatihan model besar membutuhkan komputasi jauh lebih besar, sehingga pemilihan perangkat harus mengikuti skala tugas.
- **Bahasa Inggris:** Kemampuan membaca bahasa Inggris teknis sangat membantu karena banyak dokumentasi dan publikasi tersedia dalam bahasa tersebut. Namun, keterbatasan bahasa bukan alasan untuk tidak mulai belajar; gunakan dokumentasi, terjemahan, dan materi berbahasa Indonesia sebagai jembatan.

## Beban Moral, Ekonomi, dan Realitas Pasca-Kelulusan

Laptop yang _freeze_ saat melakukan _build_ dan layar penuh _error_ merah selama berminggu-minggu menjadi bagian dari keseharian kami. Kami kemudian mencoba bermigrasi ke Linux untuk mencari lingkungan kerja yang lebih sesuai dengan perangkat lama. Pada sebagian perangkat, sistem yang lebih ringan dapat membantu mengurangi beban latar belakang. Namun, Linux bukan peningkat spesifikasi: CPU, RAM, kapasitas penyimpanan, dukungan driver, dan kebutuhan IDE tetap menjadi batas. Perpindahan sistem operasi juga perlu mempertimbangkan kompatibilitas aplikasi dan alur kerja yang digunakan.

Namun, tekanan terberat bukanlah pada _error_ baris kode, melainkan beban sosial-ekonomi. Teman saya menunggak SPP hingga 2-3 semester dan nyaris putus kuliah, namun keluarganya mendesak agar ia tetap menyelesaikannya. Saya sendiri beruntung SPP lunas, namun saya menjalani hari-hari tanpa uang jajan sama sekali. Kami adalah anak-anak dari keluarga menengah ke bawah. Di masa itulah, alasan terkuat saya membangun akun Play Console muncul: saya butuh jalan keluar.

Ekspektasi keluarga kami sangat tinggi. Mereka membayangkan gelar sarjana di tahun 2023 adalah tiket instan menuju pekerjaan bergaji besar. Realitanya? Kami semua menganggur selama hampir tiga bulan pertama.

Bukan karena tidak ada tawaran kerja, tapi kami tidak memiliki modal sepeser pun untuk merantau. Selama 2,5 tahun masa pandemi, _networking_ kami terkunci hanya di lingkaran teman kampus yang itu-itu saja. Kami tidak punya kenalan di industri, dan kalah telak dalam persaingan. Teman saya akhirnya disuruh pulang kampung. Kami menerima pekerjaan apa saja, termasuk menjadi guru honorer di Sekolah Dasar dengan gaji yang tidak menutup biaya operasional harian. Masa-masa itu adalah fase depresi dan frustrasi yang sangat pekat.

## Ke Mana Kami Sekarang?

Tiga tahun setelah diskusi di ruang BEM itu, jalan kami sepenuhnya terpisah.

Teman desainer saya akhirnya meninggalkan _coding_ dan kembali fokus 100% di bidang desain. Teman yang lain, karena kesibukannya sebagai guru honorer, perlahan meninggalkan mimpinya di dunia _software engineering_.

Saya sendiri? Terjebak dalam ironi. Tuntutan administrasi sebagai guru dan operator di sekolah kecil memaksa saya menjadi pasif. Selama hampir tiga tahun terakhir, saya hanya melakukan _maintenance_ pada aplikasi-aplikasi saya di Play Store. Namun, [aplikasi-aplikasi itulah satu-satunya artefak digital yang saya pertahankan](https://play.google.com/store/search?q=pub%3AHerdi%20Herdianurdin&c=apps) sebagai bentuk tanggung jawab atas keilmuan yang pernah saya pelajari.

Ada kerinduan yang besar untuk kembali menulis kode secara aktif. Keterbatasan _hardware_ yang menua dan _skill_ yang perlu diasah kembali memang menjadi kendala. Saya ingin kembali membuka dokumentasi, memilih satu jalur belajar yang realistis, dan memulai dari proyek kecil yang sesuai dengan kemampuan perangkat. Semoga kali ini, keadaan berpihak pada saya.


## Referensi Teknis

Dokumentasi berikut dapat berubah mengikuti versi perangkat lunak. Periksa kembali persyaratan sebelum memilih perangkat atau memulai proyek baru.

- [Persyaratan sistem Android Studio](https://developer.android.com/studio/install) dan [menjalankan aplikasi pada perangkat Android fisik](https://developer.android.com/studio/run/device)
- [Hot Reload Flutter dan batasannya](https://docs.flutter.dev/tools/hot-reload)
- [Persyaratan sistem editor Godot](https://docs.godotengine.org/en/stable/about/system_requirements.html)
- [Persyaratan sistem Xcode](https://developer.apple.com/xcode/system-requirements/)
- [Prasyarat Google Machine Learning Crash Course](https://developers.google.com/machine-learning/crash-course/prereqs-and-prework)
