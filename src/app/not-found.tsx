import { MapPinOff } from "lucide-react";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { ButtonLink, Container, EmptyState } from "@/components/ui";

export default function NotFound() {
  return (
    <>
      <Header />
      <main id="main" className="flex-1">
        <Container className="py-20">
          <EmptyState
            icon={MapPinOff}
            title="We couldn't find that address"
            description="The page may have moved, or the listing is no longer available."
            action={<ButtonLink href="/properties/">Browse properties</ButtonLink>}
          />
        </Container>
      </main>
      <Footer />
    </>
  );
}
