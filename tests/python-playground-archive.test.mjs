import test from "node:test";
import assert from "node:assert/strict";
import {
  MAX_PROJECT_FILE_BYTES,
  MAX_PROJECT_FILES,
  PythonProjectArchiveError,
  createProjectArchive,
  readProjectArchive,
} from "../src/scripts/python-playground-archive.mjs";

function crc32(bytes) {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit += 1) {
      crc = crc & 1 ? (crc >>> 1) ^ 0xedb88320 : crc >>> 1;
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function concatBytes(parts) {
  const result = new Uint8Array(
    parts.reduce((sum, part) => sum + part.length, 0),
  );
  let offset = 0;
  for (const part of parts) {
    result.set(part, offset);
    offset += part.length;
  }
  return result;
}

async function deflateRaw(bytes) {
  const stream = new Blob([bytes])
    .stream()
    .pipeThrough(new CompressionStream("deflate-raw"));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

async function makeTestZip(entries, method = 8) {
  const encoder = new TextEncoder();
  const localParts = [];
  const centralParts = [];
  let localOffset = 0;

  for (const entry of entries) {
    const name = encoder.encode(entry.name);
    const data = entry.data;
    const compressed = method === 8 ? await deflateRaw(data) : data;
    const checksum = crc32(data);

    const local = new Uint8Array(30);
    const localView = new DataView(local.buffer);
    localView.setUint32(0, 0x04034b50, true);
    localView.setUint16(4, 20, true);
    localView.setUint16(6, 0x0800, true);
    localView.setUint16(8, method, true);
    localView.setUint16(10, 0, true);
    localView.setUint16(12, 0, true);
    localView.setUint32(14, checksum, true);
    localView.setUint32(18, compressed.length, true);
    localView.setUint32(22, data.length, true);
    localView.setUint16(26, name.length, true);
    localView.setUint16(28, 0, true);

    const central = new Uint8Array(46);
    const centralView = new DataView(central.buffer);
    centralView.setUint32(0, 0x02014b50, true);
    centralView.setUint16(4, 20, true);
    centralView.setUint16(6, 20, true);
    centralView.setUint16(8, 0x0800, true);
    centralView.setUint16(10, method, true);
    centralView.setUint16(12, 0, true);
    centralView.setUint16(14, 0, true);
    centralView.setUint32(16, checksum, true);
    centralView.setUint32(20, compressed.length, true);
    centralView.setUint32(24, data.length, true);
    centralView.setUint16(28, name.length, true);
    centralView.setUint16(30, 0, true);
    centralView.setUint16(32, 0, true);
    centralView.setUint16(34, 0, true);
    centralView.setUint16(36, 0, true);
    centralView.setUint32(38, 0, true);
    centralView.setUint32(42, localOffset, true);

    localParts.push(local, name, compressed);
    centralParts.push(central, name);
    localOffset += local.length + name.length + compressed.length;
  }

  const centralDirectory = concatBytes(centralParts);
  const end = new Uint8Array(22);
  const endView = new DataView(end.buffer);
  endView.setUint32(0, 0x06054b50, true);
  endView.setUint16(4, 0, true);
  endView.setUint16(6, 0, true);
  endView.setUint16(8, entries.length, true);
  endView.setUint16(10, entries.length, true);
  endView.setUint32(12, centralDirectory.length, true);
  endView.setUint32(16, localOffset, true);
  endView.setUint16(20, 0, true);

  return concatBytes([...localParts, centralDirectory, end]);
}

async function extractStoredEntries(archive) {
  const bytes = new Uint8Array(archive);
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let eocd = -1;
  for (let index = bytes.length - 22; index >= 0; index -= 1) {
    if (view.getUint32(index, true) === 0x06054b50) {
      eocd = index;
      break;
    }
  }
  assert.notEqual(eocd, -1);
  const count = view.getUint16(eocd + 10, true);
  let cursor = view.getUint32(eocd + 16, true);
  const decoder = new TextDecoder();
  const entries = [];

  for (let index = 0; index < count; index += 1) {
    assert.equal(view.getUint32(cursor, true), 0x02014b50);
    const method = view.getUint16(cursor + 10, true);
    const compressedSize = view.getUint32(cursor + 20, true);
    const nameLength = view.getUint16(cursor + 28, true);
    const extraLength = view.getUint16(cursor + 30, true);
    const commentLength = view.getUint16(cursor + 32, true);
    const localOffset = view.getUint32(cursor + 42, true);
    const name = decoder.decode(
      bytes.subarray(cursor + 46, cursor + 46 + nameLength),
    );

    assert.equal(method, 0);
    const localNameLength = view.getUint16(localOffset + 26, true);
    const localExtraLength = view.getUint16(localOffset + 28, true);
    const dataOffset = localOffset + 30 + localNameLength + localExtraLength;
    entries.push({
      name,
      data: bytes.slice(dataOffset, dataOffset + compressedSize),
    });
    cursor += 46 + nameLength + extraLength + commentLength;
  }
  return entries;
}

const exampleFiles = Object.assign(Object.create(null), {
  "main.py": "import helpers\nprint(helpers.greeting)\n",
  "helpers.py": "greeting = 'Hello from an imported project'\n",
  "utils_2.py": "# UTF-8 test: selamat belajar 🚀\n",
});

test("exports and restores all modules with the active file", async () => {
  const now = new Date("2026-11-30T00:00:00.000Z");
  const archive = createProjectArchive(exampleFiles, "helpers.py", { now });
  const restored = await readProjectArchive(archive);

  assert.equal(archive[0], 0x50);
  assert.equal(archive[1], 0x4b);
  assert.equal(restored.fileCount, 3);
  assert.equal(restored.activeFile, "helpers.py");
  assert.equal(restored.exportedAt, now.toISOString());
  assert.deepEqual({ ...restored.files }, { ...exampleFiles });
});

test("imports a ZIP archive using DEFLATE compression", async () => {
  const stored = createProjectArchive(exampleFiles, "main.py");
  const entries = await extractStoredEntries(stored);
  const deflated = await makeTestZip(entries, 8);
  const restored = await readProjectArchive(deflated);

  assert.equal(restored.activeFile, "main.py");
  assert.deepEqual({ ...restored.files }, { ...exampleFiles });
});

test("rejects missing main.py, unsafe names, and reserved module names on export", () => {
  assert.throws(
    () => createProjectArchive({ "helper.py": "value = 1" }, "helper.py"),
    (error) =>
      error instanceof PythonProjectArchiveError &&
      error.code === "missing_main_file",
  );
  assert.throws(
    () =>
      createProjectArchive({ "main.py": "", "../escape.py": "" }, "main.py"),
    (error) => error.code === "unsafe_filename",
  );
  assert.throws(
    () => createProjectArchive({ "main.py": "", "os.py": "" }, "main.py"),
    (error) => error.code === "reserved_filename",
  );
});

test("rejects a ZIP with a path traversal entry", async () => {
  const source = createProjectArchive(exampleFiles, "main.py");
  const entries = await extractStoredEntries(source);
  entries.push({
    name: "files/../outside.py",
    data: new TextEncoder().encode("print('bad')"),
  });
  const malicious = await makeTestZip(entries, 0);

  await assert.rejects(
    () => readProjectArchive(malicious),
    (error) =>
      error instanceof PythonProjectArchiveError &&
      error.code === "unsafe_path",
  );
});

test("rejects a corrupted file checksum", async () => {
  const archive = createProjectArchive(exampleFiles, "main.py");
  const entries = await extractStoredEntries(archive);
  const target = entries.find((entry) => entry.name === "files/main.py");
  target.data[0] ^= 0x01;
  const corrupted = await makeTestZip(entries, 0);

  await assert.rejects(
    () => readProjectArchive(corrupted),
    (error) =>
      error instanceof PythonProjectArchiveError &&
      error.code === "manifest_mismatch",
  );
});

test("enforces file count, per-file size, and total source size limits", () => {
  const tooManyFiles = Object.create(null);
  tooManyFiles["main.py"] = "";
  for (let index = 0; index < MAX_PROJECT_FILES; index += 1) {
    tooManyFiles[`module_${index}.py`] = "";
  }
  assert.throws(
    () => createProjectArchive(tooManyFiles, "main.py"),
    (error) => error.code === "file_count_limit",
  );

  assert.throws(
    () =>
      createProjectArchive(
        { "main.py": "x".repeat(MAX_PROJECT_FILE_BYTES + 1) },
        "main.py",
      ),
    (error) => error.code === "file_size_limit",
  );

  const largeProject = Object.assign(Object.create(null), {
    "main.py": "x".repeat(MAX_PROJECT_FILE_BYTES),
    "part_a.py": "y".repeat(MAX_PROJECT_FILE_BYTES),
    "part_b.py": "z".repeat(MAX_PROJECT_FILE_BYTES),
  });
  assert.throws(
    () => createProjectArchive(largeProject, "main.py"),
    (error) => error.code === "project_size_limit",
  );
});
