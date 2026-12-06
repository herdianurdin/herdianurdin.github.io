import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const persistence = readFileSync(
  path.join(root, "src/scripts/python-challenge/progress-page-controller.mjs"),
  "utf8",
);

test("solution-save failure simulation is opt-in and development-only", () => {
  assert.match(persistence, /import\.meta\.env\?\.DEV !== true/);
  assert.match(persistence, /debugPythonChallengeSave/);
  assert.match(persistence, /property === "saveSolution"/);
  assert.match(persistence, /new Proxy\(repository/);
  assert.match(persistence, /repositoryFactory: createPersistenceRepositoryFactory/);
  assert.match(persistence, /Progress writes remain real/);
});
