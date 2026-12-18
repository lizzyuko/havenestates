"use client";

import { Heart, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ButtonLink, Container, Logo } from "@/components/ui";
import { NAV_LINKS } from "@/data/site";
import { useFavourites } from "@/hooks/useData";
import { cn } from "@/lib/utils";

/** Plain paths (no query) are compared to the current pathname. */
function isActive(href: string, pathname: string): boolean {
  if (href.includes("?")) return false;
  if (href === "/") return pathname === "/";
  return pathname.startsWith(href.replace(/\/$/, ""));
}

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { value: favourites, ready } = useFavourites();
  const savedCount = ready ? favourites.length : 0;
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  // Close the mobile menu whenever the route changes.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Lock page scroll and support Escape while the mobile menu is open.
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const savedLabel = savedCount ? `Saved properties (${savedCount})` : "Saved properties";

  return (
    <>
    <header
      className={cn(
        "sticky top-0 z-40 border-b bg-white/95 backdrop-blur-md transition-shadow duration-300",
        scrolled ? "border-line shadow-soft" : "border-transparent",
      )}
    >
      <Container className="flex h-18 items-center justify-between gap-6 lg:h-20">
        <Logo />

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-8">
            {NAV_LINKS.map((link) => {
              const active = isActive(link.href, pathname);
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "relative py-2 text-[13.5px] font-medium tracking-wide transition-colors hover:text-forest",
                      "after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:bg-champagne after:transition-transform after:duration-300",
                      active ? "text-forest after:scale-x-100" : "text-ink/75 after:scale-x-0 hover:after:scale-x-100",
                    )}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/saved/"
            aria-label={savedLabel}
            className="relative flex h-11 w-11 items-center justify-center rounded-full text-forest transition-colors hover:bg-ivory"
          >
            <Heart className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
            {savedCount > 0 && (
              <span className="absolute right-1 top-1 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-champagne px-1 text-[10px] font-semibold text-forest-900">
                {savedCount}
              </span>
            )}
          </Link>
          <div className="hidden sm:block">
            <ButtonLink href="/properties/" size="sm">
              Explore Properties
            </ButtonLink>
          </div>
          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className="flex h-11 w-11 items-center justify-center rounded-full text-forest hover:bg-ivory lg:hidden"
          >
            {open ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </Container>
    </header>

      {/* Mobile menu. Rendered outside <header>: the header's backdrop blur
          would otherwise become the containing block for this fixed panel. */}
      <div
        id="mobile-menu"
        hidden={!open}
        className="fixed inset-x-0 bottom-0 top-18 z-40 animate-fade-in overflow-y-auto bg-white lg:hidden"
      >
        <Container className="flex min-h-full flex-col py-8">
          <nav aria-label="Mobile">
            <ul className="divide-y divide-line border-y border-line">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={() => setOpen(false)}
                    aria-current={isActive(link.href, pathname) ? "page" : undefined}
                    className="flex items-center justify-between py-4 font-serif text-2xl text-ink transition-colors hover:text-forest aria-[current=page]:text-forest"
                  >
                    {link.label}
                    <span className="text-champagne" aria-hidden="true">
                      →
                    </span>
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/saved/"
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-between py-4 font-serif text-2xl text-ink hover:text-forest"
                >
                  Saved Properties
                  <span className="font-sans text-sm text-muted">{savedCount}</span>
                </Link>
              </li>
            </ul>
          </nav>
          <ButtonLink href="/properties/" size="lg" className="mt-8 w-full" onClick={() => setOpen(false)}>
            Explore Properties
          </ButtonLink>
          <p className="mt-auto pt-10 text-xs leading-relaxed text-muted">
            Haven Estates is a portfolio demonstration. All listings are fictional.
          </p>
        </Container>
      </div>
    </>
  );
}
