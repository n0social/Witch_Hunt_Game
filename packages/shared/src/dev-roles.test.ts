import { describe, expect, it } from "vitest";
import { devSelectableRoles } from "./dev-roles.js";
import { ROLE_DISPLAY } from "./constants.js";

describe("devSelectableRoles", () => {
  it("lists every in-game role with a label", () => {
    const options = devSelectableRoles();
    expect(options.length).toBe(Object.keys(ROLE_DISPLAY).length);
    expect(options.some((o) => o.roleId === "constable" && o.label === "Minister")).toBe(true);
    expect(options.some((o) => o.roleId === "witch")).toBe(true);
  });

  it("excludes removed roster roles from the dev picker", () => {
    const ids = new Set(devSelectableRoles().map((o) => o.roleId));
    for (const removed of [
      "nymph",
      "bulwark",
      "two_witness",
      "mourning_witch",
      "lone_heretic",
      "rival",
    ] as const) {
      expect(ids.has(removed)).toBe(false);
    }
  });
});