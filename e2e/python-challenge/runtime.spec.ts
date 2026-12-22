import { expect, test, type APIRequestContext, type Locator, type Page } from "@playwright/test";

const CHALLENGE_PATH = "/challenges/python/hello-python/";
const CHALLENGE_ID = "py-basic-001";
const CHALLENGE_VERSION = 1;
const DATABASE_NAME = "jurnal-it-python-challenge";
const PROGRESS_STORE = "progress";

const SKULPT_SCRIPT_URL =
  "https://cdn.jsdelivr.net/npm/skulpt@1.2.0/dist/skulpt.min.js";
const SKULPT_STDLIB_URL =
  "https://cdn.jsdelivr.net/npm/skulpt@1.2.0/dist/skulpt-stdlib.js";
const SKULPT_ASSET_URLS = [SKULPT_SCRIPT_URL, SKULPT_STDLIB_URL] as const;

/**
 * Verify the external runtime dependency before the positive browser test.
 * This intentionally fails the test with an explicit environmental diagnosis;
 * it must not silently skip the real-runtime test when the CDN is unavailable.
 */
async function assertSkulptCdnReachable(request: APIRequestContext) {
  const results = await Promise.all(
    SKULPT_ASSET_URLS.map(async (url) => {
      try {
        const response = await request.get(url, { timeout: 15_000 });
        const result = { url, status: response.status(), ok: response.ok() };
        await response.dispose();
        return result;
      } catch (error) {
        const detail = error instanceof Error ? error.message : String(error);
        throw new Error(
          `[E2E_ENVIRONMENT_FAILURE] Cannot reach the pinned Skulpt CDN asset ${url}: ${detail}`,
        );
      }
    }),
  );

  const failed = results.filter((result) => !result.ok);
  if (failed.length > 0) {
    const detail = failed.map(({ url, status }) => `${url} (HTTP ${status})`).join("; ");
    throw new Error(
      `[E2E_ENVIRONMENT_FAILURE] The pinned Skulpt CDN preflight returned an unsuccessful response: ${detail}`,
    );
  }
}

async function waitForChallengeReady(page: Page) {
  await page.goto(CHALLENGE_PATH);

  const challenge = page.locator("[data-python-challenge-page]");
  await expect(challenge).toHaveAttribute("data-challenge-id", CHALLENGE_ID);
  await expect(challenge).toHaveAttribute(
    "data-challenge-version",
    String(CHALLENGE_VERSION),
  );
  await expect(challenge).toHaveAttribute("data-challenge-access", "unlocked");

  const editor = page.locator("[data-python-challenge-editor]");
  await expect
    .poll(() => editor.getAttribute("data-editor-state"), {
      message: "The challenge editor should initialize or enter its textarea fallback.",
      timeout: 30_000,
    })
    .toMatch(/^(ready|fallback)$/);

  const runButton = page.locator("[data-run-all-tests]");
  await expect(runButton).toBeEnabled();
  return { challenge, editor, runButton };
}

/**
 * Set source through the real editor UI. Avoid relying on undocumented
 * properties attached to CodeMirror's wrapper or source textarea.
 */
async function setEditorSource(page: Page, editor: Locator, source: string) {
  const codeMirror = editor.locator(".CodeMirror");
  if (await codeMirror.count()) {
    await expect(codeMirror).toBeVisible();
    await codeMirror.click();
    await expect
      .poll(() => codeMirror.evaluate((node) => node.contains(document.activeElement)))
      .toBe(true);
    await page.keyboard.press("Control+A");
    await page.keyboard.type(source);
    await expect(codeMirror.locator(".CodeMirror-line").first()).toContainText(source);
    return;
  }

  await editor.locator("textarea").fill(source);
}

async function readChallengeProgress(page: Page) {
  return page.evaluate(async ({ databaseName, storeName, challengeId, challengeVersion }) => {
    const database = await new Promise<IDBDatabase>((resolve, reject) => {
      const openRequest = indexedDB.open(databaseName);
      openRequest.onsuccess = () => resolve(openRequest.result);
      openRequest.onerror = () => reject(openRequest.error ?? new Error("Unable to open Python Challenge IndexedDB."));
      openRequest.onblocked = () => reject(new Error("Python Challenge IndexedDB is blocked while reading the E2E result."));
    });

    try {
      if (!database.objectStoreNames.contains(storeName)) {
        throw new Error(`IndexedDB object store "${storeName}" does not exist.`);
      }

      return await new Promise((resolve, reject) => {
        const transaction = database.transaction(storeName, "readonly");
        const getRequest = transaction.objectStore(storeName).get([
          challengeId,
          challengeVersion,
        ]);
        let record: unknown = null;

        getRequest.onsuccess = () => {
          record = getRequest.result ?? null;
        };
        getRequest.onerror = () => {
          reject(getRequest.error ?? new Error("Unable to read the Python Challenge progress record."));
        };
        transaction.oncomplete = () => resolve(record);
        transaction.onerror = () => {
          reject(transaction.error ?? new Error("IndexedDB progress read transaction failed."));
        };
        transaction.onabort = () => {
          reject(transaction.error ?? new Error("IndexedDB progress read transaction was aborted."));
        };
      });
    } finally {
      database.close();
    }
  }, {
    databaseName: DATABASE_NAME,
    storeName: PROGRESS_STORE,
    challengeId: CHALLENGE_ID,
    challengeVersion: CHALLENGE_VERSION,
  });
}

async function expectSkulptScriptIntegrity(page: Page, url: string) {
  const metadata = await page.evaluate((assetUrl) => {
    const script = [...document.scripts].find((candidate) => candidate.src === assetUrl);
    return script
      ? {
          integrity: script.getAttribute("integrity"),
          crossOrigin: script.crossOrigin,
        }
      : null;
  }, url);

  expect(metadata, `Expected a loaded script element for ${url}`).not.toBeNull();
  expect(metadata).toMatchObject({
    integrity: expect.stringMatching(/^sha384-[A-Za-z0-9+/=]+$/),
    crossOrigin: "anonymous",
  });
}

test("runs the real Skulpt 1.2.0 runtime and persists a completed challenge", async ({
  page,
  request,
}) => {
  await assertSkulptCdnReachable(request);

  const { editor, runButton } = await waitForChallengeReady(page);
  await setEditorSource(page, editor, 'print("Hello, Python!")');

  // Capture the actual browser responses, not only the API preflight responses.
  const scriptResponsePromise = page.waitForResponse(
    (response) => response.url() === SKULPT_SCRIPT_URL,
    { timeout: 20_000 },
  );
  const standardLibraryResponsePromise = page.waitForResponse(
    (response) => response.url() === SKULPT_STDLIB_URL,
    { timeout: 20_000 },
  );

  await runButton.click();

  const [scriptResponse, standardLibraryResponse] = await Promise.all([
    scriptResponsePromise,
    standardLibraryResponsePromise,
  ]);
  expect(scriptResponse.status()).toBe(200);
  expect(standardLibraryResponse.status()).toBe(200);

  const output = page.locator("[data-challenge-output]");
  const testCase = page.locator("[data-test-case]").first();
  const resultDialog = page.locator("[data-challenge-result-dialog]");

  await expect(output).toHaveAttribute("data-state", "passed");
  await expect(testCase.locator("[data-test-status]")).toHaveAttribute(
    "data-state",
    "passed",
  );
  const actualOutput = await testCase.locator("[data-test-actual]").evaluate(
    (node) => node.textContent,
  );
  expect(actualOutput).toBe("Hello, Python!\n");
  await expect(resultDialog).toBeVisible();
  await expect(resultDialog).toHaveAttribute("data-result-state", "success");
  await expect(resultDialog.locator("[data-result-next]")).toBeVisible();

  await expectSkulptScriptIntegrity(page, SKULPT_SCRIPT_URL);
  await expectSkulptScriptIntegrity(page, SKULPT_STDLIB_URL);

  const progress = await readChallengeProgress(page);
  expect(progress).toMatchObject({
    challengeId: CHALLENGE_ID,
    challengeVersion: CHALLENGE_VERSION,
    status: "completed",
    lastRunStatus: "passed",
    passedTestCount: 1,
    totalTestCount: 1,
    attemptCount: 1,
  });
  expect(progress).toHaveProperty("completedAt");
});

test("does not complete a challenge when the pinned Skulpt CDN script is blocked", async ({
  page,
}) => {
  let blockedRequestCount = 0;

  await page.route(SKULPT_SCRIPT_URL, async (route) => {
    blockedRequestCount += 1;
    await route.abort("blockedbyclient");
  });

  const { challenge, runButton } = await waitForChallengeReady(page);
  await runButton.click();

  const output = page.locator("[data-challenge-output]");
  const resultDialog = page.locator("[data-challenge-result-dialog]");
  const nextButton = resultDialog.locator("[data-result-next]");

  await expect(output).toHaveAttribute("data-state", "runtime_error");
  await expect(resultDialog).toBeVisible();
  await expect(resultDialog).toHaveAttribute("data-result-state", "failure");
  await expect(nextButton).toBeHidden();
  await expect.poll(() => blockedRequestCount).toBe(1);
  await expect(challenge).not.toHaveAttribute("data-challenge-completed", "true");

  const progress = await readChallengeProgress(page);
  expect(progress).toMatchObject({
    challengeId: CHALLENGE_ID,
    challengeVersion: CHALLENGE_VERSION,
    status: "in_progress",
    lastRunStatus: "runtime_error",
    passedTestCount: 0,
    totalTestCount: 1,
    attemptCount: 1,
  });
  expect(progress).not.toHaveProperty("completedAt");
});
