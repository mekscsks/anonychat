"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { RefreshCw, Home } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function EndedPage() {
  const router = useRouter();

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-6">
      {/* Ambient */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full bg-surface-2/50 blur-3xl" />
      </div>

      <div className="relative flex flex-col items-center gap-7 text-center max-w-xs animate-fade-in">
        {/* Icon */}
        <div className="w-16 h-16 rounded-full bg-surface-2 border border-border flex items-center justify-center">
          <span className="text-3xl">👋</span>
        </div>

        <div className="flex flex-col gap-2">
          <h1 className="text-2xl font-bold text-text-primary">Chat ended</h1>
          <p className="text-text-secondary text-sm leading-relaxed">
            The conversation is over. No history is saved.
            <br />
            Ready to meet someone new?
          </p>
        </div>

        <div className="flex flex-col gap-3 w-full">
          <Button
            size="lg"
            className="w-full"
            onClick={() => router.push("/start")}
          >
            <RefreshCw size={16} />
            Find Another Stranger
          </Button>

          <Link href="/">
            <Button variant="ghost" size="md" className="w-full">
              <Home size={16} />
              Home
            </Button>
          </Link>
        </div>

        <p className="text-xs text-text-dim">
          Your alias is still active for this session.
        </p>
      </div>
    </main>
  );
}
