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

### API legacy

`src/scripts/python-playground-storage.mjs` masih menyediakan `readSavedWorkspace()` dan `writeSavedWorkspace()` sinkron karena controller `python-playground.js` yang aktif belum dimigrasikan pada fase ini.

Penulis legacy kini memeriksa data saat ini sebelum menulis. Bila payload malformed atau menggunakan versi yang lebih baru, fungsi mengembalikan `{ status: "invalid" }` dan mempertahankan data semula. Status ini sengaja tetap dipetakan ke `invalid` agar kompatibel dengan UI lama.

## Batas fase

Fase C belum menghubungkan repository generik ke controller UI. Autosave aktif masih memanggil API legacy. Belum ada perubahan pada editor CodeMirror, runtime Skulpt, terminal, komponen Astro, route, maupun format ZIP project archive.
