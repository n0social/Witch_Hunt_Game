/** Client ↔ Devvit server JSON contracts (Reddit shell). */

export type InitResponse = {
  type: "init";
  postId: string;
  subredditName: string | null;
  userId: string | null;
  displayName: string;
  lobbyStatus: "waiting" | "open";
  seatsFilled: number;
  seatsMax: number;
};

export type JoinLobbyResponse = {
  type: "join_lobby";
  postId: string;
  displayName: string;
  seatsFilled: number;
  seatsMax: number;
};

export type SeatPublic = {
  seatIndex: number;
  displayName: string | null;
};

export type MatchStateResponse = {
  type: "match_state";
  postId: string;
  phase: "lobby" | "intro";
  seatsFilled: number;
  seatsMax: number;
  seats: SeatPublic[];
  updatedAtMs: number;
};

export type ApiError = {
  status: "error";
  message: string;
};