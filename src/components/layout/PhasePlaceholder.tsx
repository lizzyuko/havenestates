import { Hammer } from "lucide-react";
import { ButtonLink, Container, EmptyState, SectionHeading } from "@/components/ui";

/**
 * Temporary page body for routes that are built in later phases. Keeps
 * navigation working (no 404s) while the build progresses.
 */
export function PhasePlaceholder({
  eyebrow,
  title,
  description,
  phase,
}: {
  eyebrow: string;
  title: string;
  description: string;
  phase: number;
}) {
  return (
    <Container className="py-16 sm:py-24">
      <SectionHeading as="h1" eyebrow={eyebrow} title={title} description={description} />
      <EmptyState
        className="mt-12"
        icon={Hammer}
        title={`Arriving in Phase ${phase}`}
        description="The route, layout and data are wired up. This page's full interface is built in a later phase of the project."
        action={
          <ButtonLink href="/styleguide/" variant="outline">
            View the design system
          </ButtonLink>
        }
      />
    </Container>
  );
}
