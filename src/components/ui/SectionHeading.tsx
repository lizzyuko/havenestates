import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface Props {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  align?: "left" | "center";
  as?: "h1" | "h2";
  tone?: "dark" | "light";
  className?: string;
}

/** Eyebrow + serif heading + supporting copy, used to open every section. */
export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  as: Heading = "h2",
  tone = "dark",
  className,
}: Props) {
  return (
    <div className={cn("max-w-2xl", align === "center" && "mx-auto text-center", className)}>
      {eyebrow && <p className={cn("eyebrow mb-4", tone === "light" && "text-champagne-light")}>{eyebrow}</p>}
      <Heading
        className={cn(
          "text-[2rem] leading-[1.1] sm:text-[2.6rem]",
          Heading === "h1" && "text-[2.5rem] sm:text-[3.4rem]",
          tone === "light" && "text-white",
        )}
      >
        {title}
      </Heading>
      {description && (
        <p
          className={cn(
            "mt-5 text-[15px] leading-relaxed sm:text-base",
            tone === "light" ? "text-white/75" : "text-muted",
          )}
        >
          {description}
        </p>
      )}
    </div>
  );
}
