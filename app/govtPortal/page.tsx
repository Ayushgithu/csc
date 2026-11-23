import type { Metadata } from "next";
import PortalsExplorer from "@/components/site/PortalsExplorer";

export const metadata: Metadata = {
  title: "Govt. Portal - Rajpoot CSC",
  description: "Official Uttar Pradesh government portals for certificates, land records, electricity, police, property, jobs and more.",
};

export default function GovtPortalPage() {
  return <PortalsExplorer />;
}
