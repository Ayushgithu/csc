import type { Metadata } from "next";
import Contact from "@/components/site/Contact";

export const metadata: Metadata = { title: "Contact - Rajpoot CSC" };

export default function ContactPage() {
  return (
    <main style={{ paddingTop: "var(--hh, 64px)" }}>
      <Contact />
    </main>
  );
}
