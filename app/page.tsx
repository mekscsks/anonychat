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
            Leave no trace.
          </h1>

          <p className="text-text-secondary text-lg max-w-md leading-relaxed">
            Instant anonymous one-on-one chat. No signup, no history, no identity.
            Just an alias and a conversation.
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
      <section className="max-w-4xl mx-auto w-full px-6 pb-20">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {[
            {
              icon: EyeOff,
              title: "Fully Anonymous",
              desc: "No name, no email, no profile. Just a random alias.",
            },
            {
              icon: Zap,
              title: "Instant Matching",
              desc: "Get paired with a random stranger in seconds.",
            },
            {
              icon: Shield,
              title: "Block & Report",
              desc: "Stay safe. Block anyone instantly.",
            },
            {
              icon: RefreshCw,
              title: "No History",
              desc: "Chats vanish when they end. Nothing stored for you.",
            },
          ].map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="p-5 rounded-2xl bg-surface-1 border border-border flex flex-col gap-3"
            >
              <div className="w-9 h-9 rounded-xl bg-accent/10 flex items-center justify-center">
                <Icon size={18} className="text-accent" />
              </div>
              <div>
                <p className="text-sm font-semibold text-text-primary">{title}</p>
                <p className="text-xs text-text-secondary mt-1 leading-relaxed">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-5 text-center">
        <p className="text-xs text-text-dim">
          By using AnonChat you agree to keep conversations respectful.
        </p>
      </footer>
    </main>
  );
}
