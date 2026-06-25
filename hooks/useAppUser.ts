"use client";

import { useState, useEffect } from "react";
import { subscribeUser } from "@/services/user";
import type { AppUser } from "@/types";

export function useAppUser(uid: string | undefined): {
  appUser: AppUser | null;
  loading: boolean;
} {
  const [appUser, setAppUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!uid) {
      setLoading(false);
      return;
    }

    const unsub = subscribeUser(uid, (user) => {
      setAppUser(user);
      setLoading(false);
    });

    return () => unsub();
  }, [uid]);

  return { appUser, loading };
}
