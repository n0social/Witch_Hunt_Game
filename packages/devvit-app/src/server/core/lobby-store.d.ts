export type LobbySnapshot = {
    seatsFilled: number;
    seatsMax: number;
    lobbyStatus: "waiting" | "open";
};
export declare function readLobbySnapshot(postId: string): Promise<LobbySnapshot>;
export declare function joinLobbySeat(postId: string, userId: string, rawDisplayName: string): Promise<{
    ok: true;
    seatIndex: number;
    displayName: string;
} | {
    ok: false;
    message: string;
}>;
