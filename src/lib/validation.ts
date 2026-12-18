/**
 * Small, dependency-free form validation helpers. Each validator returns an
 * error message, or undefined when the value is fine.
 */

export type Errors<T> = Partial<Record<keyof T, string>>;

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function required(value: string, label: string): string | undefined {
  return value.trim() ? undefined : `Please enter your ${label.toLowerCase()}.`;
}

export function email(value: string): string | undefined {
  if (!value.trim()) return "Please enter your email address.";
  return EMAIL_PATTERN.test(value.trim()) ? undefined : "Enter a valid email address, like name@example.com.";
}

/** Accepts local (0803...) and international (+234...) formats, 10 to 15 digits. */
export function phone(value: string): string | undefined {
  if (!value.trim()) return "Please enter your phone number.";
  const digits = value.replace(/[\s()-]/g, "");
  return /^\+?\d{10,15}$/.test(digits) ? undefined : "Enter a valid phone number, like 0803 123 4567.";
}

export function minLength(value: string, min: number, label: string): string | undefined {
  if (!value.trim()) return `Please enter a ${label.toLowerCase()}.`;
  return value.trim().length >= min ? undefined : `${label} should be at least ${min} characters.`;
}

/** yyyy-mm-dd for today in the visitor's time zone. */
export function todayISO(): string {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60_000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 10);
}

export function futureDate(value: string): string | undefined {
  if (!value) return "Please choose a preferred date.";
  return value >= todayISO() ? undefined : "Please choose today or a later date.";
}

export function hasErrors<T>(errors: Errors<T>): boolean {
  return Object.values(errors).some(Boolean);
}

/** Simulated network delay so submit buttons show a realistic loading state. */
export function fakeLatency(ms = 700): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
