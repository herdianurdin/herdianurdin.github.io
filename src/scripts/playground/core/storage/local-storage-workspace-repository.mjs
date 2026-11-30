function isUsableCodec(codec) {
  return (
    codec !== null &&
    typeof codec === "object" &&
    typeof codec.decode === "function" &&
    typeof codec.encode === "function"
  );
}

function resolveNow(now) {
  return typeof now === "function" ? now() : now;
}

/**
 * Create a localStorage-backed repository around an adapter-owned codec.
 * The repository never overwrites a malformed or unknown existing payload.
 *
 * `reset()` is intentionally explicit: callers must invoke it as a deliberate
 * recovery action before saving over data that could not be decoded.
 */
export function createLocalStorageWorkspaceRepository({
  storage,
  key,
  codec,
  now = () => new Date(),
} = {}) {
  if (typeof key !== "string" || key.trim() === "") {
    throw new TypeError("A non-empty storage key is required.");
  }
  if (!isUsableCodec(codec)) {
    throw new TypeError("A workspace codec with decode() and encode() is required.");
  }

  async function load() {
    if (!storage || typeof storage.getItem !== "function") {
      return { status: "unavailable" };
    }

    let serialized;
    try {
      serialized = storage.getItem(key);
    } catch {
      return { status: "unavailable" };
    }

    try {
      const decoded = codec.decode(serialized);
      if (decoded?.status === "empty") return { status: "empty" };
      if (decoded?.status === "restored") {
        return {
          status: "restored",
          workspace: decoded.workspace,
          savedAt: decoded.savedAt,
        };
      }
      if (decoded?.status === "unsupported_version") {
        return {
          status: "unsupported_version",
          version: decoded.version,
        };
      }
      return {
        status: "invalid",
        reason: decoded?.code ?? "invalid_existing_data",
      };
    } catch {
      return { status: "invalid", reason: "codec_decode_failed" };
    }
  }

  async function save(workspace) {
    if (
      !storage ||
      typeof storage.getItem !== "function" ||
      typeof storage.setItem !== "function"
    ) {
      return { status: "unavailable" };
    }

    let existing;
    try {
      existing = storage.getItem(key);
    } catch {
      return { status: "unavailable" };
    }

    // Never replace data that this version of the adapter cannot safely read.
    if (existing !== null) {
      let decoded;
      try {
        decoded = codec.decode(existing);
      } catch {
        return { status: "blocked", reason: "invalid_existing_data" };
      }

      if (decoded?.status === "unsupported_version") {
        return {
          status: "blocked",
          reason: "unsupported_version",
          version: decoded.version,
        };
      }

      if (decoded?.status !== "restored") {
        return {
          status: "blocked",
          reason: "invalid_existing_data",
        };
      }
    }

    let serialized;
    try {
      serialized = codec.encode(workspace, { now: resolveNow(now) });
      if (typeof serialized !== "string") {
        return { status: "invalid", reason: "codec_invalid_output" };
      }
    } catch (error) {
      return {
        status: "invalid",
        reason: typeof error?.code === "string" ? error.code : "invalid_workspace",
      };
    }

    try {
      storage.setItem(key, serialized);
      return { status: "saved" };
    } catch {
      return { status: "failed" };
    }
  }

  async function reset() {
    if (!storage || typeof storage.removeItem !== "function") {
      return { status: "unavailable" };
    }

    try {
      storage.removeItem(key);
      return { status: "cleared" };
    } catch {
      return { status: "failed" };
    }
  }

  return Object.freeze({ load, save, reset, key });
}
