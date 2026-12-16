import { describe, expect, it } from "vitest";
import { devSelectableRoles } from "./dev-roles.js";
import { ROLE_DISPLAY } from "./constants.js";

describe("devSelectableRoles", () => {
  it("lists every roster role with a label", () => {
    const options = devSelectableRoles();
    expect(options.length).toBe(Object.keys(ROLE_DISPLAY).length);
    expect(options.some((o) => o.roleId === "constable" && o.label === "Minister")).toBe(true);
    expect(options.some((o) => o.roleId === "witch")).toBe(true);
  });
});