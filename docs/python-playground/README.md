# Dokumentasi Python Playground

Dokumentasi ini khusus untuk arsitektur workspace Playground dan implementasi Python saat ini.

| Dokumen | Cakupan |
|---|---|
| [Architecture](ARCHITECTURE.md) | Core, adapter, workspace, storage, runtime, UI, dan rencana evolusi |
| [Adding Playground](ADDING-PLAYGROUND.md) | Proses menambah jenis Playground baru |
| [Catalog](CATALOG.md) | Registry, dictionary, dan route ID/EN |
| [Autosave](AUTOSAVE.md) | Debounce, flush, lifecycle, dan status penyimpanan |
| [Storage](STORAGE.md) | Repository workspace, codec, dan kompatibilitas data |
| [Python adapters](PYTHON-ADAPTERS.md) | CodeMirror dan Skulpt adapter |
| [UI composition](UI-COMPOSITION.md) | Shell, panel, splitter, dan layout responsif |

Dokumen ini menjelaskan Python Playground, bukan Python Challenge. Keduanya boleh memakai adapter/runtime yang sama, tetapi memiliki page controller, model progres, dan tujuan produk yang berbeda.
