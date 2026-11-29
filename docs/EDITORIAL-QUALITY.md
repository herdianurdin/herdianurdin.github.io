# Standar Mutu Editorial

Dokumen ini melengkapi [Panduan Membuat Artikel](ARTICLES.md). Panduan artikel menjelaskan cara kerja teknis repository; dokumen ini membantu penulis memeriksa kualitas isi sebelum artikel diterbitkan atau diperbarui.

## 1. Prinsip utama

- **Utamakan pembaca.** Artikel harus menyelesaikan kebutuhan yang jelas, bukan sekadar mengejar kata kunci, jumlah kata, atau skor alat SEO.
- **Berikan nilai orisinal.** Ringkasan sumber lain perlu dilengkapi penjelasan, contoh, analisis, pengalaman, atau konteks yang memang membantu pembaca.
- **Jelaskan batas klaim.** Pisahkan fakta yang didukung sumber, hasil pengamatan pribadi, interpretasi, dan opini.
- **Jangan mengarang otoritas.** Sebutkan pengalaman, peran, perangkat, atau hasil yang benar-benar dimiliki dan dapat dijelaskan. Jangan membuat klaim gelar, keahlian, pengujian, atau penggunaan produk yang tidak terjadi.
- **Tidak ada target panjang baku.** Panjang artikel mengikuti kebutuhan topik. Hapus pengulangan, bukan menambah paragraf demi mengejar word count.

E-E-A-T (Experience, Expertise, Authoritativeness, Trustworthiness) adalah kerangka untuk menilai kualitas dan kepercayaan, bukan skor numerik yang perlu dikejar. Trust menjadi unsur terpenting; bentuk bukti yang relevan bergantung pada jenis tulisan. Lihat [panduan Google tentang konten people-first](https://developers.google.com/search/docs/fundamentals/creating-helpful-content).

## 2. Tentukan jenis artikel sebelum menulis

Pilih bentuk dominan. Satu artikel boleh menggabungkan beberapa bentuk, tetapi pembaca harus bisa membedakan pengalaman, penjelasan, dan pendapat.

| Jenis                 | Bukti yang diharapkan                                                                                         | Hal yang harus dihindari                                                                  |
| --------------------- | ------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| Tutorial / panduan    | Prasyarat, versi atau lingkungan bila relevan, langkah yang dapat diikuti, hasil yang diharapkan, dan batasan | Mengklaim sudah diuji bila belum; langkah tanpa hasil atau konteks                        |
| Penjelasan konsep     | Definisi yang akurat, pembedaan istilah, contoh, kasus penggunaan, dan sumber tepercaya                       | Menyederhanakan sampai menyesatkan; memakai analogi sebagai definisi teknis               |
| Pengalaman pribadi    | Konteks waktu, proyek, perangkat, versi, keputusan, hasil yang diamati, dan keterbatasan pengalaman           | Mengubah pengalaman satu proyek menjadi aturan universal atau klaim sebab-akibat          |
| Opini / analisis      | Tesis yang jelas, alasan, bukti untuk klaim faktual, serta pertimbangan alternatif                            | Menyamarkan pendapat sebagai fakta atau memilih data hanya karena cocok dengan kesimpulan |
| Ulasan / perbandingan | Kriteria yang relevan, skenario uji, versi produk, kondisi perbandingan, dan trade-off                        | Membandingkan ukuran atau performa dari kondisi yang tidak setara                         |

## 3. Telusuri klaim ke bukti

Untuk setiap klaim yang dapat diperiksa dan berpengaruh pada kesimpulan artikel, penulis sebaiknya dapat menjawab:

1. **Apa klaim tepatnya?** Hindari kalimat luas seperti "selalu lebih cepat" bila yang diukur hanya satu proyek.
2. **Jenis klaim apa?** Fakta eksternal, hasil uji sendiri, pengalaman, estimasi, interpretasi, atau opini.
3. **Apa bukti yang mendukungnya?** Tautan sumber primer, catatan pengujian, dokumentasi proyek, atau data yang benar-benar diamati.
4. **Apakah bukti mendukung kalimat itu?** Periksa cakupan, populasi, waktu, versi, satuan, dan keterbatasan sumber.
5. **Kapan perlu diperiksa ulang?** Harga, versi, kebijakan, statistik, lowongan kerja, API, dan informasi produk cepat berubah.

Catatan kerja sederhana dapat memakai format berikut. Tidak harus diterbitkan sebagai tabel di artikel.

| Klaim                | Jenis             | Sumber / bukti                             | Apa yang benar-benar didukung              | Tanggal cek |
| -------------------- | ----------------- | ------------------------------------------ | ------------------------------------------ | ----------- |
| Contoh klaim faktual | Fakta eksternal   | URL dokumen resmi                          | Ruang lingkup fakta yang dijelaskan sumber | YYYY-MM-DD  |
| Contoh hasil uji     | Pengujian sendiri | Catatan versi, perangkat, perintah, output | Hasil pada konfigurasi tersebut saja       | YYYY-MM-DD  |

### Urutan prioritas referensi

1. Dokumentasi resmi, standar, spesifikasi, changelog, repositori atau publikasi asli yang relevan.
2. Paper ilmiah, laporan penelitian, dataset, atau laporan primer dengan metodologi yang dapat diperiksa.
3. Analisis media atau sumber sekunder bereputasi untuk konteks, perbandingan, atau penjelasan tambahan.
4. Forum dan media sosial sebagai petunjuk pengalaman atau masalah yang perlu diverifikasi, bukan satu-satunya bukti bagi klaim umum.

Letakkan tautan sedekat mungkin dengan klaim yang didukungnya. Jangan hanya menumpuk daftar referensi di bagian akhir bila pembaca tidak dapat mengetahui sumber mana yang mendukung pernyataan tertentu. Untuk statistik, jelaskan tahun, wilayah, populasi/sampel, dan makna metrik jika informasi itu tersedia. Korelasi tidak otomatis membuktikan sebab-akibat.

## 4. Standar untuk tutorial dan hasil pengujian

Cantumkan detail berikut ketika dapat mengubah hasil pembaca:

- sistem operasi atau perangkat;
- bahasa, framework, runtime, SDK, library, atau versi aplikasi;
- prasyarat, konfigurasi, dan dependensi penting;
- langkah yang dijalankan dan output/hasil yang diharapkan;
- tanggal pengujian bila versi atau layanan berubah cepat;
- batasan, error yang diketahui, serta langkah pemulihan atau cleanup bila relevan.

Tidak semua tutorial membutuhkan daftar versi panjang. Cantumkan detail yang material saja. Bila contoh belum dieksekusi, katakan bahwa kode tersebut ilustratif dan jangan menulis seolah-olah hasilnya telah diverifikasi.

Untuk perbandingan, gunakan kondisi yang setara. Contohnya: jangan membandingkan debug APK dengan ukuran unduhan rilis, atau hasil benchmark dari perangkat dan konfigurasi berbeda tanpa menjelaskan perbedaannya.

## 5. Standar untuk pengalaman dan opini

Gunakan penanda bahasa yang jujur:

- "Pada perangkat/proyek yang saya gunakan..." untuk pengalaman terbatas.
- "Saya mengamati..." untuk observasi, bukan bukti sebab-akibat.
- "Dokumentasi menyatakan..." untuk fakta yang bersumber dari dokumentasi.
- "Menurut saya..." untuk penilaian atau preferensi pribadi.

Jelaskan apa yang tidak diuji, tidak diketahui, atau tidak dapat disimpulkan bila hal itu penting bagi keputusan pembaca. Sertakan trade-off dan alternatif yang masuk akal. Hindari mengubah preferensi pribadi menjadi rekomendasi universal.

## 6. Struktur yang membantu pembaca dan sistem pencarian

- Jawab pertanyaan utama sejak bagian awal, setelah memberi konteks secukupnya.
- Gunakan judul dan heading yang menerangkan isi bagian, bukan sekadar menyisipkan keyword.
- Definisikan singkatan atau istilah teknis sebelum menggunakannya berulang kali.
- Gunakan contoh, kode, tabel, atau daftar hanya ketika memperjelas keputusan atau langkah.
- Buat tautan internal dengan anchor yang menjelaskan tujuan halaman.
- Pastikan ringkasan/meta description sesuai isi aktual; jangan menjanjikan hasil yang tidak dibahas.

Tidak diperlukan format khusus atau klaim "dioptimalkan untuk AI". Informasi yang akurat, terstruktur, jelas sumbernya, dapat diakses crawler, dan berguna bagi pembaca adalah fondasi yang lebih penting daripada file atau markup khusus tanpa kebutuhan nyata.

## 7. Penggunaan AI dan alat bantu

AI boleh membantu riset awal, outline, penyuntingan, atau kode, tetapi bukan sumber kebenaran. Verifikasi setiap kutipan, angka, URL, API, versi, dan hasil teknis melalui sumber atau pengujian yang dapat diperiksa. Jangan memasukkan referensi yang belum dibuka atau klaim yang hanya berasal dari jawaban model.

Ungkapkan penggunaan AI bila bantuan tersebut secara material memengaruhi proses atau hasil dan informasi itu relevan bagi pembaca. Penyuntingan ejaan ringan tidak perlu dijadikan pengumuman tersendiri. Penulis tetap bertanggung jawab atas akurasi, hak penggunaan aset, keamanan contoh kode, dan isi akhir.

## 8. Pembaruan dan koreksi

- Ubah `updatedDate` hanya setelah perubahan substantif: koreksi fakta, perubahan langkah/versi, tambahan analisis, atau perbaikan yang mengubah keputusan pembaca.
- Jangan mengubah tanggal hanya untuk membuat artikel tampak baru.
- Bila ada klaim lama yang tidak lagi berlaku, perbarui atau beri konteks yang jelas; jangan meninggalkan instruksi usang tanpa peringatan.
- Untuk kesalahan yang memengaruhi keselamatan, keamanan, data, atau keputusan pengguna, prioritaskan koreksi yang terlihat dan jelaskan dampak perubahan bila perlu.

## 9. Checklist sebelum publikasi

- [ ] Tujuan artikel dan pembaca sasaran sudah jelas.
- [ ] Bentuk artikel (tutorial, konsep, pengalaman, opini, ulasan) sudah terlihat dan tidak saling menyamar.
- [ ] Klaim faktual penting memiliki sumber yang benar-benar dibuka dan mendukung klaim.
- [ ] Angka, tanggal, satuan, versi, wilayah, dan konteks data sudah diperiksa.
- [ ] Pengalaman pribadi dibatasi pada kondisi yang benar-benar dialami.
- [ ] Langkah dan kode telah diuji, atau dinyatakan secara jujur sebagai ilustrasi.
- [ ] Keterbatasan, risiko, alternatif, atau trade-off penting tidak disembunyikan.
- [ ] Artikel memberi nilai tambahan selain mengulang sumber lain.
- [ ] Judul, intro, heading, dan meta description mencerminkan isi aktual.
- [ ] Tautan internal dan eksternal relevan serta menuju sumber/halaman yang benar.
- [ ] `updatedDate` hanya dipakai untuk perubahan substantif.
- [ ] Build dan preview lokal sudah diperiksa sebelum publikasi.

## 10. Catatan rujukan

- [Google Search Central — Creating helpful, reliable, people-first content](https://developers.google.com/search/docs/fundamentals/creating-helpful-content)
- [Google Search Central — Article structured data](https://developers.google.com/search/docs/appearance/structured-data/article)

Dokumen ini adalah standar kerja editorial internal, bukan formula untuk menjamin peringkat atau rich result. Gunakan pertimbangan penulis dan konteks tiap artikel; jangan memaksakan semua butir ke setiap jenis konten.
