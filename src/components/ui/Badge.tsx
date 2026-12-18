import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Tone = "neutral" | "forest" | "champagne" | "gold" | "success" | "warning" | "error" | "overlay";

const tones: Record<Tone, string> = {
  neutral: "bg-ivory text-ink border-line",
  forest: "bg-forest text-white border-forest",
  champagne: "bg-champagne-light/60 text-forest-900 border-champagne-light",
  gold: "bg-champagne text-forest-900 border-champagne",
  success: "bg-success-soft text-success border-success/20",
  warning: "bg-warning-soft text-warning border-warning/20",
  error: "bg-error-soft text-error border-error/20",
  overlay: "bg-white/90 text-forest-900 border-transparent backdrop-blur-sm",
};

export function Badge({ tone = "neutral", className, children }: { tone?: Tone; className?: string; children: ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-xs border px-2 py-0.5 text-[11px] font-medium uppercase tracking-[0.12em]",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
