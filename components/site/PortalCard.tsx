import { Icon } from "./Icon";
import { T } from "@/lib/site/i18n";
import type { Portal } from "@/lib/site/data";

const host = (u: string) => u.replace(/^https?:\/\/(www\.)?/, "").replace(/\/.*$/, "");

export default function PortalCard({ p }: { p: Portal }) {
  return (
    <a href={p.url} target="_blank" rel="noopener noreferrer" className="s-card group relative flex flex-col p-6 transition hover:-translate-y-1 hover:border-[color:var(--brand)] hover:shadow-xl">
      {p.featured && <span className="s-tint absolute right-4 top-4 rounded-full px-2.5 py-1 text-[11px] font-bold"><T>Featured</T></span>}
      <span className="s-tint flex h-12 w-12 items-center justify-center rounded-md"><Icon name={p.icon} /></span>
      <h3 className="mt-5 text-lg font-bold text-slate-900/90">{p.name}</h3>
      <p className="mt-1.5 flex-1 text-[15px] text-slate-900/60"><T>{p.desc}</T></p>
      <div className="mt-3 text-xs font-medium text-slate-400">{host(p.url)}</div>
      <div className="mt-3 flex items-center justify-between text-sm">
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600"><T>{p.cat}</T></span>
        <span className="s-brand font-semibold"><T>Visit portal ↗</T></span>
      </div>
    </a>
  );
}
