import type { Metadata } from "next";
import { Faq } from "@/components/site/Sections";

export const metadata: Metadata = { title: "FAQ - Rajpoot CSC" };

export default function FaqPage() {
  return (
    <main style={{ paddingTop: "var(--hh, 64px)" }}>
      <Faq />
    </main>
  );
}
