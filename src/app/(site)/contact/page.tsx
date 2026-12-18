import type { Metadata } from "next";
import { PhasePlaceholder } from "@/components/layout/PhasePlaceholder";

export const metadata: Metadata = {
  title: "Contact",
  description: "Questions about a listing, an inspection or selling your property? Send us a message.",
};

export default function ContactPage() {
  return (
    <PhasePlaceholder
      phase={2}
      eyebrow="Contact"
      title="Speak with our team"
      description="Questions about a listing, an inspection or selling your property? Send us a message."
    />
  );
}
