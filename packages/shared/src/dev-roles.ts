import { ROLE_DISPLAY, type RoleId } from "./constants.js";

export type DevRoleOption = { roleId: RoleId; label: string };

/** All roster roles for the dev lobby picker (sorted by display name). */
export function devSelectableRoles(): DevRoleOption[] {
  return (Object.keys(ROLE_DISPLAY) as RoleId[])
    .map((roleId) => ({ roleId, label: ROLE_DISPLAY[roleId] }))
    .sort((a, b) => a.label.localeCompare(b.label));
}

export function isDevSelectableRole(roleId: string): roleId is RoleId {
  return roleId in ROLE_DISPLAY;
}