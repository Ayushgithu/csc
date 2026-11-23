"use client";

import { useState } from "react";
import Link from "next/link";
import { Icon } from "./Icon";
import PortalCard from "./PortalCard";
import { T } from "@/lib/site/i18n";
import { DOCS, FAQS, GOAL, PORTALS, SERVICES, STATS, STEPS, TOOLS, WHY, SITE, waLink } from "@/lib/site/data";

const H2 = "mt-2 text-3xl font-extrabold tracking-tight text-slate-900/90 sm:text-4xl";

export function Stats() {
  return (
    <section className="border-y border-slate-200 bg-slate-50">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-4 py-10 sm:px-6 lg:grid-cols-4">
        {STATS.map(([n, l]) => (
          <div key={l} className="text-center">
            <div className="s-brand text-4xl font-extrabold tracking-tight">{n}</div>
            <div className="mt-1 text-sm font-medium text-slate-900/60"><T>{l}</T></div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Services() {
  return (
    <section id="services" className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
      <div className="max-w-2xl">
        <span className="s-eyebrow"><T>Services</T></span>
        <h2 className={H2}><T>Everything you need, in one place</T></h2>
        <p className="mt-3 text-lg text-slate-900/60"><T>Government, banking and daily digital services handled by trained staff.</T></p>
      </div>
      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {SERVICES.map((s) => (
          <article key={s.title} className="s-card group relative p-6 transition hover:-translate-y-1 hover:border-[color:var(--brand)] hover:shadow-xl">
            {s.badge && <span className="s-tint absolute right-4 top-4 rounded-full px-2.5 py-1 text-[11px] font-bold"><T>{s.badge}</T></span>}
            <span className="s-tint flex h-12 w-12 items-center justify-center rounded-md"><Icon name={s.icon} /></span>
            <h3 className="mt-5 text-lg font-bold text-slate-900/90"><T>{s.title}</T></h3>
            <p className="mt-2 text-[15px] leading-relaxed text-slate-900/60"><T>{s.desc}</T></p>
          </article>
        ))}
        <Link href="/#contact" className="s-grad flex flex-col justify-between rounded-md p-6 text-white transition hover:brightness-110">
          <div>
            <h3 className="text-lg font-bold"><T>Need something else?</T></h3>
            <p className="mt-2 text-[15px] text-white/80"><T>Ask us. We handle many more government schemes and online forms.</T></p>
          </div>
          <span className="mt-6 font-semibold"><T>Talk to us →</T></span>
        </Link>
      </div>
    </section>
  );
}

export function Documents() {
  const [sel, setSel] = useState(0);
  const d = DOCS[sel];
  return (
    <section id="docs" className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
      <div className="max-w-2xl">
        <span className="s-eyebrow"><T>Before you visit</T></span>
        <h2 className={H2}><T>Bring the right documents, save a trip</T></h2>
        <p className="mt-3 text-lg text-slate-900/60"><T>Pick a service to see what to carry.</T></p>
      </div>
      <div className="mt-10 grid items-start gap-6 lg:grid-cols-[1fr_340px]">
        <div className="s-card p-6">
          <div className="flex flex-wrap gap-2">
            {DOCS.map((x, i) => (
              <button key={x.name} type="button" onClick={() => setSel(i)} className={`s-chip${i === sel ? " on" : ""}`}>
                <T>{x.name}</T>
              </button>
            ))}
          </div>
          <h3 className="mt-7 text-lg font-bold text-slate-900/90">
            <T>Documents required</T>: <span className="s-brand"><T>{d.name}</T></span>
          </h3>
          <ul className="mt-5 space-y-3.5 text-[15px] text-slate-900/75">
            {d.items.map((t) => (
              <li key={t} className="flex items-start gap-3">
                <span className="s-check mt-0.5" />
                <span><T>{t}</T></span>
              </li>
            ))}
          </ul>
          <p className="mt-6 rounded-md bg-amber-50 p-3 text-sm text-amber-800"><T>Requirements can change by service and state. Call us to confirm before you visit.</T></p>
        </div>
        <aside className="s-grad rounded-md p-6 text-white">
          <h3 className="text-xl font-extrabold"><T>Need help?</T></h3>
          <p className="mt-2 text-white/80"><T>Not sure what to bring? Call or message us and we will tell you.</T></p>
          <a href={`tel:${SITE.phone.replace(/\s/g, "")}`} className="s-btn mt-5 w-full bg-white px-5 py-3 text-sm text-[color:var(--brand-dark)] hover:bg-slate-50"><T>Call us</T></a>
          <a href={waLink()} target="_blank" rel="noopener noreferrer" className="s-btn mt-3 w-full bg-[#25D366] px-5 py-3 text-sm text-white hover:brightness-95"><T>WhatsApp us</T></a>
        </aside>
      </div>
    </section>
  );
}

export function PortalTeaser() {
  return (
    <section id="portal" className="bg-slate-50 py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <span className="s-eyebrow"><T>Govt. Portal</T></span>
          <h2 className={H2}><T>Official government portals, one click away</T></h2>
          <p className="mt-3 text-lg text-slate-900/60"><T>Certificates, land records, electricity, scholarships and more.</T></p>
        </div>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {PORTALS.slice(0, 6).map((p) => <PortalCard key={p.name} p={p} />)}
        </div>
        <div className="mt-10 text-center">
          <Link href="/govtPortal" className="s-btn s-btn-primary px-7 py-3.5 text-base"><T>View all 23 portals →</T></Link>
        </div>
      </div>
    </section>
  );
}

export function ToolsSection() {
  return (
    <section id="tools" className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
      <div className="mx-auto max-w-2xl text-center">
        <span className="s-eyebrow"><T>Free tools</T></span>
        <h2 className={H2}><T>Handy tools for your documents</T></h2>
        <p className="mt-3 text-lg text-slate-900/60"><T>Everything runs in your browser. Your files stay on your device.</T></p>
      </div>
      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {TOOLS.map((t) => (
          <Link key={t.title} href={t.href} className="s-card group relative flex flex-col p-6 transition hover:-translate-y-1 hover:border-[color:var(--brand)] hover:shadow-xl">
            {t.badge && <span className="s-tint absolute right-4 top-4 rounded-full px-2.5 py-1 text-[11px] font-bold"><T>{t.badge}</T></span>}
            <span className="s-grad flex h-12 w-12 items-center justify-center rounded-md text-white"><Icon name={t.icon} /></span>
            <h3 className="mt-5 text-lg font-bold text-slate-900/90"><T>{t.title}</T></h3>
            <p className="mt-2 flex-1 text-[15px] leading-relaxed text-slate-900/60"><T>{t.desc}</T></p>
            <span className="s-brand mt-4 text-sm font-semibold"><T>Open page →</T></span>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function HowItWorks() {
  return (
    <section id="how" className="bg-slate-50 py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <span className="s-eyebrow"><T>How it works</T></span>
          <h2 className={H2}><T>Four steps, then you are done</T></h2>
        </div>
        <ol className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(([t, d], i) => (
            <li key={t} className="s-card p-6">
              <span className="s-grad flex h-9 w-9 items-center justify-center rounded-md text-sm font-bold text-white">{i + 1}</span>
              <h3 className="mt-4 font-bold text-slate-900/90"><T>{t}</T></h3>
              <p className="mt-1.5 text-[15px] text-slate-900/60"><T>{d}</T></p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function About() {
  return (
    <section id="about" className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
      <div className="grid items-start gap-12 lg:grid-cols-2">
        <div>
          <span className="s-eyebrow"><T>Why choose us</T></span>
          <h2 className={H2}><T>Trusted by thousands of citizens</T></h2>
          <p className="mt-3 text-lg text-slate-900/60"><T>We keep every application transparent, accurate and on time.</T></p>
          <ul className="mt-8 space-y-4">
            {WHY.map((w) => (
              <li key={w.title} className="flex gap-4">
                <span className="s-tint flex h-11 w-11 shrink-0 items-center justify-center rounded-md"><Icon name={w.icon} /></span>
                <div>
                  <h3 className="font-bold text-slate-900/90"><T>{w.title}</T></h3>
                  <p className="text-[15px] text-slate-900/60"><T>{w.desc}</T></p>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div className="space-y-4">
          {GOAL.map((g) => (
            <div key={g.title} className="s-card p-6">
              <div className="flex items-center gap-3">
                <span className="s-grad flex h-10 w-10 items-center justify-center rounded-md text-white"><Icon name={g.icon} /></span>
                <h3 className="text-lg font-bold text-slate-900/90"><T>{g.title}</T></h3>
              </div>
              <p className="mt-3 text-[15px] leading-relaxed text-slate-900/60"><T>{g.desc}</T></p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ToolCta() {
  return (
    <section className="mx-auto max-w-6xl px-4 pb-24 sm:px-6">
      <div className="s-grad relative overflow-hidden rounded-md p-8 text-white sm:p-12">
        <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10" />
        <div className="relative flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-2xl font-extrabold tracking-tight sm:text-3xl"><T>Merge front & back of your card</T></h3>
            <p className="mt-2 max-w-lg text-white/80"><T>Free tool. One clean scan at real Aadhaar size, under 100 KB, as image and PDF.</T></p>
          </div>
          <Link href="/mergeTwoImage" className="s-btn shrink-0 bg-white px-6 py-3 text-base text-[color:var(--brand-dark)] hover:bg-slate-50"><T>Open the merge tool →</T></Link>
        </div>
      </div>
    </section>
  );
}

export function Faq() {
  return (
    <section id="faq" className="bg-slate-50 py-24">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <div className="text-center">
          <span className="s-eyebrow"><T>FAQ</T></span>
          <h2 className={H2}><T>Questions, answered</T></h2>
        </div>
        <div className="mt-10 space-y-3">
          {FAQS.map(([q, a], i) => (
            <details key={q} className="s-card s-faq" open={i === 0}>
              <summary className="flex items-center justify-between gap-4 p-5 font-semibold text-slate-900/90">
                <T>{q}</T>
                <span className="s-chev s-brand transition">⌄</span>
              </summary>
              <p className="px-5 pb-5 text-[15px] leading-relaxed text-slate-900/60"><T>{a}</T></p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
