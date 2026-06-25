"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw, Wifi } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useAppUser } from "@/hooks/useAppUser";
import { useMatchmaking } from "@/hooks/useMatchmaking";
import { Button } from "@/components/ui/Button";
import { AliasTag } from "@/components/ui/AliasTag";
import { FullPageLoader, PulsingDots } from "@/components/ui/Spinner";
import { regenerateAlias } from "@/services/user";

export default function StartPage() {
  const router = useRouter();
  const { user, loading: authLoading, error: authError } = useAuth();
  const { appUser, loading: userLoading } = useAppUser(user?.uid);
  const { state, chatId, error: matchError, findStranger, cancelSearch, reset } =
    useMatchmaking(user?.uid, appUser);

  // Navigate when matched
  useEffect(() => {
    if (state === "matched" && chatId) {
      router.push(`/chat/${chatId}`);
    }
  }, [state, chatId, router]);

  // On mount: check if user already has an active chat
  useEffect(() => {
    if (appUser?.activeChatId && appUser.status === "matched") {
      router.push(`/chat/${appUser.activeChatId}`);
    }
  }, [appUser, router]);

  if (authLoading || userLoading) {
    return <FullPageLoader message="Setting up your anonymous session…" />;
  }

  if (authError) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="text-center">
          <p className="text-danger">{authError}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 text-sm text-accent underline"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const handleRegenerateAlias = async () => {
    if (!user?.uid) return;
    await regenerateAlias(user.uid);
  };

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-6 relative">
      {/* Ambient */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-accent/5 blur-3xl" />
      </div>

      <div className="relative w-full max-w-sm flex flex-col items-center gap-8">
        {/* Logo */}
        <div className="text-center">
          <span className="font-mono font-bold text-accent text-xl tracking-tight">
            anon<span className="text-text-secondary">chat</span>
          </span>
        </div>

        {/* Alias card */}
        <div className="w-full bg-surface-1 border border-border rounded-2xl p-6 flex flex-col items-center gap-4">
          <p className="text-xs text-text-dim uppercase tracking-widest font-mono">
            Your anonymous identity
          </p>

          {appUser?.alias ? (
            <AliasTag alias={appUser.alias} size="lg" />
          ) : (
            <div className="w-24 h-8 bg-surface-3 rounded-lg animate-pulse" />
          )}

          <button
            onClick={handleRegenerateAlias}
            disabled={state === "searching"}
            className="text-xs text-text-dim hover:text-accent transition-colors flex items-center gap-1.5 disabled:opacity-40 disabled:pointer-events-none"
          >
            <RefreshCw size={11} />
            Generate new alias
          </button>
        </div>

        {/* Match state */}
        {state === "idle" && (
          <div className="w-full flex flex-col gap-3 animate-fade-in">
            <Button
              className="w-full"
              size="lg"
              onClick={findStranger}
              disabled={!appUser}
            >
              <Wifi size={18} />
              Find Someone
            </Button>
            <p className="text-center text-xs text-text-dim">
              You'll be matched with a random stranger
            </p>
          </div>
        )}

        {state === "searching" && (
          <div className="w-full flex flex-col items-center gap-5 animate-fade-in">
            <div className="flex flex-col items-center gap-3">
              <PulsingDots />
              <p className="text-text-secondary text-sm font-medium">
                Looking for someone…
              </p>
              <p className="text-text-dim text-xs text-center max-w-[220px]">
                Hang tight. We're finding a stranger for you.
              </p>
            </div>
            <Button variant="ghost" size="sm" onClick={cancelSearch}>
              Cancel
            </Button>
          </div>
        )}

        {state === "error" && (
          <div className="w-full flex flex-col items-center gap-4 animate-fade-in">
            <p className="text-danger text-sm text-center">{matchError}</p>
            <Button onClick={() => reset()} variant="outline" size="md">
              Try Again
            </Button>
          </div>
        )}
      </div>
    </main>
  );
}
