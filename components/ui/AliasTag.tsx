import { cn } from "@/lib/utils";

interface AliasTagProps {
  alias: string;
  className?: string;
  size?: "sm" | "md" | "lg";
  label?: string;
}

export function AliasTag({ alias, className, size = "md", label }: AliasTagProps) {
  const sizes = {
    sm: "text-xs px-2 py-0.5",
    md: "text-sm px-3 py-1",
    lg: "text-base px-4 py-1.5",
  };

  return (
    <div className={cn("inline-flex flex-col items-center gap-0.5", className)}>
      {label && (
        <span className="text-xs text-text-dim uppercase tracking-widest font-mono">
          {label}
        </span>
      )}
      <span
        className={cn(
          "font-mono font-semibold rounded-lg bg-accent/10 text-accent border border-accent/20",
          sizes[size]
        )}
      >
        {alias}
      </span>
    </div>
  );
}
