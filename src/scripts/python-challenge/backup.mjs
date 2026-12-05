import {
  validateProgressRecord,
  validateSolutionRecord,
} from "./storage/records.mjs";

export const PYTHON_CHALLENGE_BACKUP_FORMAT = "jurnal-it-python-challenge-backup";
export const PYTHON_CHALLENGE_BACKUP_SCHEMA_VERSION = 1;
export const MAX_PYTHON_CHALLENGE_BACKUP_BYTES = 10 * 1024 * 1024;
export const MAX_PYTHON_CHALLENGE_BACKUP_RECORDS = 1_000;
export const MAX_PYTHON_CHALLENGE_SOLUTION_BYTES = 512 * 1024;
export const MAX_PYTHON_CHALLENGE_ZIP_SOURCE_BYTES = 50 * 1024 * 1024;

const encoder = new TextEncoder();

function assertPlainObject(value, label) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new TypeError(`${label} must be an object.`);
  }
}

function assertTimestamp(value, label) {
  if (typeof value !== "string" || Number.isNaN(Date.parse(value))) {
    throw new TypeError(`${label} must be a valid ISO timestamp.`);
  }
}

function recordKey(record) {
  return JSON.stringify([record.challengeId, record.challengeVersion]);
}

function validateUniqueRecords(records, validate, label) {
  if (!Array.isArray(records)) throw new TypeError(`${label} must be an array.`);
  if (records.length > MAX_PYTHON_CHALLENGE_BACKUP_RECORDS) {
    throw new RangeError(`${label} exceeds the ${MAX_PYTHON_CHALLENGE_BACKUP_RECORDS} record limit.`);
  }
  const seen = new Set();
  return records.map((record, index) => {
    validate(record);
    const key = recordKey(record);
    if (seen.has(key)) throw new TypeError(`${label}[${index}] duplicates a challenge-version record.`);
    seen.add(key);
    return record;
  });
}

function validateSnapshot(snapshot) {
  assertPlainObject(snapshot, "Snapshot");
  const progress = validateUniqueRecords(snapshot.progress, validateProgressRecord, "progress");
  const solutions = validateUniqueRecords(snapshot.solutions, validateSolutionRecord, "solutions");
  for (const [index, solution] of solutions.entries()) {
    if (encoder.encode(solution.source).byteLength > MAX_PYTHON_CHALLENGE_SOLUTION_BYTES) {
      throw new RangeError(`solutions[${index}].source exceeds the 512 KiB limit.`);
    }
  }
  return { progress, solutions };
}

export function createPythonChallengeBackup(snapshot, {
  includeSolutions = true,
  exportedAt = new Date().toISOString(),
} = {}) {
  assertTimestamp(exportedAt, "exportedAt");
  assertPlainObject(snapshot, "Snapshot");
  const progress = validateUniqueRecords(snapshot.progress, validateProgressRecord, "progress");
  const solutions = includeSolutions
    ? validateUniqueRecords(snapshot.solutions, validateSolutionRecord, "solutions")
    : [];
  for (const [index, solution] of solutions.entries()) {
    if (encoder.encode(solution.source).byteLength > MAX_PYTHON_CHALLENGE_SOLUTION_BYTES) {
      throw new RangeError(`solutions[${index}].source exceeds the 512 KiB limit.`);
    }
  }
  const backup = {
    format: PYTHON_CHALLENGE_BACKUP_FORMAT,
    schemaVersion: PYTHON_CHALLENGE_BACKUP_SCHEMA_VERSION,
    exportedAt,
    progress,
    solutions,
  };
  const json = `${JSON.stringify(backup, null, 2)}\n`;
  if (encoder.encode(json).byteLength > MAX_PYTHON_CHALLENGE_BACKUP_BYTES) {
    throw new RangeError("The backup exceeds the 10 MiB file size limit.");
  }
  return backup;
}

export function serializePythonChallengeBackup(backup) {
  const normalized = parsePythonChallengeBackup(JSON.stringify(backup));
  const json = `${JSON.stringify(normalized, null, 2)}\n`;
  if (encoder.encode(json).byteLength > MAX_PYTHON_CHALLENGE_BACKUP_BYTES) {
    throw new RangeError("The backup exceeds the 10 MiB file size limit.");
  }
  return json;
}

export function parsePythonChallengeBackup(jsonText) {
  if (typeof jsonText !== "string") throw new TypeError("Backup content must be text.");
  if (encoder.encode(jsonText).byteLength > MAX_PYTHON_CHALLENGE_BACKUP_BYTES) {
    throw new RangeError("The backup exceeds the 10 MiB file size limit.");
  }

  let parsed;
  try {
    parsed = JSON.parse(jsonText);
  } catch (error) {
    throw new TypeError("The selected file is not valid JSON.", { cause: error });
  }
  assertPlainObject(parsed, "Backup");
  if (parsed.format !== PYTHON_CHALLENGE_BACKUP_FORMAT) {
    throw new TypeError("The selected file is not a Python Challenge backup.");
  }
  if (parsed.schemaVersion !== PYTHON_CHALLENGE_BACKUP_SCHEMA_VERSION) {
    throw new TypeError(`Unsupported backup schema version: ${String(parsed.schemaVersion)}.`);
  }
  assertTimestamp(parsed.exportedAt, "exportedAt");

  const { progress, solutions } = validateSnapshot(parsed);
  return {
    format: PYTHON_CHALLENGE_BACKUP_FORMAT,
    schemaVersion: PYTHON_CHALLENGE_BACKUP_SCHEMA_VERSION,
    exportedAt: parsed.exportedAt,
    progress,
    solutions,
  };
}

export function createPythonChallengeImportPreview({
  backup,
  localSnapshot,
  availableChallenges = [],
} = {}) {
  const incoming = validateSnapshot(backup);
  const local = validateSnapshot(localSnapshot);
  const localProgress = new Map(local.progress.map((record) => [recordKey(record), record]));
  const localSolutions = new Map(local.solutions.map((record) => [recordKey(record), record]));
  const available = new Set(availableChallenges.map((item) =>
    recordKey({ challengeId: item.challengeId, challengeVersion: item.challengeVersion }),
  ));
  const unknownKeys = new Set();

  for (const record of [...incoming.progress, ...incoming.solutions]) {
    const key = recordKey(record);
    if (!available.has(key)) unknownKeys.add(key);
  }

  return {
    progressCount: incoming.progress.length,
    solutionCount: incoming.solutions.length,
    progressConflicts: incoming.progress.filter((record) => localProgress.has(recordKey(record))).length,
    solutionConflicts: incoming.solutions.filter((record) => {
      const localRecord = localSolutions.get(recordKey(record));
      return localRecord && localRecord.source !== record.source;
    }).length,
    archivedChallengeVersions: unknownKeys.size,
    localProgressNotInBackup: local.progress.filter((record) =>
      !incoming.progress.some((item) => recordKey(item) === recordKey(record)),
    ).length,
    localSolutionsNotInBackup: local.solutions.filter((record) =>
      !incoming.solutions.some((item) => recordKey(item) === recordKey(record)),
    ).length,
  };
}

function safePathSegment(value) {
  const safe = String(value).toLowerCase().replace(/[^a-z0-9_-]+/g, "-").replace(/^-+|-+$/g, "");
  return safe || "challenge";
}

export async function createPythonChallengeSolutionsZip(snapshot, availableChallenges = [], {
  language = "id",
  now = new Date(),
  zipModuleLoader = () => import("fflate"),
} = {}) {
  const valid = validateSnapshot(snapshot);
  if (valid.solutions.length === 0) throw new Error("There are no saved solutions to export.");

  const { zipSync, strToU8 } = await zipModuleLoader();
  if (typeof zipSync !== "function" || typeof strToU8 !== "function") {
    throw new TypeError("The ZIP library did not expose zipSync and strToU8.");
  }

  const metadata = new Map(availableChallenges.map((item) => [
    recordKey({ challengeId: item.challengeId, challengeVersion: item.challengeVersion }),
    item,
  ]));
  const exportedAt = (now instanceof Date ? now : new Date(now)).toISOString();
  const manifest = {
    format: "jurnal-it-python-challenge-solutions",
    schemaVersion: 1,
    exportedAt,
    solutions: [],
  };
  const files = {};
  let totalSourceBytes = 0;

  for (const solution of [...valid.solutions].sort((a, b) =>
    a.challengeId.localeCompare(b.challengeId) || a.challengeVersion - b.challengeVersion,
  )) {
    const key = recordKey(solution);
    const known = metadata.get(key);
    const folder = `${safePathSegment(solution.challengeId)}-v${solution.challengeVersion}`;
    const path = `solutions/${folder}/solution.py`;
    const sourceBytes = encoder.encode(solution.source);
    totalSourceBytes += sourceBytes.byteLength;
    if (totalSourceBytes > MAX_PYTHON_CHALLENGE_ZIP_SOURCE_BYTES) {
      throw new RangeError("The ZIP export exceeds the 50 MiB total source limit.");
    }
    if (Object.hasOwn(files, path)) {
      throw new TypeError("Two challenge IDs produce the same safe ZIP path.");
    }
    files[path] = sourceBytes;
    manifest.solutions.push({
      challengeId: solution.challengeId,
      challengeVersion: solution.challengeVersion,
      title: known?.title ?? solution.challengeId,
      path,
      updatedAt: solution.updatedAt,
    });
  }

  const readme = language === "en"
    ? "# Python Challenge Solutions\n\nThis archive contains your locally saved Python solutions. Each solution is in its own folder. `manifest.json` records the challenge ID, challenge version, and export path.\n"
    : "# Solusi Python Challenge\n\nArsip ini berisi solusi Python yang tersimpan secara lokal. Setiap solusi berada dalam foldernya sendiri. `manifest.json` mencatat ID challenge, versi challenge, dan lokasi file ekspor.\n";
  files["README.md"] = strToU8(readme);
  files["manifest.json"] = strToU8(`${JSON.stringify(manifest, null, 2)}\n`);
  return zipSync(files, { level: 6 });
}

