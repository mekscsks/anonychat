import Link from "next/link";
import { Shield, Zap, EyeOff, RefreshCw } from "lucide-react";

export default function HomePage() {
  return (
    <main className="min-h-screen flex flex-col">
      {/* Nav */}
      <nav className="flex items-center justify-between px-6 py-5 max-w-5xl mx-auto w-full">
        <span className="font-mono font-bold text-accent text-lg tracking-tight">
          anon<span className="text-text-secondary">chat</span>
        </span>
        <Link
          href="/start"
          className="text-sm text-text-secondary hover:text-text-primary transition-colors"
        >
          Start chatting →
        </Link>
      </nav>

      {/* Hero */}
      <section className="flex-1 flex flex-col items-center justify-center text-center px-6 py-20">
        {/* Ambient glow */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-accent/5 blur-3xl" />
        </div>

        <div className="relative max-w-2xl mx-auto flex flex-col items-center gap-8">
          {/* Badge */}
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface-2 border border-border text-xs text-text-secondary font-mono">
            <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse-slow" />
            No account required
          </span>

          {/* Headline */}
          <h1 className="text-5xl sm:text-6xl font-bold leading-tight tracking-tight text-text-primary">
            Talk to a
            <br />
            <span className="text-accent">stranger</span>.
            <br />
          </h1>

          <p className="text-text-secondary text-lg max-w-md leading-relaxed">
            Talk to someone. Stay anonymous.No signup, no identity, no strings attached.Just you, an alias, and a conversation.
          </p>

          {/* CTA */}
          <Link
            href="/start"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-accent text-white font-semibold text-base shadow-accent hover:bg-accent-dim hover:shadow-accent-lg transition-all duration-200 active:scale-[0.98]"
          >
            <Zap size={18} />
            Start Anonymous Chat
          </Link>

          <p className="text-xs text-text-dim">
            You'll get a random alias. No email. No password.
          </p>
        </div>
      </section>

      {/* Features */}
     
      {/* Footer */}
      <footer className="border-t border-border py-5 text-center">
        <p className="text-xs text-text-dim">
          By using AnonChat you agree to keep conversations respectful.
        </p>
      </footer>
    </main>
  );
}
