"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Icon } from "./Icon";
import PortalCard from "./PortalCard";
import { T, useLang } from "@/lib/site/i18n";
import { PORTALS } from "@/lib/site/data";

const CATS = ["All", ...Array.from(new Set(PORTALS.map((p) => p.cat)))];

export default function PortalsExplorer() {
  const { t } = useLang();
  const [cat, setCat] = useState("All");
  const [q, setQ] = useState("");

  const list = useMemo(() => {
    const needle = q.toLowerCase().trim();
    return PORTALS.filter((p) => (cat === "All" || p.cat === cat) && `${p.name} ${p.desc} ${p.cat}`.toLowerCase().includes(needle));
  }, [cat, q]);

  const showFeatured = cat === "All" && !q;
  const featured = list.filter((p) => p.featured);
  const rest = showFeatured ? list.filter((p) => !p.featured) : list;

  return (
    <main className="mx-auto max-w-6xl px-4 pb-24 sm:px-6" style={{ paddingTop: "calc(var(--hh, 64px) + 2.5rem)" }}>
      <div className="max-w-2xl">
        <span className="s-eyebrow"><T>Govt. Portal</T></span>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900/90 sm:text-4xl"><T>Official government portals</T></h1>
        <p className="mt-2 text-lg text-slate-900/60">
          <T>Certificates, land records, electricity, ration, voter, labour, scholarship and transport services. Every link opens the official website.</T>
        </p>
      </div>

      <div className="mt-6 grid max-w-md grid-cols-3 gap-3">
        {[[String(PORTALS.length), "Portals"], [String(CATS.length - 1), "Categories"], ["Free", "To use"]].map(([n, l]) => (
          <div key={l} className="s-card p-3 text-center">
            <div className="s-brand text-2xl font-extrabold">{n === "Free" ? t("Free") : n}</div>
            <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500"><T>{l}</T></div>
          </div>
        ))}
      </div>

      <div className="mt-8 grid gap-3 sm:grid-cols-[1fr_auto]">
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("Search a portal, e.g. ration, land, voter, scholarship")} className="s-input" />
        <button type="button" onClick={() => { setQ(""); setCat("All"); }} className="s-btn bg-white px-4 py-3 text-sm text-slate-700 ring-1 ring-slate-300 hover:bg-slate-50"><T>Clear</T></button>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {CATS.map((c) => {
          const n = c === "All" ? PORTALS.length : PORTALS.filter((p) => p.cat === c).length;
          return (
            <button key={c} type="button" onClick={() => setCat(c)} className={`s-chip${c === cat ? " on" : ""}`}>
              <T>{c}</T> · {n}
            </button>
          );
        })}
      </div>

      {showFeatured && featured.length > 0 && (
        <div className="mt-8 space-y-4">
          {featured.map((p) => (
            <a key={p.name} href={p.url} target="_blank" rel="noopener noreferrer" className="s-grad flex flex-col items-start gap-4 rounded-md p-6 text-white transition hover:brightness-110 sm:flex-row sm:items-center">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-md bg-white/20"><Icon name={p.icon} /></span>
              <div className="flex-1">
                <span className="rounded-full bg-white/20 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider"><T>Featured</T></span>
                <h3 className="mt-2 text-xl font-extrabold">{p.name}</h3>
                <p className="text-white/80"><T>{p.desc}</T></p>
              </div>
              <span className="font-semibold"><T>Visit portal ↗</T></span>
            </a>
          ))}
        </div>
      )}

      <div className="mt-8 flex items-center justify-between">
        <h2 className="font-bold text-slate-900/90">
          <T>All portals</T>{" "}
          <span className="ml-1 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">{rest.length}</span>
        </h2>
      </div>
      <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {rest.map((p) => <PortalCard key={p.name} p={p} />)}
      </div>
      {list.length === 0 && (
        <p className="mt-8 rounded-md border-2 border-dashed border-sky-200 p-10 text-center text-sm text-slate-500"><T>No portal matches your search. Try another word or clear the filter.</T></p>
      )}

      <div className="s-grad mt-12 flex flex-col items-start justify-between gap-4 rounded-md p-7 text-white sm:flex-row sm:items-center">
        <div>
          <h3 className="text-xl font-extrabold"><T>Need help filling a form?</T></h3>
          <p className="mt-1 text-white/80"><T>Visit our centre and our staff will apply for you.</T></p>
        </div>
        <Link href="/#contact" className="s-btn shrink-0 bg-white px-6 py-3 text-sm text-[color:var(--brand-dark)] hover:bg-slate-50"><T>Contact us →</T></Link>
      </div>
    </main>
  );
}
