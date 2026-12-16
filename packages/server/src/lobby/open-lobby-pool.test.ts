import { describe, expect, it } from "vitest";
import { desiredOpenLobbyPoolTarget } from "./open-lobby-pool.js";

describe("desiredOpenLobbyPoolTarget", () => {
  it("keeps minimum when plenty of joinable tables", () => {
    expect(desiredOpenLobbyPoolTarget(10, 0, 10, 32)).toBe(10);
    expect(desiredOpenLobbyPoolTarget(15, 5, 10, 32)).toBe(10);
  });

  it("scales up when joinable slots drop below minimum", () => {
    expect(desiredOpenLobbyPoolTarget(9, 0, 10, 32)).toBe(13);
    expect(desiredOpenLobbyPoolTarget(5, 0, 10, 32)).toBe(25);
    expect(desiredOpenLobbyPoolTarget(0, 0, 10, 32)).toBe(32);
  });

  it("hits max when more than min lobbies are filling", () => {
    expect(desiredOpenLobbyPoolTarget(10, 11, 10, 32)).toBe(32);
  });
});