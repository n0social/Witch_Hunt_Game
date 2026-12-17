/** Streams to Devvit playtest CMD when ?playtest= is on the post URL. */
const PREFIX = "[WH-DEBUG-SERVER]";

export function playtestServerLog(
  event: string,
  detail?: Record<string, unknown>
): void {
  try {
    if (detail === undefined) {
      console.log(PREFIX, event);
    } else {
      console.log(PREFIX, { event, ...detail });
    }
  } catch {
    /* ignore */
  }
}

export function playtestServerError(event: string, detail?: Record<string, unknown>): void {
  try {
    console.error(PREFIX, { event, error: true, ...detail });
  } catch {
    /* ignore */
  }
}