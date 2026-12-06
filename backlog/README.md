# Backlog Jurnal IT

Folder ini mencatat pekerjaan yang belum selesai: rencana pengembangan, temuan audit, perbaikan, dan acceptance criteria. Backlog bukan dokumentasi cara kerja fitur; dokumentasi teknis yang sudah berlaku tetap disimpan di `docs/`.

## Struktur

- [Roadmap](ROADMAP.md): urutan prioritas lintas proyek dan dependensi.
- `python-challenge/`: audit dan pekerjaan lanjutan Python Challenge.
- `python-playground/`: pekerjaan lanjutan Python Playground.
- `blog/`: pekerjaan editorial dan pengalaman membaca artikel.

## Status item

| Status | Arti |
|---|---|
| `Todo` | Belum dimulai |
| `In Progress` | Sedang dikerjakan |
| `Blocked` | Terhambat dependensi atau keputusan |
| `Done` | Acceptance criteria sudah dipenuhi dan bukti dicatat |
| `Deferred` | Sengaja ditunda dengan alasan |

## Prioritas

| Prioritas | Arti |
|---|---|
| `P0` | Risiko data, fungsionalitas inti, aksesibilitas kritis, atau fondasi yang menghambat pekerjaan lain |
| `P1` | Kualitas penting yang perlu diselesaikan sebelum fitur dinyatakan matang |
| `P2` | Peningkatan bernilai tetapi tidak menghambat penggunaan inti |

Prioritas bukan estimasi waktu. Jangan memberi status `Done` hanya karena kode sudah ditulis; sertakan hasil verifikasi.

## Format item backlog

Setiap pekerjaan harus memiliki ID stabil dan informasi minimum berikut:

```md
### [ID] Judul pekerjaan
- **Status:** Todo
- **Prioritas:** P0 / P1 / P2
- **Tujuan:** hasil yang ingin dicapai
- **Ruang lingkup:** area dan file/halaman yang relevan
- **Acceptance criteria:** kondisi yang harus dipenuhi
- **Bukti:** test, output command, screenshot, atau catatan QA
- **Dependensi:** item atau keputusan yang harus tersedia lebih dulu
```

## Aturan pemeliharaan

1. Satu item menggambarkan satu hasil yang bisa diverifikasi.
2. Catat temuan audit dengan bukti dan langkah reproduksi, bukan asumsi.
3. Pisahkan temuan, rekomendasi, dan keputusan yang telah disetujui.
4. Saat item selesai, pindahkan ringkasan hasil ke changelog/dokumentasi fitur yang relevan; jangan menghapus riwayat item.
5. Jangan mencatat password, token, data pribadi, atau isi backup pengguna di backlog.
