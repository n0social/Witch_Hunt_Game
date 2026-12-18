import { DISPLAY_NAME_MAX, type DisplayNameErrorCode } from "@witch-hunt/shared";

export function displayNameErrorHint(code: DisplayNameErrorCode | string): string {
  switch (code) {
    case "too_short":
      return "Name must be at least 2 characters.";
    case "too_long":
      return `Name must be at most ${DISPLAY_NAME_MAX} characters.`;
    case "invalid_chars":
      return "Use letters, numbers, spaces, hyphen, or underscore.";
    case "moderated":
      return "That name isn’t allowed. Choose another.";
    default:
      return `Enter a display name (2–${DISPLAY_NAME_MAX} characters).`;
  }
}