export function getChallengeProgressKey(challenge) {
  return `${challenge.challengeId}:${challenge.challengeVersion}`;
}

export function getChallengeAccessState({
  challenge,
  orderedChallenges,
  progressRecords,
} = {}) {
  if (!challenge || !Array.isArray(orderedChallenges) || !Array.isArray(progressRecords)) {
    throw new TypeError("challenge, orderedChallenges, and progressRecords are required.");
  }

  const completedKeys = new Set(
    progressRecords
      .filter((record) => record?.status === "completed")
      .map(getChallengeProgressKey),
  );
  const targetKey = getChallengeProgressKey(challenge);
  const alreadyCompleted = completedKeys.has(targetKey);

  if (alreadyCompleted) {
    return Object.freeze({ unlocked: true, completed: true, prerequisite: null });
  }

  const previousChallenges = [...orderedChallenges]
    .filter((item) => item.order < challenge.order)
    .sort((a, b) => a.order - b.order);
  const prerequisite = previousChallenges.find((item) => !completedKeys.has(getChallengeProgressKey(item))) ?? null;

  return Object.freeze({
    unlocked: prerequisite === null,
    completed: false,
    prerequisite,
  });
}

export function getNextChallengeHref(orderedChallenges, challengeId, hrefForChallenge, catalogHref) {
  if (!Array.isArray(orderedChallenges) || typeof hrefForChallenge !== "function") {
    throw new TypeError("orderedChallenges and hrefForChallenge are required.");
  }
  const ordered = [...orderedChallenges].sort((a, b) => a.order - b.order);
  const index = ordered.findIndex((item) => item.challengeId === challengeId);
  if (index < 0) return catalogHref ?? "";
  const next = ordered[index + 1];
  return next ? hrefForChallenge(next) : (catalogHref ?? "");
}
