"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "./Icon";
import { T } from "@/lib/site/i18n";

const ITEMS = [
  { href: "/", label: "Home", icon: "home" },
  { href: "/govtPortal", label: "Portal", icon: "landmark" },
  { href: "/mergeTwoImage", label: "Merge", icon: "image" },
  { href: "/multiScan", label: "Scan", icon: "scan" },
  { href: "/passbook", label: "Passbook", icon: "book" },
];

export default function MobileBottomNav() {
  const path = usePathname();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-slate-200 bg-white/95 backdrop-blur lg:hidden" style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}>
      {ITEMS.map((i) => {
        const active = i.href === "/" ? path === "/" : path.startsWith(i.href);
        return (
          <Link key={i.href} href={i.href} className={`flex flex-col items-center gap-0.5 py-2 text-[10px] font-semibold ${active ? "text-[color:var(--brand)]" : "text-slate-600"}`}>
            <Icon name={i.icon} className="h-5 w-5" />
            <T>{i.label}</T>
          </Link>
        );
      })}
    </nav>
  );
}
