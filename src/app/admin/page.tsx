import { LayoutDashboard } from "lucide-react";
import { ButtonLink, Container, EmptyState, Logo } from "@/components/ui";

export default function AdminPage() {
  return (
    <Container className="py-16">
      <Logo />
      <EmptyState
        className="mt-12 bg-white"
        icon={LayoutDashboard}
        title="Admin dashboard arrives in Phase 5"
        description="The demo sign-in, overview statistics and property management are built in Phase 5. The data layer they use is already in place."
        action={
          <ButtonLink href="/" variant="outline">
            Back to the website
          </ButtonLink>
        }
      />
    </Container>
  );
}
