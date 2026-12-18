import Link from "next/link";
import { cn } from "@/lib/utils";

/** Haven Estates wordmark with a simple roofline mark. Always links home. */
export function Logo({ tone = "dark", className }: { tone?: "dark" | "light"; className?: string }) {
  const light = tone === "light";
  return (
    <Link href="/" aria-label="Haven Estates home" className={cn("group inline-flex items-center gap-2.5", className)}>
      <svg viewBox="0 0 32 32" aria-hidden="true" className="h-8 w-8 shrink-0">
        <rect width="32" height="32" rx="2" className={light ? "fill-white" : "fill-forest"} />
        <path
          d="M8 15.5 16 9l8 6.5M10.5 13.6V23h11v-9.4M14.3 23v-4.6h3.4V23"
          fill="none"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="stroke-champagne"
        />
      </svg>
      <span className="leading-none">
        <span className={cn("block font-serif text-[1.35rem] tracking-[0.02em]", light ? "text-white" : "text-forest")}>
          Haven
        </span>
        <span
          className={cn(
            "mt-0.5 block text-[9px] font-medium uppercase tracking-[0.42em]",
            light ? "text-champagne-light" : "text-champagne-dark",
          )}
        >
          Estates
        </span>
      </span>
    </Link>
  );
}
