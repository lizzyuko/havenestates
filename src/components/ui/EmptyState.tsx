import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Calm, centred message for empty lists and no-result searches. */
export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: {
  icon: LucideIcon;
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center border border-dashed border-line-strong bg-ivory/50 px-6 py-16 text-center", className)}>
      <span className="mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-white text-champagne-dark shadow-soft">
        <Icon className="h-6 w-6" strokeWidth={1.5} aria-hidden="true" />
      </span>
      <h3 className="text-2xl">{title}</h3>
      {description && <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">{description}</p>}
      {action && <div className="mt-7">{action}</div>}
    </div>
  );
}
