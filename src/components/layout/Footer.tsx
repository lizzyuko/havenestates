import { Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { Container, Logo } from "@/components/ui";
import { CATEGORIES, NAV_LINKS, SITE } from "@/data/site";

export function Footer() {
  const year = 2026;
  return (
    <footer className="bg-forest-900 text-white/70">
      <Container className="grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-12 lg:gap-10 lg:py-20">
        <div className="lg:col-span-4">
          <Logo tone="light" />
          <p className="mt-6 max-w-xs text-sm leading-relaxed">
            Thoughtfully selected homes, apartments and land across Lagos and Abuja, presented with clear,
            honest information.
          </p>
          <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-[13px]">
            {SITE.social.map((s) => (
              <li key={s.label}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white/80 underline-offset-4 transition-colors hover:text-champagne hover:underline"
                >
                  {s.label}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        <FooterColumn title="Quick links" className="lg:col-span-2">
          {NAV_LINKS.map((l) => (
            <FooterLink key={l.href} href={l.href}>
              {l.label}
            </FooterLink>
          ))}
          <FooterLink href="/saved/">Saved Properties</FooterLink>
        </FooterColumn>

        <FooterColumn title="Property types" className="lg:col-span-3">
          {CATEGORIES.map((c) => (
            <FooterLink key={c.href} href={c.href}>
              {c.label}
            </FooterLink>
          ))}
        </FooterColumn>

        <FooterColumn title="Contact (demo)" className="lg:col-span-3">
          <li className="flex gap-3">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-champagne" aria-hidden="true" />
            <span>
              {SITE.contact.addressLines.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </span>
          </li>
          <li className="flex gap-3">
            <Phone className="mt-0.5 h-4 w-4 shrink-0 text-champagne" aria-hidden="true" />
            <span>{SITE.contact.phone}</span>
          </li>
          <li className="flex gap-3">
            <Mail className="mt-0.5 h-4 w-4 shrink-0 text-champagne" aria-hidden="true" />
            <span>{SITE.contact.email}</span>
          </li>
        </FooterColumn>
      </Container>

      <div className="border-t border-white/10">
        <Container className="flex flex-col gap-3 py-6 text-xs text-white/50 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {SITE.name}. A portfolio demonstration with fictional listings and contact details.
          </p>
          <Link href="/admin/" className="transition-colors hover:text-champagne">
            Admin demo
          </Link>
        </Container>
      </div>
    </footer>
  );
}

function FooterColumn({ title, className, children }: { title: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={className}>
      <h2 className="mb-5 font-sans text-[11px] font-medium uppercase tracking-[0.22em] text-champagne">{title}</h2>
      <ul className="space-y-3 text-sm">{children}</ul>
    </div>
  );
}

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <li>
      <Link href={href} className="transition-colors hover:text-white">
        {children}
      </Link>
    </li>
  );
}
