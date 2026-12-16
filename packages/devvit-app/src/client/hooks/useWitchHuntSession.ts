import { useCallback, useEffect, useMemo, useState } from "react";
import type { InitResponse, MatchStateResponse } from "../../shared/api.js";
import { createDevvitMatchTransport } from "../transport/match-transport.js";

type SessionState = {
  loading: boolean;
  error: string | null;
  init: InitResponse | null;
  match: MatchStateResponse | null;
  displayName: string;
  joined: boolean;
};

export function useWitchHuntSession() {
  const transport = useMemo(() => createDevvitMatchTransport(), []);
  const [state, setState] = useState<SessionState>({
    loading: true,
    error: null,
    init: null,
    match: null,
    displayName: "",
    joined: false,
  });

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const init = await transport.init();
        if (cancelled) return;
        setState((s) => ({
          ...s,
          loading: false,
          init,
          displayName: init.displayName,
        }));
      } catch (e) {
        if (cancelled) return;
        setState((s) => ({
          ...s,
          loading: false,
          error: e instanceof Error ? e.message : "Init failed",
        }));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [transport]);

  useEffect(() => {
    if (!state.init) return;
    const id = window.setInterval(() => {
      void transport.pollMatchState().then((match) => {
        setState((s) => ({ ...s, match }));
      });
    }, 2000);
    return () => window.clearInterval(id);
  }, [state.init, transport]);

  const join = useCallback(async () => {
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const res = await transport.joinLobby(state.displayName);
      const match = await transport.pollMatchState();
      setState((s) => ({
        ...s,
        loading: false,
        joined: true,
        match,
        init: s.init
          ? {
              ...s.init,
              seatsFilled: res.seatsFilled,
              lobbyStatus: res.seatsFilled >= res.seatsMax ? "open" : "waiting",
            }
          : s.init,
      }));
    } catch (e) {
      setState((s) => ({
        ...s,
        loading: false,
        error: e instanceof Error ? e.message : "Join failed",
      }));
    }
  }, [state.displayName, transport]);

  const setDisplayName = useCallback((displayName: string) => {
    setState((s) => ({ ...s, displayName }));
  }, []);

  return { ...state, join, setDisplayName };
}