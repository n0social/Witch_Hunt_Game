import { CLIENT_VERSION } from "@witch-hunt/shared";

declare const __WH_BUILD_REV__: string | undefined;

const PREFIX = "[WH-DEBUG]";

function emit(level: "log" | "error" | "warn", event: string, detail?: unknown) {
  const payload = detail === undefined ? { event } : { event, detail };
  console[level](PREFIX, payload);
}

/** Logs boot + runtime errors (Devvit playtest streams these when ?playtest= is on the post URL). */
export function installPlaytestDebug(surface: "splash" | "game" = "splash"): void {
  const rev = typeof __WH_BUILD_REV__ !== "undefined" ? __WH_BUILD_REV__ : "unknown";
  emit("log", "boot", {
    surface,
    clientVersion: CLIENT_VERSION,
    gitRev: rev,
    href: globalThis.location?.href,
    hasDevvit: Boolean((globalThis as { devvit?: unknown }).devvit),
    username: (globalThis as { devvit?: { context?: { username?: string } } }).devvit?.context
      ?.username,
    hint: "Copy lines starting with [WH-DEBUG] or [WH-DEBUG-SERVER] from this CMD window",
  });

  globalThis.addEventListener("error", (ev) => {
    emit("error", "window.error", {
      message: ev.message,
      filename: ev.filename,
      lineno: ev.lineno,
      colno: ev.colno,
    });
  });

  globalThis.addEventListener("unhandledrejection", (ev) => {
    const reason = ev.reason;
    emit("error", "unhandledrejection", {
      message: reason instanceof Error ? reason.message : String(reason),
      stack: reason instanceof Error ? reason.stack : undefined,
    });
  });
}

export function playtestDebug(event: string, detail?: unknown): void {
  emit("log", event, detail);
}

export function playtestDebugWarn(event: string, detail?: unknown): void {
  emit("warn", event, detail);
}

export function playtestDebugError(event: string, detail?: unknown): void {
  emit("error", event, detail);
}

/** Probe whether a sprite URL resolves in the WebView (lobby checklist #1). */
export async function playtestProbeImage(url: string): Promise<void> {
  playtestDebug("sprite.probe.start", { url });
  try {
    const res = await fetch(url, { method: "GET" });
    playtestDebug(res.ok ? "sprite.probe.ok" : "sprite.probe.http_fail", {
      url,
      status: res.status,
      contentType: res.headers.get("content-type"),
    });
  } catch (e) {
    playtestDebugError("sprite.probe.fail", {
      url,
      message: e instanceof Error ? e.message : String(e),
    });
  }
}