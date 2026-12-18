import type { Metadata } from "next";
import { PhasePlaceholder } from "@/components/layout/PhasePlaceholder";

export const metadata: Metadata = {
  title: "About Us",
  description: "Who Haven Estates is, what it believes in and how it helps you find the right address.",
};

export default function AboutPage() {
  return (
    <PhasePlaceholder
      phase={2}
      eyebrow="About Us"
      title="A calmer way to find home"
      description="Who Haven Estates is, what it believes in and how it helps you find the right address."
    />
  );
}
