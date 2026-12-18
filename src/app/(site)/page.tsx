import { ButtonLink, Container } from "@/components/ui";
import { PropertyImage } from "@/components/ui";
import { SITE_IMAGES } from "@/data/images";

/**
 * Phase 1 homepage: the hero and brand foundations only.
 * The full homepage (search, featured listings, categories, testimonials)
 * is built in Phase 2.
 */
export default function HomePage() {
  return (
    <section className="relative isolate flex min-h-[calc(100svh-4.5rem)] items-end overflow-hidden bg-forest-900 lg:min-h-[calc(100svh-5rem)]">
      <PropertyImage
        src={SITE_IMAGES.hero}
        alt="A contemporary home with a pool at dusk"
        fill
        priority
        sizes="100vw"
        className="-z-10"
      />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-forest-900/90 via-forest-900/45 to-forest-900/20" />
      <Container className="pb-16 pt-32 sm:pb-24">
        <div className="max-w-2xl animate-fade-up">
          <p className="eyebrow mb-5 text-champagne-light">Lagos · Abuja</p>
          <h1 className="text-[2.75rem] leading-[1.04] text-white sm:text-6xl lg:text-7xl">
            Find a place that feels like home.
          </h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg">
            Discover thoughtfully selected properties across Nigeria. Whether you&apos;re searching for your next
            home or your next investment, your journey starts here.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/properties/" size="lg" variant="secondary">
              Explore Properties
            </ButtonLink>
            <ButtonLink href="/contact/?subject=list-property" size="lg" variant="outline-light">
              List a Property
            </ButtonLink>
          </div>
        </div>
      </Container>
    </section>
  );
}
