export type OpenLobbyRow = {
  lobbyId: string;
  label: string;
  fillCount: number;
  required: number;
};

/** The fullest table that still has a seat. */
export function pickOpenTable(rows: OpenLobbyRow[]): OpenLobbyRow | null {
  const open = rows.filter((row) => row.fillCount < row.required);
  open.sort((a, b) => b.fillCount - a.fillCount || a.label.localeCompare(b.label));
  return open[0] ?? null;
}
