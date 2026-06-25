import { cn } from "@/lib/utils";

export function Spinner({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "inline-block w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin",
        className
      )}
      aria-label="Loading"
    />
  );
}

export function PulsingDots({ className }: { className?: string }) {
  return (
    <div className={cn("flex gap-1.5 items-center", className)}>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="w-2 h-2 rounded-full bg-accent"
          style={{
            animation: `dots 1.4s infinite ease-in-out ${i * 0.16}s`,
          }}
        />
      ))}
    </div>
  );
}

export function FullPageLoader({ message }: { message?: string }) {
  return (
    <div className="min-h-screen bg-surface-0 flex flex-col items-center justify-center gap-4">
      <Spinner className="text-accent w-8 h-8" />
      {message && <p className="text-text-secondary text-sm">{message}</p>}
    </div>
  );
}
