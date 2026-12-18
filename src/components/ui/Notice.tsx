import { CheckCircle2, Info, TriangleAlert, XCircle } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Tone = "info" | "success" | "warning" | "error";

const styles: Record<Tone, { box: string; Icon: typeof Info }> = {
  info: { box: "border-forest/15 bg-forest-50 text-forest-900", Icon: Info },
  success: { box: "border-success/20 bg-success-soft text-success", Icon: CheckCircle2 },
  warning: { box: "border-warning/20 bg-warning-soft text-warning", Icon: TriangleAlert },
  error: { box: "border-error/20 bg-error-soft text-error", Icon: XCircle },
};

/** Inline message for form results, demo notes and errors. */
export function Notice({
  tone = "info",
  title,
  children,
  className,
}: {
  tone?: Tone;
  title?: string;
  children?: ReactNode;
  className?: string;
}) {
  const { box, Icon } = styles[tone];
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn("flex gap-3 rounded-xs border px-4 py-3 text-sm", box, className)}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <div className="space-y-0.5">
        {title && <p className="font-medium">{title}</p>}
        {children && <div className="leading-relaxed text-ink/80">{children}</div>}
      </div>
    </div>
  );
}
