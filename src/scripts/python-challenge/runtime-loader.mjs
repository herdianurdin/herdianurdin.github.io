const scriptPromises = new Map();

function loadScript(asset, documentRef) {
  if (!asset || typeof asset.url !== "string" || !asset.url || typeof asset.integrity !== "string" || !asset.integrity) {
    return Promise.reject(new TypeError("A URL and integrity value are required for each Skulpt asset."));
  }

  const cached = scriptPromises.get(asset.url);
  if (cached) return cached;

  const promise = new Promise((resolve, reject) => {
    const script = documentRef.createElement("script");
    script.src = asset.url;
    script.integrity = asset.integrity;
    script.crossOrigin = "anonymous";
    script.async = true;
    script.addEventListener("load", resolve, { once: true });
    script.addEventListener("error", () => {
      script.remove();
      reject(new Error(`Unable to load the Python runtime asset: ${asset.url}`));
    }, { once: true });
    documentRef.head.appendChild(script);
  }).catch((error) => {
    scriptPromises.delete(asset.url);
    throw error;
  });

  scriptPromises.set(asset.url, promise);
  return promise;
}

/** Load the pinned Skulpt runtime and its standard library in order. */
export async function loadSkulptRuntimeAssets({
  runtimeAssets,
  documentRef = globalThis.document,
  globalRef = globalThis,
} = {}) {
  if (!documentRef?.createElement || !documentRef?.head?.appendChild) {
    throw new TypeError("A browser document is required to load Skulpt.");
  }
  if (!runtimeAssets?.script || !runtimeAssets?.standardLibrary) {
    throw new TypeError("Pinned Skulpt script and standard-library assets are required.");
  }

  await loadScript(runtimeAssets.script, documentRef);
  await loadScript(runtimeAssets.standardLibrary, documentRef);

  if (
    !globalRef.Sk ||
    typeof globalRef.Sk.configure !== "function" ||
    typeof globalRef.Sk.importMainWithBody !== "function" ||
    typeof globalRef.Sk.misceval?.asyncToPromise !== "function"
  ) {
    throw new Error("Skulpt did not initialize a compatible runtime after its assets loaded.");
  }

  return globalRef.Sk;
}
