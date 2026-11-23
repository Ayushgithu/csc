import Link from "next/link";
import OpenNow from "./OpenNow";
import { T } from "@/lib/site/i18n";

const POINTS = ["Most services done in minutes", "Genuine, government-authorized", "Walk in or book ahead"];

function PanCard() {
  return (
    <svg viewBox="0 0 856 540" className="block w-full drop-shadow-xl" role="img" aria-label="Sample PAN card">
      <defs>
        <linearGradient id="pg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#e6f3fb" />
          <stop offset="1" stopColor="#cfe7f5" />
        </linearGradient>
        <linearGradient id="ph" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#005F8F" />
          <stop offset="1" stopColor="#0077B6" />
        </linearGradient>
      </defs>
      <rect width="856" height="540" rx="34" fill="url(#pg)" stroke="#9cc7e0" strokeWidth="3" />
      <rect width="856" height="112" rx="34" fill="url(#ph)" />
      <rect y="70" width="856" height="42" fill="url(#ph)" />
      <circle cx="70" cy="56" r="30" fill="#fff" opacity=".9" />
      <path d="M70 36l5 14h15l-12 9 5 15-13-9-13 9 5-15-12-9h15z" fill="#0077B6" />
      <text x="120" y="50" fontFamily="Public Sans,Arial,sans-serif" fontSize="26" fontWeight="800" fill="#fff" letterSpacing="1">INCOME TAX DEPARTMENT</text>
      <text x="120" y="84" fontFamily="Public Sans,Arial,sans-serif" fontSize="20" fontWeight="600" fill="#cfe7f5" letterSpacing="2">GOVT. OF INDIA</text>
      <text x="40" y="160" fontFamily="Public Sans,Arial,sans-serif" fontSize="19" fontWeight="700" fill="#005F8F" letterSpacing="1.5">PERMANENT ACCOUNT NUMBER CARD</text>
      <text x="40" y="215" fontFamily="Public Sans,Arial,sans-serif" fontSize="46" fontWeight="800" fill="#0f172a" letterSpacing="6">ABCDE1234F</text>
      <g fontFamily="Public Sans,Arial,sans-serif" fill="#475569" fontSize="15" fontWeight="600">
        <text x="40" y="270">Name</text>
        <text x="40" y="340">Father&apos;s Name</text>
        <text x="40" y="410">Date of Birth</text>
      </g>
      <g fill="#94a3b8">
        <rect x="40" y="282" width="330" height="14" rx="7" />
        <rect x="40" y="352" width="290" height="14" rx="7" />
        <rect x="40" y="422" width="160" height="14" rx="7" />
      </g>
      <rect x="590" y="150" width="220" height="270" rx="14" fill="#fff" stroke="#9cc7e0" strokeWidth="3" />
      <circle cx="700" cy="250" r="48" fill="#cbd5e1" />
      <path d="M606 410c6-70 52-96 94-96s88 26 94 96z" fill="#cbd5e1" />
      <rect x="40" y="470" width="200" height="3" fill="#475569" />
      <text x="40" y="500" fontFamily="Public Sans,Arial,sans-serif" fontSize="14" fill="#475569" fontWeight="600">Signature</text>
      <rect x="710" y="440" width="86" height="86" rx="8" fill="#fff" stroke="#9cc7e0" strokeWidth="2" />
      <g fill="#0f172a">
        <rect x="720" y="450" width="26" height="26" />
        <rect x="760" y="450" width="26" height="26" />
        <rect x="720" y="490" width="26" height="26" />
        <rect x="756" y="486" width="12" height="12" />
        <rect x="772" y="502" width="14" height="14" />
      </g>
    </svg>
  );
}

export default function Hero() {
  return (
    <section id="home" className="relative overflow-hidden" style={{ paddingTop: "var(--hh, 64px)" }}>
      <div className="pointer-events-none absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full opacity-60 blur-3xl" style={{ background: "radial-gradient(circle, rgb(var(--brand-rgb) / .35), transparent 70%)" }} />
      <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-4 pb-24 pt-16 sm:px-6 lg:grid-cols-2 lg:pt-24">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700 shadow-sm">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <T>Authorized Common Service Centre</T>
          </span>
          <OpenNow className="ml-2 mt-2 inline-flex" />
          <h1 className="mt-5 text-4xl font-extrabold leading-[1.1] tracking-tight text-slate-900/90 sm:text-5xl lg:text-[3.4rem]">
            <T>Every government service,</T>{" "}
            <span className="s-brand"><T>one visit away.</T></span>
          </h1>
          <p className="mt-5 max-w-lg text-lg leading-relaxed text-slate-900/65">
            <T>Aadhaar, PAN, banking, bill payments, tickets and insurance. Quick, transparent and affordable, all under one roof.</T>
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/#services" className="s-btn s-btn-primary px-6 py-3 text-base"><T>Explore services →</T></Link>
            <Link href="/#contact" className="s-btn s-btn-ghost px-6 py-3 text-base"><T>Visit our centre</T></Link>
          </div>
          <ul className="mt-8 space-y-2.5 text-[15px] font-medium text-slate-900/75">
            {POINTS.map((p) => (
              <li key={p} className="flex items-center gap-2.5">
                <span className="s-check" />
                <T>{p}</T>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative mx-auto w-full max-w-md pb-12">
          <div className="s-card p-4" style={{ boxShadow: "0 20px 50px rgba(15,23,42,.10)" }}>
            <div className="relative overflow-hidden rounded-md bg-gradient-to-br from-sky-50 to-slate-100 p-4">
              <PanCard />
              <span className="absolute left-6 top-6 rounded bg-[color:var(--brand)] px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-white shadow">
                <T>PAN card</T>
              </span>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2 text-center text-[11px] font-semibold uppercase tracking-wide">
              {["✓ New PAN", "✓ Correction", "✓ Reprint"].map((x) => (
                <span key={x} className="rounded-md bg-emerald-50 py-1.5 text-emerald-600"><T>{x}</T></span>
              ))}
            </div>
          </div>
          <div className="s-card absolute -bottom-2 -left-2 flex items-center gap-3 px-4 py-3 sm:-left-8" style={{ boxShadow: "0 12px 30px rgba(15,23,42,.12)" }}>
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-50 text-emerald-500">
              <svg className="h-[22px] w-[22px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"><path d="M5 12l5 5 9-10" /></svg>
            </span>
            <div>
              <div className="text-sm font-bold text-slate-900/90"><T>PAN card applied</T></div>
              <div className="text-xs text-slate-900/50"><T>Just now</T></div>
            </div>
          </div>
          <div className="s-card absolute -right-2 -top-4 px-4 py-2.5 sm:-right-6" style={{ boxShadow: "0 12px 30px rgba(15,23,42,.12)" }}>
            <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-900/40"><T>Today</T></div>
            <div className="text-xl font-extrabold text-slate-900/90"><T>42 served</T></div>
          </div>
        </div>
      </div>
    </section>
  );
}
