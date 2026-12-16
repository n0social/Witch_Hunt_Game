import { useCallback, useEffect, useMemo, useState } from "react";
import {
  emptyMatchClientView,
  type ClientMessage,
  type MatchActionResult,
  type MatchClientView,
  type MatchTransport,
} from "@witch-hunt/shared";

type MatchClientState = {
  loading: boolean;
  error: string | null;
  joined: boolean;
  displayName: string;
  channelId: string | null;
  view: MatchClientView;
};

export function useMatchClient(transport: MatchTransport) {
  const [state, setState] = useState<MatchClientState>({
    loading: true,
    error: null,
    joined: false,
    displayName: "",
    channelId: null,
    view: emptyMatchClientView(),
  });

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const session = await transport.initSession?.();
        if (cancelled) return;
        const publicSnap = (await transport.fetchPublicState?.()) ?? null;
        if (cancelled) return;
        setState((s) => ({
          ...s,
          loading: false,
          displayName: session?.displayName ?? s.displayName,
          channelId: session?.postId ?? session?.matchId ?? null,
          view: {
            public: publicSnap,
            private: s.view.private,
          },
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
    if (!state.channelId) return;
    return transport.subscribePublicState(state.channelId, (publicState) => {
      setState((s) => ({
        ...s,
        view: { ...s.view, public: publicState },
      }));
      void transport.fetchPrivateState?.().then((privateState) => {
        if (!privateState) return;
        setState((s) => ({
          ...s,
          view: { ...s.view, private: privateState },
        }));
      });
    });
  }, [state.channelId, transport]);

  const join = useCallback(async () => {
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      await transport.joinLobby(state.displayName);
      const [publicSnap, privateSnap] = await Promise.all([
        transport.fetchPublicState?.() ?? null,
        transport.fetchPrivateState?.() ?? null,
      ]);
      setState((s) => ({
        ...s,
        loading: false,
        joined: true,
        view: {
          public: publicSnap,
          private: privateSnap ?? s.view.private,
        },
      }));
    } catch (e) {
      setState((s) => ({
        ...s,
        loading: false,
        error: e instanceof Error ? e.message : "Join failed",
      }));
    }
  }, [state.displayName, transport]);

  const ready = useCallback(async () => {
    const res = await transport.sendReady();
    if (!res.ok && res.reason !== "not_supported") {
      setState((s) => ({
        ...s,
        error:
          res.reason === "disconnected" ? "Could not signal ready" : s.error,
      }));
    } else if (res.ok) {
      const publicSnap = (await transport.fetchPublicState?.()) ?? null;
      setState((s) => ({
        ...s,
        view: { ...s.view, public: publicSnap ?? s.view.public },
      }));
    }
    return res;
  }, [transport]);

  const setDisplayName = useCallback((displayName: string) => {
    setState((s) => ({ ...s, displayName }));
  }, []);

  const sendClientMessage = useCallback(
    async (msg: ClientMessage): Promise<MatchActionResult> => {
      const res = await transport.sendClientMessage(msg);
      if (!res.ok) {
        if (res.reason === "rejected") {
          setState((s) => ({
            ...s,
            error: res.message ?? res.code ?? "Action rejected",
          }));
        }
        return res;
      }
      const [publicSnap, privateSnap] = await Promise.all([
        transport.fetchPublicState?.() ?? null,
        transport.fetchPrivateState?.() ?? null,
      ]);
      setState((s) => ({
        ...s,
        error: null,
        view: {
          public: publicSnap ?? s.view.public,
          private: privateSnap ?? s.view.private,
        },
      }));
      return res;
    },
    [transport]
  );

  const seatsFilled = useMemo(() => {
    const pub = state.view.public;
    if (pub) return pub.lobby.fillCount;
    return undefined;
  }, [state.view.public]);

  return {
    ...state,
    seatsFilled,
    join,
    ready,
    setDisplayName,
    sendClientMessage,
  };
}