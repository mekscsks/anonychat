"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { onSnapshot, doc } from "firebase/firestore";
import { db } from "@/firebase/config";
import { matchmake, cancelMatchmaking } from "@/services/matchmaking";
import type { AppUser } from "@/types";

type MatchState = "idle" | "searching" | "matched" | "error";

export function useMatchmaking(uid: string | undefined, appUser: AppUser | null) {
  const [state, setState] = useState<MatchState>("idle");
  const [chatId, setChatId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const pollingRef = useRef<NodeJS.Timeout | null>(null);
  const isSearching = useRef(false);

  // Poll for a match every few seconds when waiting
  const startPolling = useCallback(
    (currentUid: string) => {
      if (pollingRef.current) clearInterval(pollingRef.current);

      pollingRef.current = setInterval(async () => {
        if (!isSearching.current) return;
        const result = await matchmake(currentUid);
        if (result.type === "matched") {
          isSearching.current = false;
          clearInterval(pollingRef.current!);
          setState("matched");
          setChatId(result.chatId);
        }
      }, 3000);
    },
    []
  );

  const stopPolling = useCallback(() => {
    if (pollingRef.current) {
      clearInterval(pollingRef.current);
      pollingRef.current = null;
    }
    isSearching.current = false;
  }, []);

  // Watch user doc for activeChatId changes (so the other user's match triggers navigation)
  useEffect(() => {
    if (!uid || state !== "searching") return;

    const unsub = onSnapshot(doc(db, "users", uid), (snap) => {
      if (!snap.exists()) return;
      const data = snap.data();
      if (data?.activeChatId && data?.status === "matched") {
        stopPolling();
        setState("matched");
        setChatId(data.activeChatId);
      }
    });

    return () => unsub();
  }, [uid, state, stopPolling]);

  // Cleanup on unmount
  useEffect(() => {
    return () => stopPolling();
  }, [stopPolling]);

  const findStranger = useCallback(async () => {
    if (!uid || state === "searching") return;

    setState("searching");
    setError(null);
    isSearching.current = true;

    const result = await matchmake(uid);

    if (result.type === "matched" || result.type === "already_matched") {
      isSearching.current = false;
      setState("matched");
      setChatId(result.chatId);
    } else if (result.type === "waiting") {
      // Start polling for a match
      startPolling(uid);
    } else {
      isSearching.current = false;
      setState("error");
      setError(result.message);
    }
  }, [uid, state, startPolling]);

  const cancelSearch = useCallback(async () => {
    if (!uid) return;
    stopPolling();
    setState("idle");
    await cancelMatchmaking(uid);
  }, [uid, stopPolling]);

  const reset = useCallback(() => {
    stopPolling();
    setState("idle");
    setChatId(null);
    setError(null);
  }, [stopPolling]);

  return { state, chatId, error, findStranger, cancelSearch, reset };
}
