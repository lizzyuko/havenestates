import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "outline" | "outline-light" | "ghost" | "link" | "danger";
type Size = "sm" | "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium tracking-wide transition-colors duration-200 disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne";

const variants: Record<Variant, string> = {
  primary: "bg-forest text-white hover:bg-forest-900",
  secondary: "bg-champagne text-forest-900 hover:bg-champagne-dark hover:text-white",
  outline: "border border-forest/25 text-forest hover:border-forest hover:bg-forest hover:text-white",
  "outline-light": "border border-white/50 text-white hover:bg-white hover:text-forest",
  ghost: "text-ink hover:bg-ivory",
  link: "text-forest underline-offset-4 hover:underline px-0! h-auto!",
  danger: "bg-error text-white hover:bg-error/90",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-4 text-[13px] rounded-xs",
  md: "h-11 px-6 text-sm rounded-xs",
  lg: "h-13 px-8 text-[15px] rounded-xs",
};

interface CommonProps {
  variant?: Variant;
  size?: Size;
  className?: string;
  children: ReactNode;
}

type ButtonProps = CommonProps & Omit<ComponentProps<"button">, "className" | "children">;
type LinkProps = CommonProps & Omit<ComponentProps<typeof Link>, "className" | "children">;

export function buttonClasses(variant: Variant = "primary", size: Size = "md", className?: string) {
  return cn(base, variants[variant], sizes[size], className);
}

/** Button element. Defaults to type="button" so it never submits forms by accident. */
export function Button({ variant, size, className, type = "button", ...props }: ButtonProps) {
  return <button type={type} className={buttonClasses(variant, size, className)} {...props} />;
}

/** A link styled as a button, for navigation actions. */
export function ButtonLink({ variant, size, className, ...props }: LinkProps) {
  return <Link className={buttonClasses(variant, size, className)} {...props} />;
}
