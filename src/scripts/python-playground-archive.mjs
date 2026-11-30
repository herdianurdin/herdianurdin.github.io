export const PYTHON_PROJECT_FORMAT = "jurnal-it-python-playground";
export const PYTHON_PROJECT_VERSION = 1;

export const MAX_PROJECT_FILES = 100;
export const MAX_PROJECT_FILE_BYTES = 512 * 1024;
export const MAX_PROJECT_TOTAL_BYTES = 1024 * 1024;
export const MAX_PROJECT_ARCHIVE_BYTES = 2 * 1024 * 1024;

const FILE_NAME_PATTERN = /^[a-z0-9_]+\.py$/;
const MANIFEST_MAX_BYTES = 64 * 1024;
const ZIP_LOCAL_HEADER_SIGNATURE = 0x04034b50;
const ZIP_CENTRAL_HEADER_SIGNATURE = 0x02014b50;
const ZIP_END_SIGNATURE = 0x06054b50;
const ZIP_UTF8_FLAG = 0x0800;
const ZIP_DATA_DESCRIPTOR_FLAG = 0x0008;

const RESERVED_MODULE_NAMES = new Set([
  "math",
  "time",
  "random",
  "turtle",
  "sys",
  "os",
  "re",
  "json",
  "datetime",
  "urllib",
  "string",
  "collections",
  "itertools",
  "functools",
  "main",
  "document",
  "window",
]);

const encoder = new TextEncoder();
const decoder = new TextDecoder("utf-8", { fatal: true });
const crcTable = new Uint32Array(256);

for (let index = 0; index < crcTable.length; index += 1) {
  let value = index;
  for (let bit = 0; bit < 8; bit += 1) {
    value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
  }
  crcTable[index] = value >>> 0;
}

export class PythonProjectArchiveError extends Error {
  constructor(code, message = code) {
    super(message);
    this.name = "PythonProjectArchiveError";
    this.code = code;
  }
}

function fail(code, message) {
  throw new PythonProjectArchiveError(code, message);
}

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function crc32(bytes) {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc = crcTable[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function crc32Hex(bytes) {
  return crc32(bytes).toString(16).padStart(8, "0");
}

function concatBytes(parts) {
  const totalLength = parts.reduce((sum, part) => sum + part.byteLength, 0);
  const result = new Uint8Array(totalLength);
  let offset = 0;

  for (const part of parts) {
    result.set(part, offset);
    offset += part.byteLength;
  }

  return result;
}

function dosDateTime(dateValue) {
  const date = dateValue instanceof Date ? dateValue : new Date(dateValue);
  if (Number.isNaN(date.valueOf())) fail("invalid_date");

  const year = Math.min(2107, Math.max(1980, date.getFullYear()));
  const time =
    (date.getHours() << 11) |
    (date.getMinutes() << 5) |
    Math.floor(date.getSeconds() / 2);
  const day = (year - 1980) << 9 | ((date.getMonth() + 1) << 5) | date.getDate();

  return { time, date: day };
}

function validateProjectFiles(files, activeFile) {
  if (!isRecord(files)) fail("invalid_workspace");

  const entries = Object.entries(files);
  if (entries.length === 0 || entries.length > MAX_PROJECT_FILES) {
    fail("file_count_limit");
  }

  if (!Object.hasOwn(files, "main.py") || typeof activeFile !== "string") {
    fail("missing_main_file");
  }

  if (!Object.hasOwn(files, activeFile)) fail("invalid_active_file");

  const safeFiles = Object.create(null);
  const encodedFiles = [];
  let totalBytes = 0;

  for (const [filename, contents] of entries.sort(([a], [b]) => a.localeCompare(b))) {
    if (filename.length > 128 || !FILE_NAME_PATTERN.test(filename)) {
      fail("unsafe_filename");
    }
    const moduleName = filename.slice(0, -3);
    if (filename !== "main.py" && RESERVED_MODULE_NAMES.has(moduleName)) {
      fail("reserved_filename");
    }
    if (typeof contents !== "string") fail("invalid_file_content");

    const bytes = encoder.encode(contents);
    if (bytes.byteLength > MAX_PROJECT_FILE_BYTES) fail("file_size_limit");

    totalBytes += bytes.byteLength;
    if (totalBytes > MAX_PROJECT_TOTAL_BYTES) fail("project_size_limit");

    safeFiles[filename] = contents;
    encodedFiles.push({
      filename,
      path: `files/${filename}`,
      bytes,
      size: bytes.byteLength,
      crc32: crc32Hex(bytes),
    });
  }

  return { files: safeFiles, encodedFiles, totalBytes };
}

function makeLocalHeader(nameBytes, entry, timestamp) {
  const header = new Uint8Array(30);
  const view = new DataView(header.buffer);

  view.setUint32(0, ZIP_LOCAL_HEADER_SIGNATURE, true);
  view.setUint16(4, 20, true);
  view.setUint16(6, ZIP_UTF8_FLAG, true);
  view.setUint16(8, 0, true); // STORE: no compression dependency required.
  view.setUint16(10, timestamp.time, true);
  view.setUint16(12, timestamp.date, true);
  view.setUint32(14, entry.crc, true);
  view.setUint32(18, entry.bytes.byteLength, true);
  view.setUint32(22, entry.bytes.byteLength, true);
  view.setUint16(26, nameBytes.byteLength, true);
  view.setUint16(28, 0, true);

  return header;
}

function makeCentralHeader(nameBytes, entry, timestamp, localOffset) {
  const header = new Uint8Array(46);
  const view = new DataView(header.buffer);

  view.setUint32(0, ZIP_CENTRAL_HEADER_SIGNATURE, true);
  view.setUint16(4, 20, true);
  view.setUint16(6, 20, true);
  view.setUint16(8, ZIP_UTF8_FLAG, true);
  view.setUint16(10, 0, true); // STORE
  view.setUint16(12, timestamp.time, true);
  view.setUint16(14, timestamp.date, true);
  view.setUint32(16, entry.crc, true);
  view.setUint32(20, entry.bytes.byteLength, true);
  view.setUint32(24, entry.bytes.byteLength, true);
  view.setUint16(28, nameBytes.byteLength, true);
  view.setUint16(30, 0, true);
  view.setUint16(32, 0, true);
  view.setUint16(34, 0, true);
  view.setUint16(36, 0, true);
  view.setUint32(38, 0, true);
  view.setUint32(42, localOffset, true);

  return header;
}

/**
 * Create a standards-compliant ZIP archive without adding a third-party dependency.
 * Python source files are stored uncompressed; ordinary ZIP utilities can open the result.
 */
export function createProjectArchive(files, activeFile, { now = new Date() } = {}) {
  const validated = validateProjectFiles(files, activeFile);
  const timestamp = dosDateTime(now);

  const manifestFiles = validated.encodedFiles.map((entry) => ({
    name: entry.filename,
    path: entry.path,
    size: entry.size,
    crc32: entry.crc32,
  }));

  const manifest = {
    format: PYTHON_PROJECT_FORMAT,
    version: PYTHON_PROJECT_VERSION,
    exportedAt: (now instanceof Date ? now : new Date(now)).toISOString(),
    mainFile: "main.py",
    activeFile,
    files: manifestFiles,
  };

  const manifestBytes = encoder.encode(`${JSON.stringify(manifest, null, 2)}\n`);
  if (manifestBytes.byteLength > MANIFEST_MAX_BYTES) fail("manifest_size_limit");

  const entries = [
    {
      path: "manifest.json",
      bytes: manifestBytes,
      crc: crc32(manifestBytes),
    },
    ...validated.encodedFiles.map((entry) => ({
      path: entry.path,
      bytes: entry.bytes,
      crc: Number.parseInt(entry.crc32, 16) >>> 0,
    })),
  ];

  const localParts = [];
  const centralParts = [];
  let localOffset = 0;

  for (const entry of entries) {
    const nameBytes = encoder.encode(entry.path);
    const localHeader = makeLocalHeader(nameBytes, entry, timestamp);
    const centralHeader = makeCentralHeader(
      nameBytes,
      entry,
      timestamp,
      localOffset,
    );

    localParts.push(localHeader, nameBytes, entry.bytes);
    centralParts.push(centralHeader, nameBytes);
    localOffset += localHeader.byteLength + nameBytes.byteLength + entry.bytes.byteLength;
  }

  const centralDirectory = concatBytes(centralParts);
  const centralOffset = localOffset;
  const endRecord = new Uint8Array(22);
  const endView = new DataView(endRecord.buffer);

  endView.setUint32(0, ZIP_END_SIGNATURE, true);
  endView.setUint16(4, 0, true);
  endView.setUint16(6, 0, true);
  endView.setUint16(8, entries.length, true);
  endView.setUint16(10, entries.length, true);
  endView.setUint32(12, centralDirectory.byteLength, true);
  endView.setUint32(16, centralOffset, true);
  endView.setUint16(20, 0, true);

  const archive = concatBytes([...localParts, centralDirectory, endRecord]);
  if (archive.byteLength > MAX_PROJECT_ARCHIVE_BYTES) fail("archive_size_limit");
  return archive;
}

function asUint8Array(input) {
  if (input instanceof Uint8Array) return input;
  if (input instanceof ArrayBuffer) return new Uint8Array(input);
  if (ArrayBuffer.isView(input)) {
    return new Uint8Array(input.buffer, input.byteOffset, input.byteLength);
  }
  fail("invalid_archive_input");
}

function findEndRecord(view, byteLength) {
  const minimum = Math.max(0, byteLength - 65_557);
  for (let offset = byteLength - 22; offset >= minimum; offset -= 1) {
    if (view.getUint32(offset, true) === ZIP_END_SIGNATURE) {
      const commentLength = view.getUint16(offset + 20, true);
      if (offset + 22 + commentLength === byteLength) return offset;
    }
  }
  fail("invalid_zip");
}

function decodeZipName(nameBytes, flags) {
  try {
    if (flags & ZIP_UTF8_FLAG) return decoder.decode(nameBytes);
    if (nameBytes.some((byte) => byte > 0x7f)) fail("unsupported_filename_encoding");
    return String.fromCharCode(...nameBytes);
  } catch (error) {
    if (error instanceof PythonProjectArchiveError) throw error;
    fail("invalid_zip_filename");
  }
}

async function readDeflatedEntry(compressed, expectedSize, maxSize) {
  if (typeof DecompressionStream !== "function") {
    fail("unsupported_compression");
  }

  let stream;
  try {
    stream = new Blob([compressed]).stream().pipeThrough(
      new DecompressionStream("deflate-raw"),
    );
  } catch {
    fail("unsupported_compression");
  }

  const reader = stream.getReader();
  const chunks = [];
  let total = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;

      if (total > expectedSize || total > maxSize) {
        await reader.cancel();
        fail("decompressed_size_mismatch");
      }
      chunks.push(value);
    }
  } catch (error) {
    if (error instanceof PythonProjectArchiveError) throw error;
    fail("invalid_compressed_data");
  } finally {
    reader.releaseLock();
  }

  if (total !== expectedSize) fail("decompressed_size_mismatch");
  return concatBytes(chunks);
}

function parseCentralDirectory(bytes, view, eocdOffset) {
  const diskNumber = view.getUint16(eocdOffset + 4, true);
  const centralDisk = view.getUint16(eocdOffset + 6, true);
  const entriesOnDisk = view.getUint16(eocdOffset + 8, true);
  const entryCount = view.getUint16(eocdOffset + 10, true);
  const centralSize = view.getUint32(eocdOffset + 12, true);
  const centralOffset = view.getUint32(eocdOffset + 16, true);

  if (diskNumber !== 0 || centralDisk !== 0 || entriesOnDisk !== entryCount) {
    fail("unsupported_multidisk_archive");
  }
  if (entryCount === 0xffff || centralSize === 0xffffffff || centralOffset === 0xffffffff) {
    fail("unsupported_zip64");
  }
  if (entryCount > MAX_PROJECT_FILES + 2) fail("file_count_limit");
  if (centralOffset + centralSize > eocdOffset) fail("invalid_zip");

  const centralEnd = centralOffset + centralSize;
  const entries = [];
  let cursor = centralOffset;

  for (let index = 0; index < entryCount; index += 1) {
    if (cursor + 46 > centralEnd || view.getUint32(cursor, true) !== ZIP_CENTRAL_HEADER_SIGNATURE) {
      fail("invalid_zip");
    }

    const flags = view.getUint16(cursor + 8, true);
    const method = view.getUint16(cursor + 10, true);
    const crc = view.getUint32(cursor + 16, true);
    const compressedSize = view.getUint32(cursor + 20, true);
    const uncompressedSize = view.getUint32(cursor + 24, true);
    const nameLength = view.getUint16(cursor + 28, true);
    const extraLength = view.getUint16(cursor + 30, true);
    const commentLength = view.getUint16(cursor + 32, true);
    const diskStart = view.getUint16(cursor + 34, true);
    const localOffset = view.getUint32(cursor + 42, true);
    const recordLength = 46 + nameLength + extraLength + commentLength;

    if (cursor + recordLength > centralEnd) fail("invalid_zip");
    if (flags & (0x0001 | 0x0040 | 0x2000)) fail("encrypted_archive");
    if (diskStart !== 0) fail("unsupported_multidisk_archive");
    if (
      compressedSize === 0xffffffff ||
      uncompressedSize === 0xffffffff ||
      localOffset === 0xffffffff
    ) {
      fail("unsupported_zip64");
    }

    const nameBytes = bytes.subarray(cursor + 46, cursor + 46 + nameLength);
    const path = decodeZipName(nameBytes, flags);
    entries.push({
      path,
      flags,
      method,
      crc,
      compressedSize,
      uncompressedSize,
      localOffset,
    });
    cursor += recordLength;
  }

  if (cursor !== centralEnd) fail("invalid_zip");
  return entries;
}

function getEntryData(bytes, view, centralEntry, centralOffset) {
  const {
    path,
    flags,
    method,
    crc,
    compressedSize,
    uncompressedSize,
    localOffset,
  } = centralEntry;

  if (localOffset + 30 > centralOffset) fail("invalid_zip");
  if (view.getUint32(localOffset, true) !== ZIP_LOCAL_HEADER_SIGNATURE) {
    fail("invalid_zip");
  }

  const localFlags = view.getUint16(localOffset + 6, true);
  const localMethod = view.getUint16(localOffset + 8, true);
  const localCrc = view.getUint32(localOffset + 14, true);
  const localCompressedSize = view.getUint32(localOffset + 18, true);
  const localUncompressedSize = view.getUint32(localOffset + 22, true);
  const localNameLength = view.getUint16(localOffset + 26, true);
  const localExtraLength = view.getUint16(localOffset + 28, true);
  const dataOffset = localOffset + 30 + localNameLength + localExtraLength;
  const dataEnd = dataOffset + compressedSize;

  if (localFlags !== flags || localMethod !== method) fail("invalid_zip");
  if (dataOffset > centralOffset || dataEnd > centralOffset) fail("invalid_zip");

  const localName = decodeZipName(
    bytes.subarray(localOffset + 30, localOffset + 30 + localNameLength),
    localFlags,
  );
  if (localName !== path) fail("invalid_zip");

  if (!(flags & ZIP_DATA_DESCRIPTOR_FLAG)) {
    if (
      localCrc !== crc ||
      localCompressedSize !== compressedSize ||
      localUncompressedSize !== uncompressedSize
    ) {
      fail("invalid_zip");
    }
  }

  return bytes.subarray(dataOffset, dataEnd);
}

/**
 * Read this Playground's ZIP format. Accepts STORE and DEFLATE entries and
 * verifies manifest metadata, file paths, sizes, and CRC-32 checksums.
 */
export async function readProjectArchive(input) {
  const bytes = asUint8Array(input);
  if (bytes.byteLength < 22 || bytes.byteLength > MAX_PROJECT_ARCHIVE_BYTES) {
    fail(bytes.byteLength > MAX_PROJECT_ARCHIVE_BYTES ? "archive_size_limit" : "invalid_zip");
  }

  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const eocdOffset = findEndRecord(view, bytes.byteLength);
  const entries = parseCentralDirectory(bytes, view, eocdOffset);
  const filesByPath = new Map();
  let totalProjectBytes = 0;

  const seenPaths = new Set();
  for (const entry of entries) {
    if (seenPaths.has(entry.path)) fail("duplicate_entry");
    seenPaths.add(entry.path);

    if (entry.path.endsWith("/")) {
      if (entry.path !== "files/" || entry.uncompressedSize !== 0) {
        fail("unsafe_path");
      }
      continue;
    }

    if (entry.path !== "manifest.json" && !/^files\/[a-z0-9_]+\.py$/.test(entry.path)) {
      fail("unsafe_path");
    }

    const isManifest = entry.path === "manifest.json";
    const entryLimit = isManifest ? MANIFEST_MAX_BYTES : MAX_PROJECT_FILE_BYTES;
    if (entry.uncompressedSize > entryLimit) fail("file_size_limit");

    if (!isManifest) {
      totalProjectBytes += entry.uncompressedSize;
      if (totalProjectBytes > MAX_PROJECT_TOTAL_BYTES) fail("project_size_limit");
    }

    if (entry.method !== 0 && entry.method !== 8) fail("unsupported_compression");
    if (entry.method === 0 && entry.compressedSize !== entry.uncompressedSize) {
      fail("invalid_zip");
    }

    const compressed = getEntryData(bytes, view, entry, view.getUint32(eocdOffset + 16, true));
    const contents =
      entry.method === 0
        ? compressed
        : await readDeflatedEntry(compressed, entry.uncompressedSize, entryLimit);

    if (contents.byteLength !== entry.uncompressedSize) fail("decompressed_size_mismatch");
    if (crc32(contents) !== entry.crc) fail("checksum_mismatch");
    filesByPath.set(entry.path, contents);
  }

  const manifestBytes = filesByPath.get("manifest.json");
  if (!manifestBytes) fail("missing_manifest");

  let manifest;
  try {
    manifest = JSON.parse(decoder.decode(manifestBytes));
  } catch {
    fail("invalid_manifest");
  }

  if (
    !isRecord(manifest) ||
    manifest.format !== PYTHON_PROJECT_FORMAT ||
    manifest.version !== PYTHON_PROJECT_VERSION ||
    typeof manifest.exportedAt !== "string" ||
    Number.isNaN(Date.parse(manifest.exportedAt)) ||
    manifest.mainFile !== "main.py" ||
    typeof manifest.activeFile !== "string" ||
    !Array.isArray(manifest.files)
  ) {
    fail("invalid_manifest");
  }

  if (manifest.files.length === 0 || manifest.files.length > MAX_PROJECT_FILES) {
    fail("file_count_limit");
  }

  const restoredFiles = Object.create(null);
  const declaredPaths = new Set();
  let manifestTotalBytes = 0;

  for (const item of manifest.files) {
    if (!isRecord(item) || typeof item.name !== "string" || item.path !== `files/${item.name}`) {
      fail("invalid_manifest");
    }
    if (item.name.length > 128 || !FILE_NAME_PATTERN.test(item.name)) {
      fail("unsafe_filename");
    }
    if (
      item.name !== "main.py" &&
      RESERVED_MODULE_NAMES.has(item.name.slice(0, -3))
    ) {
      fail("reserved_filename");
    }
    if (declaredPaths.has(item.path)) fail("duplicate_entry");
    declaredPaths.add(item.path);

    const contentBytes = filesByPath.get(item.path);
    if (!contentBytes) fail("manifest_file_missing");
    if (
      !Number.isSafeInteger(item.size) ||
      item.size < 0 ||
      item.size !== contentBytes.byteLength ||
      typeof item.crc32 !== "string" ||
      item.crc32 !== crc32Hex(contentBytes)
    ) {
      fail("manifest_mismatch");
    }

    manifestTotalBytes += item.size;
    if (manifestTotalBytes > MAX_PROJECT_TOTAL_BYTES) fail("project_size_limit");

    try {
      restoredFiles[item.name] = decoder.decode(contentBytes);
    } catch {
      fail("invalid_file_encoding");
    }
  }

  if (!Object.hasOwn(restoredFiles, "main.py")) fail("missing_main_file");
  if (!Object.hasOwn(restoredFiles, manifest.activeFile)) fail("invalid_active_file");

  const archiveFilePaths = [...filesByPath.keys()].filter((path) => path !== "manifest.json");
  if (
    archiveFilePaths.length !== manifest.files.length ||
    archiveFilePaths.some((path) => !declaredPaths.has(path))
  ) {
    fail("manifest_mismatch");
  }

  return {
    files: restoredFiles,
    activeFile: manifest.activeFile,
    exportedAt: manifest.exportedAt,
    fileCount: manifest.files.length,
    totalBytes: manifestTotalBytes,
  };
}
