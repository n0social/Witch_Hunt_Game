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
    const ids = devSelectableRoles().map((o) => o.roleId);
    const removedFromRoster = [
      "black_scribe",
      "bulwark",
      "hex_thief",
      "lone_heretic",
      "mesmerist",
      "mourning_witch",
      "nymph",
      "pretender",
      "rival",
      "two_witness",
    ];
    for (const removed of removedFromRoster) {
      expect(ids).not.toContain(removed);
    }
  });
});