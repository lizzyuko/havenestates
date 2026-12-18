import { ArrowRight, CalendarCheck, FileText, Gem, Handshake, Quote } from "lucide-react";
import Link from "next/link";
import { FeaturedProperties } from "@/components/home/FeaturedProperties";
import { HeroSearch } from "@/components/home/HeroSearch";
import { ButtonLink, Container, PropertyImage, SectionHeading } from "@/components/ui";
import { SITE_IMAGES } from "@/data/images";
import { CATEGORIES } from "@/data/site";

const REASONS = [
  {
    icon: Gem,
    title: "Carefully selected properties",
    text: "Every home we present is reviewed for location, build quality and value before it reaches you.",
  },
  {
    icon: FileText,
    title: "Transparent property information",
    text: "Clear prices, honest descriptions and full specifications, so you can compare with confidence.",
  },
  {
    icon: Handshake,
    title: "Personalised property assistance",
    text: "A dedicated adviser who listens first and shortlists homes that genuinely fit your life.",
  },
  {
    icon: CalendarCheck,
    title: "Convenient inspection requests",
    text: "Pick a date and time that suits you online. We confirm the visit and meet you there.",
  },
];

const TESTIMONIALS = [
  {
    quote:
      "The shortlist we received matched exactly what we described. We viewed three homes in one morning and knew which one was ours.",
    name: "Adaeze O.",
    role: "Bought a home in Lekki",
  },
  {
    quote:
      "Moving to Abuja for work felt daunting. Booking inspections online made it simple, and every detail in the listing was accurate.",
    name: "Tunde B.",
    role: "Renting in Maitama",
  },
  {
    quote:
      "Straightforward from start to finish. Clear pricing, quick replies and no pressure while we made our decision.",
    name: "Chiamaka & Femi",
    role: "Bought land in Asokoro",
  },
];

export default function HomePage() {
  return (
    <>
      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-forest-900">
        <PropertyImage
          src={SITE_IMAGES.hero}
          alt="A contemporary home with a pool"
          fill
          priority
          sizes="100vw"
          className="-z-10"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-forest-900/85 via-forest-900/55 to-forest-900/10" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-forest-900/70 via-transparent to-transparent" />
        <Container className="flex min-h-[640px] flex-col justify-end pb-10 pt-28 sm:pb-14 lg:min-h-[calc(100svh-5rem)] lg:max-h-[880px]">
          <div className="max-w-2xl animate-fade-up">
            <p className="eyebrow mb-5 text-champagne-light">Homes &amp; land across Lagos and Abuja</p>
            <h1 className="text-[2.75rem] leading-[1.04] text-white sm:text-6xl lg:text-[4.5rem]">
              Find a place that feels like home.
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg">
              Discover thoughtfully selected properties across Nigeria. Whether you&apos;re searching for your next
              home or your next investment, your journey starts here.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/properties/" size="lg" variant="secondary">
                Explore Properties
              </ButtonLink>
              <ButtonLink href="/contact/?subject=list-property" size="lg" variant="outline-light">
                List a Property
              </ButtonLink>
            </div>
          </div>
          <HeroSearch className="mt-12 animate-fade-up [animation-delay:150ms]" />
        </Container>
      </section>

      {/* Featured */}
      <section className="py-20 sm:py-28" aria-labelledby="featured-heading">
        <Container>
          <div className="mb-12 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeading
              eyebrow="Featured listings"
              title={<span id="featured-heading">Homes worth a closer look</span>}
              description="A selection of standout properties for sale and rent, chosen by our advisers this month."
            />
            <ButtonLink href="/properties/" variant="outline" className="self-start sm:self-auto">
              View all properties <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </ButtonLink>
          </div>
          <FeaturedProperties />
        </Container>
      </section>

      {/* Why choose */}
      <section className="bg-ivory py-20 sm:py-28" aria-labelledby="why-heading">
        <Container className="grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
          <div className="relative">
            <div className="relative aspect-[4/5] overflow-hidden">
              <PropertyImage
                src={SITE_IMAGES.about}
                alt="A bright, open-plan living room"
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
              />
            </div>
            <div className="absolute -bottom-6 right-6 max-w-[15rem] bg-forest p-6 text-white shadow-lift sm:-right-6">
              <p className="font-serif text-3xl text-champagne-light">Lagos &amp; Abuja</p>
              <p className="mt-2 text-sm leading-relaxed text-white/75">
                Homes, apartments and land in eight of the most sought-after districts.
              </p>
            </div>
          </div>
          <div>
            <SectionHeading
              eyebrow="Why Haven Estates"
              title={<span id="why-heading">A calmer, clearer way to find your next address</span>}
              description="Buying or renting a home is a big decision. We make it feel considered, not rushed."
            />
            <ul className="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2">
              {REASONS.map(({ icon: Icon, title, text }) => (
                <li key={title}>
                  <span className="flex h-11 w-11 items-center justify-center border border-champagne/50 text-champagne-dark">
                    <Icon className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
                  </span>
                  <h3 className="mt-5 text-xl">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{text}</p>
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      {/* Categories */}
      <section className="py-20 sm:py-28" aria-labelledby="categories-heading">
        <Container>
          <SectionHeading
            eyebrow="Browse by type"
            title={<span id="categories-heading">Find the kind of home you have in mind</span>}
            className="mb-12"
          />
          <ul className="grid grid-cols-2 gap-4 md:grid-cols-6 lg:grid-cols-5">
            {CATEGORIES.map((category, i) => (
              <li
                key={category.type}
                className={i < 2 ? "col-span-2 md:col-span-3 lg:col-span-1" : "col-span-1 md:col-span-2 lg:col-span-1 last:col-span-2 md:last:col-span-2 lg:last:col-span-1"}
              >
                <Link
                  href={category.href}
                  className="group relative block aspect-[4/5] overflow-hidden bg-forest-900 max-lg:aspect-[16/11]"
                >
                  <PropertyImage
                    src={SITE_IMAGES.categories[category.type]}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 20vw, 50vw"
                    className="opacity-90 transition-transform duration-[1.2s] group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-forest-900/85 via-forest-900/20 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-5">
                    <span className="font-serif text-xl leading-tight text-white sm:text-2xl">{category.label}</span>
                    <ArrowRight
                      className="h-5 w-5 shrink-0 text-champagne transition-transform group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* Call to action */}
      <section className="relative isolate overflow-hidden bg-forest py-24 sm:py-32">
        <PropertyImage src={SITE_IMAGES.cta} alt="" fill sizes="100vw" className="-z-10 opacity-35" />
        <div className="absolute inset-0 -z-10 bg-forest/60" />
        <Container className="text-center">
          <p className="eyebrow mb-5 text-champagne-light">Start your search</p>
          <h2 className="mx-auto max-w-3xl text-4xl leading-tight text-white sm:text-5xl">
            Your next chapter starts with the right address.
          </h2>
          <ButtonLink href="/properties/" variant="secondary" size="lg" className="mt-10">
            Explore Available Properties
          </ButtonLink>
        </Container>
      </section>

      {/* Testimonials */}
      <section className="py-20 sm:py-28" aria-labelledby="testimonials-heading">
        <Container>
          <SectionHeading
            align="center"
            eyebrow="Client stories"
            title={<span id="testimonials-heading">What working with us feels like</span>}
            description="Illustrative testimonials written for this portfolio demonstration. They are not reviews from real customers."
            className="mb-14"
          />
          <ul className="grid gap-6 md:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <li key={t.name}>
                <figure className="flex h-full flex-col border border-line bg-ivory/50 p-8">
                  <Quote className="h-7 w-7 text-champagne" strokeWidth={1.4} aria-hidden="true" />
                  <blockquote className="mt-5 flex-1 font-serif text-xl leading-relaxed text-ink">
                    {t.quote}
                  </blockquote>
                  <figcaption className="mt-8 border-t border-line pt-5">
                    <p className="text-sm font-medium">{t.name}</p>
                    <p className="text-xs text-muted">{t.role} · Demo testimonial</p>
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </Container>
      </section>
    </>
  );
}
