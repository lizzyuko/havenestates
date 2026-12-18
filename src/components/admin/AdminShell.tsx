"use client";

import {
  CalendarCheck,
  ExternalLink,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  PlusCircle,
  Settings,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "@/components/ui";
import { useAdminSession, useEnquiries, useInspections } from "@/hooks/useData";
import { signOut } from "@/lib/auth";
import { cn } from "@/lib/utils";
import { LoginScreen } from "./LoginScreen";
import { ToastProvider } from "./Toast";

const NAV = [
  { href: "/admin/", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/properties/", label: "Properties", icon: Home, exact: true },
  { href: "/admin/properties/new/", label: "Add Property", icon: PlusCircle, exact: true },
  { href: "/admin/enquiries/", label: "Enquiries", icon: MessageSquare, badge: "enquiries" as const },
  { href: "/admin/inspections/", label: "Inspection Requests", icon: CalendarCheck, badge: "inspections" as const },
  { href: "/admin/settings/", label: "Settings", icon: Settings },
];

/**
 * Admin chrome and client-side route guard. Without a demo session the
 * login screen is shown in place of every admin page.
 */
export function AdminShell({ children }: { children: React.ReactNode }) {
  const { value: session, ready } = useAdminSession();
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const { value: enquiries } = useEnquiries();
  const { value: inspections } = useInspections();

  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setMenuOpen(false);
  }

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  if (!ready) {
    return <div className="min-h-screen bg-ivory" aria-busy="true" />;
  }

  if (!session) return <LoginScreen />;

  const badges = {
    enquiries: enquiries.filter((e) => e.status === "new").length,
    inspections: inspections.filter((i) => i.status === "pending").length,
  };

  const isActive = (href: string, exact?: boolean) => {
    const path = pathname.endsWith("/") ? pathname : `${pathname}/`;
    if (exact) return path === href;
    return path.startsWith(href);
  };

  const logout = () => {
    signOut();
    router.push("/admin/");
  };

  const nav = (
    <nav aria-label="Admin" className="flex flex-1 flex-col">
      <ul className="space-y-1">
        {NAV.map(({ href, label, icon: Icon, exact, badge }) => {
          const active = isActive(href, exact) || (href === "/admin/properties/" && pathname.startsWith("/admin/properties/edit"));
          const count = badge ? badges[badge] : 0;
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-xs px-3 py-2.5 text-sm transition-colors",
                  active ? "bg-white/10 text-white" : "text-white/65 hover:bg-white/5 hover:text-white",
                )}
              >
                <Icon className={cn("h-[18px] w-[18px]", active && "text-champagne")} strokeWidth={1.6} aria-hidden="true" />
                <span className="flex-1">{label}</span>
                {count > 0 && (
                  <span className="rounded-full bg-champagne px-2 py-0.5 text-[11px] font-semibold text-forest-900">
                    {count}
                    <span className="sr-only"> new</span>
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="mt-auto space-y-1 border-t border-white/10 pt-4">
        <Link href="/" className="flex items-center gap-3 rounded-xs px-3 py-2.5 text-sm text-white/65 hover:bg-white/5 hover:text-white">
          <ExternalLink className="h-[18px] w-[18px]" strokeWidth={1.6} aria-hidden="true" /> View website
        </Link>
        <button
          type="button"
          onClick={logout}
          className="flex w-full items-center gap-3 rounded-xs px-3 py-2.5 text-sm text-white/65 hover:bg-white/5 hover:text-white"
        >
          <LogOut className="h-[18px] w-[18px]" strokeWidth={1.6} aria-hidden="true" /> Logout
        </button>
      </div>
    </nav>
  );

  return (
    <ToastProvider>
      <div className="min-h-screen bg-ivory lg:grid lg:grid-cols-[256px_1fr]">
        {/* Desktop sidebar */}
        <aside className="sticky top-0 hidden h-screen flex-col bg-forest-900 px-4 py-6 lg:flex">
          <div className="mb-8 px-2">
            <Logo tone="light" />
            <p className="mt-3 text-[11px] uppercase tracking-[0.2em] text-white/40">Admin · Demo</p>
          </div>
          {nav}
        </aside>

        {/* Mobile top bar */}
        <div className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-white/10 bg-forest-900 px-4 lg:hidden">
          <Logo tone="light" />
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            className="flex h-11 w-11 items-center justify-center rounded-full text-white hover:bg-white/10"
            aria-label="Open admin menu"
            aria-expanded={menuOpen}
            aria-controls="admin-mobile-nav"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        {menuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Admin menu">
            <button type="button" className="absolute inset-0 bg-black/40" aria-label="Close admin menu" onClick={() => setMenuOpen(false)} />
            <div id="admin-mobile-nav" className="absolute inset-y-0 left-0 flex w-72 animate-fade-in flex-col bg-forest-900 px-4 py-5">
              <div className="mb-6 flex items-center justify-between px-2">
                <Logo tone="light" />
                <button
                  type="button"
                  autoFocus
                  onClick={() => setMenuOpen(false)}
                  className="flex h-10 w-10 items-center justify-center rounded-full text-white hover:bg-white/10"
                  aria-label="Close admin menu"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
              {nav}
            </div>
          </div>
        )}

        <main id="main" className="min-w-0 px-4 py-8 sm:px-8 lg:px-10 lg:py-10">
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>
      </div>
    </ToastProvider>
  );
}

/** Page title row used at the top of each admin page. */
export function AdminHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-3xl sm:text-4xl">{title}</h1>
        {description && <p className="mt-2 text-sm text-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
    </div>
  );
}
