import type { Metadata } from "next";
import { Documents, Services } from "@/components/site/Sections";

export const metadata: Metadata = { title: "Services - Rajpoot CSC" };

export default function ServicesPage() {
  return (
    <main style={{ paddingTop: "var(--hh, 64px)" }}>
      <Services />
      <Documents />
    </main>
  );
}
