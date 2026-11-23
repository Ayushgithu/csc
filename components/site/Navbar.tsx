"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Icon } from "./Icon";
import { T, useLang } from "@/lib/site/i18n";
import { SITE } from "@/lib/site/data";

const MAIN_LINKS = [
  { href: "/#services", label: "Services", icon: "grid" },
  // { href: "/#how", label: "How it works", icon: "route" },
  { href: "/#about", label: "About", icon: "info" },
  // { href: "/#faq", label: "FAQ", icon: "help" },
    { href: "/govtPortal", label: "Govt. Portal", icon: "landmark" },

];

const TOOL_LINKS = [
  { href: "/mergeTwoImage", label: "Merge Two Image", icon: "image" },
  { href: "/multiScan", label: "Scan to PDF", icon: "scan" },
  { href: "/passbook", label: "Passbook", icon: "book" },
    { href: "/govtPortal", label: "Govt. Portal", icon: "landmark" },

];

const MOBILE_LINKS = [
  { href: "/#services", label: "Services", icon: "grid" },
  { href: "/#docs", label: "Documents", icon: "file" },
  ...TOOL_LINKS,
  { href: "/#about", label: "About", icon: "info" },
  { href: "/#faq", label: "FAQ", icon: "help" },
  { href: "/#contact", label: "Contact", icon: "mail" },
];

export default function Navbar() {
  const { lang, setLang } = useLang();
  const [menu, setMenu] = useState(false);
  const [tools, setTools] = useState(false);
  const toolsRef = useRef<HTMLDivElement>(null);

  // The fixed header is 64px tall; pages use this for their top padding
  useEffect(() => {
    document.documentElement.style.setProperty("--hh", "64px");
  }, []);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (toolsRef.current && !toolsRef.current.contains(e.target as Node)) setTools(false);
    };
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-slate-200 bg-white/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 text-lg font-extrabold tracking-tight text-slate-900/90">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt="Rajpoot Common Service Centre logo" width={44} height={44} className="h-11 w-11 shrink-0 rounded-full" />
          <span className="whitespace-nowrap">
            <T>Rajpoot</T>
            <span className="s-brand"> CSC</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-6 lg:flex">
          {MAIN_LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-900/70 transition hover:text-[color:var(--brand)]">
              <Icon name={l.icon} className="h-4 w-4" />
              <T>{l.label}</T>
            </Link>
          ))}
          <div className="relative" ref={toolsRef}>
            <button type="button" onClick={() => setTools((v) => !v)} className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-medium text-slate-900/70 transition hover:text-[color:var(--brand)]">
              <Icon name="tool" className="h-4 w-4" />
              <T>Tools</T> <span className="text-xs">▾</span>
            </button>
            {tools && (
              <div className="s-card absolute right-0 top-9 w-60 p-2 shadow-xl">
                {TOOL_LINKS.map((l) => (
                  <Link key={l.href} href={l.href} onClick={() => setTools(false)} className="flex items-center gap-3 rounded-md p-2 text-sm font-semibold text-slate-700 hover:bg-slate-100">
                    <span className="s-tint flex h-8 w-8 items-center justify-center rounded-md">
                      <Icon name={l.icon} className="h-4 w-4" />
                    </span>
                    <T>{l.label}</T>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </nav>

        <div className="flex items-center gap-2">
          <button type="button" aria-label="Change language" onClick={() => setLang(lang === "hi" ? "en" : "hi")} className="s-btn px-3 py-2 text-sm text-slate-700 ring-1 ring-slate-300 hover:bg-slate-100">
            {lang === "hi" ? "English" : "हिंदी"}
          </button>
          <a href={`tel:${SITE.phone.replace(/\s/g, "")}`} className="s-btn hidden px-3 py-2 text-sm text-slate-700 hover:bg-slate-100 sm:inline-flex">
            <Icon name="phone" className="h-4 w-4" />
            <T>Call</T>
          </a>
          <a href={SITE.digitalSevaUrl} target="_blank" rel="noopener noreferrer" className="s-btn s-btn-primary hidden px-4 py-2 text-sm sm:inline-flex">
            <T>Digital Seva Portal</T>
          </a>
          <button type="button" aria-label="Menu" onClick={() => setMenu((v) => !v)} className="s-btn px-2.5 py-2 text-slate-700 hover:bg-slate-100 lg:hidden">
            <Icon name="menu" className="h-5 w-5" />
          </button>
        </div>
      </div>

      {menu && (
        <div className="max-h-[70vh] overflow-y-auto border-t border-slate-200 bg-white px-4 pb-5 pt-3 lg:hidden">
          <div className="grid gap-1 text-[15px] font-semibold text-slate-800">
            {MOBILE_LINKS.map((l) => (
              <Link key={l.href + l.label} href={l.href} onClick={() => setMenu(false)} className="flex items-center gap-3 rounded-md p-3 hover:bg-slate-100">
                <span className="s-brand"><Icon name={l.icon} className="h-4 w-4" /></span>
                <T>{l.label}</T>
              </Link>
            ))}
          </div>
          <a href={SITE.digitalSevaUrl} target="_blank" rel="noopener noreferrer" className="s-btn s-btn-primary mt-3 w-full py-3.5 text-base">
            <T>Digital Seva Portal</T>
          </a>
        </div>
      )}
    </header>
  );
}
