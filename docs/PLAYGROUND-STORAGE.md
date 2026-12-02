# Penyimpanan Workspace Playground

Dokumen ini menjelaskan fondasi storage yang ditambahkan pada Fase C. Tujuannya menjaga data workspace lintas jenis Playground tetap terpisah dari format persistensi yang dipilih masing-masing adapter.

## Komponen

### Workspace repository generik

Lokasi: `src/scripts/playground/core/storage/local-storage-workspace-repository.mjs`

```js
const repository = createLocalStorageWorkspaceRepository({
  storage: window.localStorage,
  key: "jurnal-it:python-playground:workspace:v1",
  codec: pythonWorkspaceCodec,
});

const loaded = await repository.load();
const saved = await repository.save(workspace);
```

Dependency `storage`, `key`, `codec`, dan clock diinjeksi agar modul dapat dites tanpa browser.

`load()` mengembalikan salah satu status:

| Status | Makna |
|---|---|
| `empty` | Key belum memiliki data |
| `restored` | Data berhasil divalidasi dan diterjemahkan ke model generik |
| `invalid` | Payload rusak atau tidak sesuai codec |
| `unsupported_version` | Versi payload lebih baru daripada codec yang tersedia |
| `unavailable` | Storage tidak dapat diakses |

`save()` mengembalikan salah satu status:

| Status | Makna |
|---|---|
| `saved` | Payload berhasil ditulis |
| `blocked` | Payload lama invalid atau versinya belum dikenal; tidak ditimpa |
| `invalid` | Workspace baru tidak lolos validasi atau codec menghasilkan payload yang tidak sesuai |
| `failed` | Penulisan storage gagal, misalnya kuota penuh |
| `unavailable` | Storage tidak dapat dibaca/diakses sehingga penulisan aman tidak dapat dilakukan |

Repository melakukan preflight read sebelum menulis. Ini melindungi payload lama yang belum bisa dipahami implementasi sekarang. Metode `reset()` menghapus key hanya ketika caller memintanya secara eksplisit; halaman tidak menjalankan reset otomatis.

### Python Workspace Codec

Lokasi: `src/scripts/playground/adapters/python/python-workspace-codec.mjs`

Codec menerjemahkan model generik ke format lama Python Playground. Key dan struktur payload tetap:

```json
{
  "version": 1,
  "savedAt": "2026-11-30T00:00:00.000Z",
  "activeFile": "main.py",
  "files": {
    "main.py": "print('Hello')"
  }
}
```

Key: `jurnal-it:python-playground:workspace:v1`.

Codec menormalkan `savedAt` menjadi timestamp ISO pada model generik, tetapi tetap menerima string tanggal lama yang kompatibel dengan `Date.parse`. Saat disimpan, bentuk v1 dan nama key tetap dipakai. Tidak ada migrasi versi atau penghapusan key lama.

### Integrasi Python saat ini

`src/scripts/python-playground-storage.mjs` tetap menyediakan facade sinkron untuk membaca workspace saat halaman pertama kali dimuat. Semua jalur tulis pada runtime kini menggunakan workspace repository generik:

- **Pemulihan awal:** `python-playground.js` memanggil `readSavedWorkspace()` untuk membaca dan memulihkan workspace v1 saat halaman dimulai.
- **Autosave:** controller membuat `createLocalStorageWorkspaceRepository()` dengan key dan `pythonWorkspaceCodec`, lalu menyerahkannya ke `createAutosaveController()`. Perubahan editor/workspace disimpan melalui `schedule()` dan `flush()`.
- **Import ZIP:** arsip divalidasi lebih dahulu. Setelah pengguna mengonfirmasi, handler menunggu `workspaceRepository.save()` dengan model workspace Python dan codec yang sama seperti autosave. VFS/editor baru diperbarui setelah hasilnya `saved`.

Jika penyimpanan mengembalikan `blocked` (payload lama malformed atau versinya belum dikenal), UI menampilkan status invalid dan mempertahankan workspace aktif. Kegagalan storage juga tidak mengganti VFS/editor. Format key dan payload v1 tidak berubah.

`readSavedWorkspace()` masih dipertahankan untuk pemulihan awal yang sinkron. `writeSavedWorkspace()` tetap tersedia sebagai helper kompatibilitas, tetapi tidak lagi digunakan oleh runtime; seluruh penulisan aktif melalui repository dan codec.

## Batas migrasi berikutnya

Jangan menghapus reader sinkron atau mengubah key/format v1 hanya untuk merapikan struktur. Pemindahan pemulihan awal ke `repository.load()` akan mengubah urutan inisialisasi halaman karena API repository bersifat async; lakukan hanya bila alur loading/hydration memang dirancang ulang. Pertahankan pengujian kompatibilitas, malformed/future-version, quota/access failure, dan import ZIP.
