"use client";

import { Eye, EyeOff, Loader2, LogIn } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button, Field, Input, Logo, Notice } from "@/components/ui";
import { DEMO_ADMIN } from "@/data/site";
import { signIn } from "@/lib/auth";
import { fakeLatency } from "@/lib/validation";

export function LoginScreen() {
  const [emailValue, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailValue.trim() || !password) {
      setError("Enter both the email and the password.");
      return;
    }
    setLoading(true);
    await fakeLatency(500);
    if (!signIn(emailValue, password)) {
      setLoading(false);
      setError("Those details don't match the demo account. Use the credentials shown below.");
    }
  };

  const fillDemo = () => {
    setEmail(DEMO_ADMIN.email);
    setPassword(DEMO_ADMIN.password);
    setError("");
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden flex-col justify-between bg-forest p-12 text-white lg:flex">
        <Logo tone="light" />
        <div>
          <p className="eyebrow text-champagne-light">Admin dashboard</p>
          <p className="mt-4 max-w-md font-serif text-4xl leading-tight">
            Manage listings, enquiries and inspection requests in one place.
          </p>
        </div>
        <p className="text-xs text-white/50">Portfolio demonstration. Data is stored in this browser only.</p>
      </div>

      <div className="flex items-center justify-center px-5 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-10 lg:hidden">
            <Logo />
          </div>
          <h1 className="text-4xl">Sign in</h1>
          <p className="mt-2 text-sm text-muted">Use the demo administrator account to continue.</p>

          <form noValidate onSubmit={onSubmit} className="mt-8 space-y-5">
            <Field label="Email">
              {({ id }) => (
                <Input id={id} type="email" autoComplete="username" value={emailValue} onChange={(e) => setEmail(e.target.value)} invalid={Boolean(error)} />
              )}
            </Field>
            <Field label="Password">
              {({ id }) => (
                <div className="relative">
                  <Input
                    id={id}
                    type={show ? "text" : "password"}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    invalid={Boolean(error)}
                    className="pr-12"
                  />
                  <button
                    type="button"
                    onClick={() => setShow((s) => !s)}
                    className="absolute right-1 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center text-muted hover:text-ink"
                    aria-label={show ? "Hide password" : "Show password"}
                  >
                    {show ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
                  </button>
                </div>
              )}
            </Field>
            {error && <Notice tone="error">{error}</Notice>}
            <Button type="submit" size="lg" className="w-full" disabled={loading}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <LogIn className="h-4 w-4" aria-hidden="true" />}
              {loading ? "Signing in…" : "Sign in"}
            </Button>
          </form>

          <div className="mt-8 border border-dashed border-champagne/60 bg-ivory p-5 text-sm">
            <p className="font-medium">Demo credentials</p>
            <dl className="mt-3 space-y-1 text-[13px]">
              <div className="flex gap-2">
                <dt className="w-20 text-muted">Email</dt>
                <dd className="font-mono">{DEMO_ADMIN.email}</dd>
              </div>
              <div className="flex gap-2">
                <dt className="w-20 text-muted">Password</dt>
                <dd className="font-mono">{DEMO_ADMIN.password}</dd>
              </div>
            </dl>
            <button type="button" onClick={fillDemo} className="mt-4 text-[13px] font-medium text-forest underline-offset-4 hover:underline">
              Fill in demo credentials
            </button>
            <p className="mt-3 text-xs leading-relaxed text-muted">
              This is a simulated, browser-only login for demonstration. It is not secure authentication.
            </p>
          </div>

          <Link href="/" className="mt-8 inline-block text-sm text-muted hover:text-forest">
            ← Back to the website
          </Link>
        </div>
      </div>
    </div>
  );
}
