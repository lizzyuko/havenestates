import { Compass, Eye, HeartHandshake, Scale, ShieldCheck, Sparkles } from "lucide-react";
import type { Metadata } from "next";
import { ButtonLink, Container, PropertyImage, SectionHeading } from "@/components/ui";
import { SITE_IMAGES } from "@/data/images";

export const metadata: Metadata = {
  title: "About Us",
  description: "Who Haven Estates is, what it believes in and how it helps you find the right address in Lagos and Abuja.",
};

const VALUES = [
  { icon: Scale, title: "Honesty", text: "Accurate prices, real photographs and plain descriptions. No surprises at the viewing." },
  { icon: HeartHandshake, title: "Care", text: "We treat every search as personal, because a home is never just a transaction." },
  { icon: ShieldCheck, title: "Diligence", text: "We ask the hard questions about title, access and condition before you have to." },
  { icon: Sparkles, title: "Craft", text: "From photography to paperwork, we take pride in doing the details well." },
];

const PROMISES = [
  "A short, relevant shortlist instead of endless listings",
  "Complete specifications and pricing up front",
  "Inspections booked around your schedule",
  "One adviser from first enquiry to handover",
];

export default function AboutPage() {
  return (
    <>
      {/* Intro */}
      <section className="bg-ivory">
        <Container className="grid items-center gap-12 py-16 sm:py-24 lg:grid-cols-[1.05fr_1fr] lg:gap-20">
          <div>
            <SectionHeading
              as="h1"
              eyebrow="About Haven Estates"
              title="We help people find homes that feel right, not just homes that are available."
              description="Haven Estates is a property agency focused on Lagos and Abuja. We present a carefully chosen selection of homes, apartments and land, describe them honestly and guide each client personally from the first conversation to the day they get their keys."
            />
            <p className="mt-6 text-xs text-muted">
              Haven Estates is a fictional brand created for a web development portfolio.
            </p>
          </div>
          <div className="relative aspect-[5/4] overflow-hidden">
            <PropertyImage
              src={SITE_IMAGES.about}
              alt="A warm, light-filled living room"
              fill
              priority
              sizes="(min-width: 1024px) 50vw, 100vw"
            />
          </div>
        </Container>
      </section>

      {/* Mission and vision */}
      <section className="py-20 sm:py-28">
        <Container className="grid gap-6 md:grid-cols-2">
          {[
            {
              icon: Compass,
              label: "Our mission",
              text: "To make finding a home in Nigeria clear, calm and trustworthy, by pairing a carefully chosen selection of properties with honest information and personal guidance.",
            },
            {
              icon: Eye,
              label: "Our vision",
              text: "A property market where every buyer and tenant can decide with confidence, because the information they rely on is complete and true.",
            },
          ].map(({ icon: Icon, label, text }) => (
            <article key={label} className="border border-line p-8 sm:p-12">
              <Icon className="h-7 w-7 text-champagne-dark" strokeWidth={1.4} aria-hidden="true" />
              <h2 className="mt-6 text-3xl">{label}</h2>
              <p className="mt-4 font-serif text-xl leading-relaxed text-ink/80">{text}</p>
            </article>
          ))}
        </Container>
      </section>

      {/* Values */}
      <section className="bg-forest py-20 text-white sm:py-28">
        <Container>
          <SectionHeading
            tone="light"
            eyebrow="Core values"
            title="What guides every recommendation we make"
            className="mb-14"
          />
          <ul className="grid gap-px bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map(({ icon: Icon, title, text }) => (
              <li key={title} className="bg-forest p-8">
                <Icon className="h-6 w-6 text-champagne" strokeWidth={1.5} aria-hidden="true" />
                <h3 className="mt-6 text-2xl text-white">{title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-white/70">{text}</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* Why choose us */}
      <section className="py-20 sm:py-28">
        <Container className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <div className="relative order-2 aspect-[4/3] overflow-hidden lg:order-1">
            <PropertyImage
              src={SITE_IMAGES.aboutSecondary}
              alt="A modern home exterior with landscaped garden"
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
            />
          </div>
          <div className="order-1 lg:order-2">
            <SectionHeading
              eyebrow="Why choose us"
              title="Fewer listings. Better information. Real guidance."
              description="We would rather show you five homes that fit than fifty that don't. Here is what you can expect when you work with Haven Estates."
            />
            <ul className="mt-10 divide-y divide-line border-y border-line">
              {PROMISES.map((promise, i) => (
                <li key={promise} className="flex items-baseline gap-5 py-4">
                  <span className="font-serif text-lg text-champagne-dark">0{i + 1}</span>
                  <span className="text-[15px]">{promise}</span>
                </li>
              ))}
            </ul>
            <ButtonLink href="/properties/" size="lg" className="mt-10">
              Browse properties
            </ButtonLink>
          </div>
        </Container>
      </section>
    </>
  );
}
