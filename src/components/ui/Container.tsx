import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/** Centred page column with responsive side padding. */
export function Container({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-10", className)} {...props} />;
}
