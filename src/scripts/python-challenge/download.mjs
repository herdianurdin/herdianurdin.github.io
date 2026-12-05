export function safePythonFilename(value) {
  const safe = String(value ?? "solution")
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `${safe || "solution"}.py`;
}

export function downloadBlob(blob, filename, {
  documentRef = globalThis.document,
  urlApi = globalThis.URL,
} = {}) {
  if (!blob || typeof blob !== "object") throw new TypeError("A Blob is required.");
  if (!documentRef?.body || typeof urlApi?.createObjectURL !== "function") {
    throw new Error("File downloads are not available in this browser.");
  }

  const objectUrl = urlApi.createObjectURL(blob);
  const anchor = documentRef.createElement("a");
  anchor.href = objectUrl;
  anchor.download = filename;
  anchor.hidden = true;
  try {
    documentRef.body.appendChild(anchor);
    anchor.click();
  } finally {
    anchor.remove();
    setTimeout(() => urlApi.revokeObjectURL(objectUrl), 0);
  }
}

export function downloadPythonSolution(source, filename, options) {
  if (typeof source !== "string") throw new TypeError("Python solution source must be a string.");
  const blob = new Blob([source], { type: "text/x-python;charset=utf-8" });
  downloadBlob(blob, safePythonFilename(filename), options);
}

export function downloadJsonFile(jsonText, filename, options) {
  if (typeof jsonText !== "string") throw new TypeError("JSON content must be a string.");
  const blob = new Blob([jsonText], { type: "application/json;charset=utf-8" });
  downloadBlob(blob, filename, options);
}

export function downloadZipFile(bytes, filename, options) {
  if (!(bytes instanceof Uint8Array)) throw new TypeError("ZIP content must be a Uint8Array.");
  const blob = new Blob([bytes], { type: "application/zip" });
  downloadBlob(blob, filename, options);
}

