export const PYTHON_CHALLENGE_PROGRESS_STATUSES = Object.freeze([
  "in_progress",
  "completed",
]);

export const PYTHON_CHALLENGE_LAST_RUN_STATUSES = Object.freeze([
  "passed",
  "failed",
  "timeout",
  "cancelled",
  "runtime_error",
]);

const isPlainRecord = (value) =>
  value !== null && typeof value === "object" && !Array.isArray(value);

function assertNonEmptyString(value, field) {
  if (typeof value !== "string" || !value.trim()) {
    throw new TypeError(`${field} must be a non-empty string.`);
  }
}

function assertVersion(value, field = "challengeVersion") {
  if (!Number.isSafeInteger(value) || value < 1) {
    throw new TypeError(`${field} must be a positive safe integer.`);
  }
}

function assertIsoTimestamp(value, field) {
  if (typeof value !== "string" || Number.isNaN(Date.parse(value))) {
    throw new TypeError(`${field} must be a valid ISO timestamp.`);
  }
}

export function validateProgressRecord(record) {
  if (!isPlainRecord(record)) throw new TypeError("Progress record must be an object.");
  assertNonEmptyString(record.challengeId, "challengeId");
  assertVersion(record.challengeVersion);

  if (!PYTHON_CHALLENGE_PROGRESS_STATUSES.includes(record.status)) {
    throw new TypeError("Progress status must be in_progress or completed.");
  }
  if (!Number.isSafeInteger(record.attemptCount) || record.attemptCount < 1) {
    throw new TypeError("attemptCount must be a positive safe integer.");
  }
  if (!Number.isSafeInteger(record.passedTestCount) || record.passedTestCount < 0) {
    throw new TypeError("passedTestCount must be a non-negative safe integer.");
  }
  if (!Number.isSafeInteger(record.totalTestCount) || record.totalTestCount < 1) {
    throw new TypeError("totalTestCount must be a positive safe integer.");
  }
  if (record.passedTestCount > record.totalTestCount) {
    throw new RangeError("passedTestCount cannot exceed totalTestCount.");
  }
  assertIsoTimestamp(record.firstAttemptAt, "firstAttemptAt");
  assertIsoTimestamp(record.lastAttemptAt, "lastAttemptAt");
  assertIsoTimestamp(record.updatedAt, "updatedAt");

  if (record.lastRunStatus !== undefined && !PYTHON_CHALLENGE_LAST_RUN_STATUSES.includes(record.lastRunStatus)) {
    throw new TypeError("lastRunStatus is not supported.");
  }
  if (record.status === "completed") {
    assertIsoTimestamp(record.completedAt, "completedAt");
  } else if (record.completedAt !== undefined) {
    assertIsoTimestamp(record.completedAt, "completedAt");
  }

  return record;
}

export function validateSolutionRecord(record) {
  if (!isPlainRecord(record)) throw new TypeError("Solution record must be an object.");
  assertNonEmptyString(record.challengeId, "challengeId");
  assertVersion(record.challengeVersion);
  if (typeof record.source !== "string") throw new TypeError("source must be a string.");
  assertIsoTimestamp(record.updatedAt, "updatedAt");
  return record;
}

export function getChallengeRecordKey(challengeId, challengeVersion) {
  assertNonEmptyString(challengeId, "challengeId");
  assertVersion(challengeVersion);
  return [challengeId, challengeVersion];
}

/**
 * Deterministically merge two records for the same challenge version.
 * Used by the backup/import stage; no attempt counts are added because a backup
 * does not contain an event history and adding could double-count attempts.
 */
export function mergeProgressRecords(localRecord, incomingRecord) {
  validateProgressRecord(localRecord);
  validateProgressRecord(incomingRecord);
  if (
    localRecord.challengeId !== incomingRecord.challengeId ||
    localRecord.challengeVersion !== incomingRecord.challengeVersion
  ) {
    throw new TypeError("Progress records must refer to the same challenge version.");
  }

  const latest = Date.parse(localRecord.updatedAt) >= Date.parse(incomingRecord.updatedAt)
    ? localRecord
    : incomingRecord;
  const completed = localRecord.status === "completed" || incomingRecord.status === "completed";
  const completionTimes = [localRecord.completedAt, incomingRecord.completedAt]
    .filter(Boolean)
    .map(Date.parse);

  return validateProgressRecord({
    challengeId: localRecord.challengeId,
    challengeVersion: localRecord.challengeVersion,
    status: completed ? "completed" : "in_progress",
    attemptCount: Math.max(localRecord.attemptCount, incomingRecord.attemptCount),
    firstAttemptAt: [localRecord.firstAttemptAt, incomingRecord.firstAttemptAt]
      .sort((a, b) => Date.parse(a) - Date.parse(b))[0],
    lastAttemptAt: latest.lastAttemptAt,
    ...(latest.lastRunStatus ? { lastRunStatus: latest.lastRunStatus } : {}),
    passedTestCount: latest.passedTestCount,
    totalTestCount: latest.totalTestCount,
    ...(completionTimes.length ? { completedAt: new Date(Math.min(...completionTimes)).toISOString() } : {}),
    updatedAt: latest.updatedAt,
  });
}

export function mergeSolutionRecords(localRecord, incomingRecord) {
  validateSolutionRecord(localRecord);
  validateSolutionRecord(incomingRecord);
  if (
    localRecord.challengeId !== incomingRecord.challengeId ||
    localRecord.challengeVersion !== incomingRecord.challengeVersion
  ) {
    throw new TypeError("Solution records must refer to the same challenge version.");
  }
  return Date.parse(localRecord.updatedAt) >= Date.parse(incomingRecord.updatedAt)
    ? localRecord
    : incomingRecord;
}
