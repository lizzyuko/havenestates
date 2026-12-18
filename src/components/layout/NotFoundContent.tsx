"use client";

import { MapPinOff } from "lucide-react";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { PropertyDetails } from "@/components/property/PropertyDetails";
import { ButtonLink, Container, EmptyState } from "@/components/ui";
import { findPropertyBySlug } from "@/lib/db";

const subscribeNoop = () => () => {};

/**
 * Static hosts serve 404.html for any page that was not generated at build
 * time. Listings created in the admin dashboard live only in this browser,
 * so when the address is /properties/<slug>/ and that slug exists locally,
 * we render the listing here instead of a "not found" message.
 */
export function NotFoundContent() {
  const pathname = usePathname();
  const hydrated = useSyncExternalStore(subscribeNoop, () => true, () => false);
  const match = /^\/properties\/([^/]+)\/?$/.exec(pathname ?? "");
  const slug = match ? decodeURIComponent(match[1]) : null;

  // The prerendered 404 page doesn't know the real address, so decide only
  // after hydration (both renders match, avoiding a hydration error).
  if (!hydrated) return <Container className="min-h-[60vh] py-20" aria-busy="true" />;
  if (slug && findPropertyBySlug(slug)) return <PropertyDetails slug={slug} />;

  return (
    <Container className="py-20">
      <EmptyState
        icon={MapPinOff}
        title="We couldn't find that address"
        description="The page may have moved, or the listing is no longer available."
        action={<ButtonLink href="/properties/">Browse properties</ButtonLink>}
      />
    </Container>
  );
}
