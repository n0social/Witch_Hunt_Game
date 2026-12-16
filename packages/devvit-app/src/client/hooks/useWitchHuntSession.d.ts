import type { InitResponse, MatchStateResponse } from "../../shared/api.js";
export declare function useWitchHuntSession(): {
    join: () => Promise<void>;
    setDisplayName: (displayName: string) => void;
    loading: boolean;
    error: string | null;
    init: InitResponse | null;
    match: MatchStateResponse | null;
    displayName: string;
    joined: boolean;
};
