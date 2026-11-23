"use client";

import { useEffect, useState } from "react";
import { T } from "@/lib/site/i18n";
import { waLink } from "@/lib/site/data";

export function WhatsAppButton() {
  return (
    <a
      href={waLink()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="s-btn fixed bottom-36 right-4 z-40 h-12 w-12 gap-2 bg-[#25D366] p-0 text-sm text-white hover:brightness-95 sm:w-auto sm:px-5 lg:bottom-20"
      style={{ borderRadius: 9999 }}
    >
      <svg className="h-[22px] w-[22px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 21l1.65-4.9A8.5 8.5 0 1112 20.5a8.4 8.4 0 01-4.1-1.1z" />
        <path d="M9 9.5c.5 2 2.5 4 4.5 4.5l1.2-1.2-1.6-.9-.8.6c-.8-.3-1.8-1.3-2.1-2.1l.6-.8-.9-1.6z" />
      </svg>
      <span className="hidden sm:inline"><T>Chat on WhatsApp</T></span>
    </a>
  );
}

export function BackToTop() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const on = () => setShow(window.scrollY > 600);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  if (!show) return null;
  return (
    <button
      type="button"
      aria-label="Back to top"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      className="s-btn s-btn-primary fixed bottom-20 right-4 z-40 h-11 w-11 lg:bottom-6"
      style={{ borderRadius: 9999 }}
    >
      ↑
    </button>
  );
}
