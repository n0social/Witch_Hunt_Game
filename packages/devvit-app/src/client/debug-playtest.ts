import { CLIENT_VERSION } from "@witch-hunt/shared";

declare const __WH_BUILD_REV__: string | undefined;

const PREFIX = "[WH-DEBUG]";

function emit(level: "log" | "error" | "warn", event: string, detail?: unknown) {
  const payload = detail === undefined ? event : { event, detail };
  console[level](PREFIX, payload);
}

/** Logs boot + runtime errors to the browser console (Devvit playtest streams these when ?playtest= is on the post URL). */
export function installPlaytestDebug(): void {
  const rev = typeof __WH_BUILD_REV__ !== "undefined" ? __WH_BUILD_REV__ : "unknown";
  emit("log", "boot", {
    clientVersion: CLIENT_VERSION,
    gitRev: rev,
    href: globalThis.location?.href,
    hasDevvit: Boolean((globalThis as { devvit?: unknown }).devvit),
    username: (globalThis as { devvit?: { context?: { username?: string } } }).devvit?.context
      ?.username,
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