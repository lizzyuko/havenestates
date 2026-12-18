import { Clock, Mail, MapPin, Phone } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { ContactForm } from "@/components/forms/ContactForm";
import { Container, Notice, PropertyImage, SectionHeading } from "@/components/ui";
import { SITE_IMAGES } from "@/data/images";
import { SITE } from "@/data/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "Questions about a listing, an inspection or selling your property? Send Haven Estates a message.",
};

export default function ContactPage() {
  const { contact } = SITE;
  const details = [
    { icon: MapPin, label: "Lagos office", lines: contact.addressLines },
    { icon: MapPin, label: "Abuja office", lines: contact.abujaOffice },
    { icon: Phone, label: "Phone", lines: [contact.phone] },
    { icon: Mail, label: "Email", lines: [contact.email] },
    { icon: Clock, label: "Opening hours", lines: [contact.hours] },
  ];

  return (
    <>
      <section className="relative isolate overflow-hidden bg-forest-900 py-20 sm:py-28">
        <PropertyImage src={SITE_IMAGES.contact} alt="" fill priority sizes="100vw" className="-z-10 opacity-30" />
        <Container>
          <SectionHeading
            as="h1"
            tone="light"
            eyebrow="Contact"
            title="Speak with our team"
            description="Whether you have a question about a listing, want to arrange an inspection or are thinking of selling, we'd love to hear from you."
          />
        </Container>
      </section>

      <Container className="grid gap-14 py-16 sm:py-24 lg:grid-cols-[1fr_1.5fr] lg:gap-20">
        <aside>
          <h2 className="text-3xl">Get in touch</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Our advisers usually reply within one working day.
          </p>
          <ul className="mt-10 space-y-7">
            {details.map(({ icon: Icon, label, lines }) => (
              <li key={label} className="flex gap-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-line text-champagne-dark">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted">{label}</p>
                  {lines.map((line) => (
                    <p key={line} className="mt-1 text-[15px]">
                      {line}
                    </p>
                  ))}
                </div>
              </li>
            ))}
          </ul>
          <Notice className="mt-10" title="Demo contact details">
            Haven Estates is a fictional company. These addresses, numbers and emails are placeholders and do not
            reach a real person.
          </Notice>
        </aside>

        <div className="border border-line bg-white p-6 shadow-soft sm:p-10">
          <h2 className="mb-8 text-3xl">Send us a message</h2>
          <Suspense fallback={<p className="text-sm text-muted">Loading form…</p>}>
            <ContactForm />
          </Suspense>
        </div>
      </Container>
    </>
  );
}
