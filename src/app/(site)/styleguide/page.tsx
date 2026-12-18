import type { Metadata } from "next";
import { Badge, Button, ButtonLink, Container, Notice, SectionHeading } from "@/components/ui";
import { DataLayerDemo } from "./DataLayerDemo";
import { FormDemo } from "./FormDemo";

export const metadata: Metadata = {
  title: "Design system",
  robots: { index: false, follow: false },
};

const COLOURS = [
  { name: "Forest", token: "forest", hex: "#183D32", text: "text-white" },
  { name: "Ivory", token: "ivory", hex: "#F7F5F0", text: "text-ink" },
  { name: "White", token: "white", hex: "#FFFFFF", text: "text-ink" },
  { name: "Champagne", token: "champagne", hex: "#C4A46B", text: "text-forest-900" },
  { name: "Charcoal", token: "ink", hex: "#242824", text: "text-white" },
  { name: "Muted grey", token: "muted", hex: "#777B76", text: "text-white" },
  { name: "Border", token: "line", hex: "#E8E7E2", text: "text-ink" },
  { name: "Success", token: "success", hex: "#3F7D5A", text: "text-white" },
  { name: "Error", token: "error", hex: "#B0483F", text: "text-white" },
];

const SWATCH: Record<string, string> = {
  forest: "bg-forest",
  ivory: "bg-ivory",
  white: "bg-white",
  champagne: "bg-champagne",
  ink: "bg-ink",
  muted: "bg-muted",
  line: "bg-line",
  success: "bg-success",
  error: "bg-error",
};

export default function StyleguidePage() {
  return (
    <div className="bg-ivory/60">
      <Container className="space-y-20 py-16 sm:py-20">
        <SectionHeading
          as="h1"
          eyebrow="Phase 1 · Design system"
          title="Haven Estates foundations"
          description="Colours, type, controls and the local data layer that every page is built from. This page is for review and is hidden from search engines."
        />

        <Section title="Colour">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {COLOURS.map((c) => (
              <div key={c.token} className="overflow-hidden border border-line bg-white">
                <div className={`flex h-24 items-end p-3 text-xs ${SWATCH[c.token]} ${c.text}`}>{c.hex}</div>
                <div className="px-3 py-2.5">
                  <p className="text-sm font-medium">{c.name}</p>
                  <p className="text-xs text-muted">{c.token}</p>
                </div>
              </div>
            ))}
          </div>
        </Section>

        <Section title="Typography">
          <div className="space-y-6 border border-line bg-white p-6 sm:p-10">
            <p className="eyebrow">Eyebrow · DM Sans 11px, tracked</p>
            <p className="font-serif text-5xl leading-tight sm:text-6xl">Find a place that feels like home.</p>
            <h2 className="text-4xl">Section heading · DM Serif Display</h2>
            <h3 className="text-2xl">Card title · DM Serif Display</h3>
            <p className="max-w-2xl text-base leading-relaxed">
              Body copy is set in DM Sans for clarity in descriptions, navigation and forms. It pairs a modern,
              friendly sans-serif with an editorial serif for a calm, premium voice.
            </p>
            <p className="text-sm text-muted">Secondary text · muted grey for supporting detail.</p>
          </div>
        </Section>

        <Section title="Buttons">
          <div className="flex flex-wrap items-center gap-3 border border-line bg-white p-6">
            <Button>Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="danger">Delete</Button>
            <Button disabled>Disabled</Button>
            <ButtonLink href="/properties/" variant="link">
              Text link
            </ButtonLink>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3 bg-forest p-6">
            <Button variant="secondary" size="lg">
              On dark
            </Button>
            <Button variant="outline-light" size="lg">
              Outline light
            </Button>
          </div>
        </Section>

        <Section title="Badges and notices">
          <div className="flex flex-wrap gap-2">
            <Badge tone="forest">For Sale</Badge>
            <Badge tone="champagne">Featured</Badge>
            <Badge>Apartment</Badge>
            <Badge tone="success">Resolved</Badge>
            <Badge tone="warning">Pending</Badge>
            <Badge tone="error">Cancelled</Badge>
          </div>
          <div className="mt-6 grid gap-3 md:grid-cols-2">
            <Notice title="Demo submission">Forms save to this browser only. Nothing is sent anywhere.</Notice>
            <Notice tone="success" title="Request received">We&apos;ll be in touch to confirm your inspection.</Notice>
            <Notice tone="warning" title="Under offer">This listing has an accepted offer.</Notice>
            <Notice tone="error" title="Please check the form">Two fields need your attention.</Notice>
          </div>
        </Section>

        <Section title="Form controls">
          <FormDemo />
        </Section>

        <Section title="Local data layer">
          <DataLayerDemo />
        </Section>
      </Container>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-6 border-b border-line pb-3 text-2xl">{title}</h2>
      {children}
    </section>
  );
}
