/**
 * DEMO-ONLY admin sign-in.
 *
 * This is not real authentication. The credentials are public (they are in
 * the README), the check runs in the browser, and the "session" is a flag
 * in sessionStorage. It exists to demonstrate the admin experience on a
 * static site. A production build would use a real identity provider and
 * server-side authorisation.
 */
import { DEMO_ADMIN } from "@/data/site";
import { adminSessionStore } from "./db";

export function signIn(email: string, password: string): boolean {
  const ok = email.trim().toLowerCase() === DEMO_ADMIN.email && password === DEMO_ADMIN.password;
  if (ok) {
    adminSessionStore.set({
      email: DEMO_ADMIN.email,
      name: DEMO_ADMIN.name,
      signedInAt: new Date().toISOString(),
    });
  }
  return ok;
}

export function signOut(): void {
  adminSessionStore.set(null);
}
