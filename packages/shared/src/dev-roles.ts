import {
  DEV_SELECTABLE_ROLE_IDS,
  ROLE_DISPLAY,
  type RoleId,
} from "./constants.js";

export type DevRoleOption = { roleId: RoleId; label: string };

/** In-game roster roles for the dev lobby picker (sorted by display name). */
export function devSelectableRoles(): DevRoleOption[] {
  return DEV_SELECTABLE_ROLE_IDS.map((roleId) => ({
    roleId,
    label: ROLE_DISPLAY[roleId],
  })).sort((a, b) => a.label.localeCompare(b.label));
}

export function isDevSelectableRole(roleId: string): roleId is RoleId {
  return (DEV_SELECTABLE_ROLE_IDS as readonly string[]).includes(roleId);
}