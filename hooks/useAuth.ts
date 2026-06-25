"use client";

import { useState, useEffect } from "react";
import { User } from "firebase/auth";
import { signInAnon, bootstrapUser, onAuth } from "@/services/auth";

interface AuthState {
  user: User | null;
  loading: boolean;
  error: string | null;
}

export function useAuth(): AuthState {
  const [state, setState] = useState<AuthState>({
    user: null,
    loading: true,
    error: null,
  });

  useEffect(() => {
    // Listen for auth state
    const unsub = onAuth(async (firebaseUser) => {
      if (firebaseUser) {
        try {
          await bootstrapUser(firebaseUser.uid);
          setState({ user: firebaseUser, loading: false, error: null });
        } catch (err) {
          console.error("[useAuth] bootstrap error", err);
          setState({ user: firebaseUser, loading: false, error: null });
        }
      } else {
        // Not signed in — sign in anonymously
        try {
          await signInAnon();
          // Auth state change will re-trigger this listener
        } catch (err) {
          setState({
            user: null,
            loading: false,
            error: "Failed to initialize session. Please refresh.",
          });
        }
      }
    });

    return () => unsub();
  }, []);

  return state;
}
