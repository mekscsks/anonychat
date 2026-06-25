"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, RefreshCw, Shield } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useAppUser } from "@/hooks/useAppUser";
import { regenerateAlias } from "@/services/user";
import { Button } from "@/components/ui/Button";
import { AliasTag } from "@/components/ui/AliasTag";
import { FullPageLoader } from "@/components/ui/Spinner";

export default function SettingsPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const { appUser } = useAppUser(user?.uid);
  const [regenerating, setRegenerating] = useState(false);
  const [newAlias, setNewAlias] = useState<string | null>(null);

  const handleRegenerate = async () => {
    if (!user?.uid || regenerating) return;
    setRegenerating(true);
    try {
      const alias = await regenerateAlias(user.uid);
      setNewAlias(alias);
    } finally {
      setRegenerating(false);
    }
  };

  if (loading) return <FullPageLoader />;

  const currentAlias = newAlias ?? appUser?.alias ?? "…";

  return (
    <main className="min-h-screen flex flex-col p-6 max-w-md mx-auto">
      {/* Nav */}
      <button
        onClick={() => router.back()}
        className="flex items-center gap-2 text-text-secondary hover:text-text-primary transition-colors mb-8 text-sm"
      >
        <ArrowLeft size={16} />
        Back
      </button>

      <h1 className="text-2xl font-bold text-text-primary mb-8">Settings</h1>

      {/* Alias section */}
      <section className="bg-surface-1 border border-border rounded-2xl p-5 flex flex-col gap-4 mb-4">
        <div className="flex items-center gap-2">
          <Shield size={16} className="text-accent" />
          <p className="text-sm font-semibold text-text-primary">Your Alias</p>
        </div>

        <AliasTag alias={currentAlias} size="lg" label="Current alias" />

        <p className="text-xs text-text-secondary leading-relaxed">
          Your alias is randomly generated and changes only when you regenerate it.
          Strangers see only this name — never your real identity.
        </p>

        <Button
          variant="outline"
          size="sm"
          onClick={handleRegenerate}
          loading={regenerating}
          className="self-start"
        >
          <RefreshCw size={14} />
          Generate New Alias
        </Button>
      </section>

      {/* Privacy note */}
      <section className="bg-surface-1 border border-border rounded-2xl p-5 flex flex-col gap-3">
        <p className="text-sm font-semibold text-text-primary flex items-center gap-2">
          <Shield size={16} className="text-success" />
          Privacy
        </p>
        <ul className="flex flex-col gap-2">
          {[
            "No email or password is ever required.",
            "No chat history is stored for users.",
            "Your real identity is never revealed.",
            "Sessions are anonymous by default.",
          ].map((item) => (
            <li key={item} className="text-xs text-text-secondary flex gap-2">
              <span className="text-success mt-0.5">✓</span>
              {item}
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
