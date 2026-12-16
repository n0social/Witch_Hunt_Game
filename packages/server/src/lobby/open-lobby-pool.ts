import { LOBBY_SIZE } from "@witch-hunt/shared";

export const DEFAULT_OPEN_LOBBY_POOL_MIN = 10;
export const DEFAULT_OPEN_LOBBY_POOL_MAX = 32;

/**
 * Joinable pool target: keep `min` empty tables by default; scale toward `max`
 * when joinable slots run low or more than `min` lobbies are actively filling.
 */
export function desiredOpenLobbyPoolTarget(
  joinableCount: number,
  activeFillingCount: number,
  min = DEFAULT_OPEN_LOBBY_POOL_MIN,
  max = DEFAULT_OPEN_LOBBY_POOL_MAX
): number {
  const floor = Math.min(64, Math.max(1, Math.floor(min)));
  const ceiling = Math.min(64, Math.max(floor, Math.floor(max)));

  if (joinableCount >= floor && activeFillingCount <= floor) {
    return floor;
  }

  if (joinableCount < floor) {
    const deficit = floor - joinableCount;
    return Math.min(ceiling, floor + deficit * 3);
  }

  if (activeFillingCount > floor) {
    return ceiling;
  }

  return floor;
}

export function openLobbyPoolCounts(
  rows: readonly { fillCount: number }[]
): { joinable: number; activeFilling: number } {
  let joinable = 0;
  let activeFilling = 0;
  for (const row of rows) {
    if (row.fillCount < LOBBY_SIZE) joinable += 1;
    if (row.fillCount > 0 && row.fillCount < LOBBY_SIZE) activeFilling += 1;
  }
  return { joinable, activeFilling };
}