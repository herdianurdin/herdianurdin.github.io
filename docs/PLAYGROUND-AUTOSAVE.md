# Autosave Controller Playground

Dokumen ini menjelaskan kontrak autosave generik yang disediakan oleh `src/scripts/playground/core/autosave-controller.mjs`.

## Tanggung jawab

Controller ini mengelola debounce, flush, status, dan disposal. Ia tidak mengetahui DOM, editor tertentu, format file, key localStorage, maupun detail runtime Python/Web/SQL.

Controller menerima empat dependency utama:

- `getWorkspace()`: membaca snapshot workspace terbaru ketika proses flush dimulai.
- `repository.save(workspace)`: menyimpan snapshot melalui repository adapter.
- `scheduler`: menyediakan `setTimeout()` dan `clearTimeout()`; dapat diganti fake scheduler untuk pengujian deterministik.
- `onStatus(result)`: menerima status penyimpanan untuk ditampilkan oleh UI.

## API

```js
const autosave = createAutosaveController({
  getWorkspace,
  repository,
  delayMs: 500,
  scheduler,
  onStatus,
});

autosave.schedule();
await autosave.flush();
autosave.dispose();
```

`getState()` tersedia untuk pemeriksaan diagnostik (`disposed`, `dirty`, `scheduled`, `saving`, dan `revision`). Snapshot status bersifat immutable.

## Perilaku yang dijamin

1. `schedule()` menandai workspace dirty dan mereset timer debounce.
2. Workspace dibaca saat flush, bukan saat schedule. Perubahan yang terjadi selama debounce ikut disimpan.
3. `flush()` membatalkan timer tertunda dan langsung mencoba menyimpan snapshot terbaru.
4. Beberapa panggilan `flush()` yang bertepatan berbagi satu operasi repository yang sedang berjalan.
5. Bila ada perubahan baru ketika penyimpanan berlangsung, controller menyelesaikan write yang berjalan lalu menyimpan revisi terbaru. Snapshot lama tidak dibiarkan menjadi hasil akhir.
6. Status repository seperti `saved`, `failed`, `unavailable`, `invalid`, dan `blocked` diteruskan ke callback. Status selain `saved` membuat workspace tetap dirty.
7. Kesalahan dari pembaca workspace atau repository ditangani sebagai hasil status, bukan unhandled rejection.
8. `dispose()` membatalkan timer dan menolak schedule/flush baru. Operasi repository yang telah dimulai tidak dapat dibatalkan dan dibiarkan selesai; callback status setelah disposal tidak dipanggil.

## Batas integrasi browser

Controller tidak memasang listener `pagehide` atau `visibilitychange`. Entry point browser tetap memiliki tanggung jawab menghubungkan event tersebut:

```js
window.addEventListener("pagehide", () => void autosave.flush());
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") void autosave.flush();
});
```

Entry point Python (`python-playground.js`) saat ini sudah menggunakan `createAutosaveController`. Perubahan editor/workspace menjadwalkan penyimpanan melalui `schedule()`, sedangkan handler `pagehide` dan `visibilitychange` memanggil `flush()` untuk mencoba menyimpan perubahan terakhir. Dengan demikian, migrasi consumer bukan pekerjaan yang tertunda.

`dispose()` digunakan ketika instance workspace benar-benar dilepas, misalnya pada unmount eksplisit dalam navigasi client-side. Jangan memanggilnya dari handler `pagehide` atau `visibilitychange`: halaman dapat dipulihkan melalui Back/Forward Cache (BFCache), sehingga instance JavaScript mungkin tetap digunakan. Pada halaman statis saat ini, event lifecycle melakukan flush; teardown editor/runtime tidak dilakukan dari handler tersebut.

## Pengujian

Jalankan:

```bash
node --test tests/autosave-controller.test.mjs
npm test
```

Test controller menggunakan fake scheduler dan repository tiruan; tidak menggunakan timer real maupun browser DOM.
