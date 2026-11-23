import Link from "next/link";
import { Icon } from "./Icon";
import { T } from "@/lib/site/i18n";
import { SITE } from "@/lib/site/data";

const EXPLORE = [
  { href: "/#services", label: "Services", icon: "grid" },
  { href: "/#docs", label: "Documents", icon: "file" },
  { href: "/govtPortal", label: "Govt. Portal", icon: "landmark" },
  { href: "/mergeTwoImage", label: "Merge Two Image", icon: "image" },
  { href: "/#how", label: "How it works", icon: "route" },
  { href: "/#about", label: "About", icon: "info" },
  { href: "/#faq", label: "FAQ", icon: "help" },
];

const OUR_SERVICES = [
  ["shield", "Aadhaar Services"],
  ["card", "PAN Card"],
  ["plane", "Passport Service"],
  ["bank", "Banking Services"],
  ["heart", "Ayushman Card"],
  ["tractor", "PM Kisan"],
  ["zap", "Electricity Bill"],
  ["landmark", "Government Schemes"],
];

const ROW = "inline-flex items-center gap-2.5";
const ICON = "h-4 w-4 flex-none text-[color:var(--brand)]";

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-50">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-x-6 gap-y-10 px-4 py-14 sm:grid-cols-5 sm:gap-10 sm:px-6">
        <div className="col-span-2 sm:col-span-2">
          <div className="flex items-center gap-2.5 text-lg font-extrabold tracking-tight text-slate-900/90">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.png" alt="Rajpoot Common Service Centre logo" width={40} height={40} className="h-10 w-10 shrink-0 rounded-full" />
            <T>Rajpoot</T> <span className="s-brand">CSC</span>
          </div>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-900/60">
            <T>Authorized Common Service Centre bringing government and digital services close to you.</T>
          </p>
        </div>

        <div>
          <h4 className="text-sm font-bold text-slate-900/90"><T>Explore</T></h4>
          <ul className="mt-3 space-y-2.5 text-sm text-slate-900/60">
            {EXPLORE.map((l) => (
              <li key={l.label}>
                <Link href={l.href} className={`${ROW} hover:text-[color:var(--brand)]`}>
                  <Icon name={l.icon} className={ICON} />
                  <T>{l.label}</T>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-bold text-slate-900/90"><T>Our services</T></h4>
          <ul className="mt-3 space-y-2.5 text-sm text-slate-900/60">
            {OUR_SERVICES.map(([icon, label]) => (
              <li key={label} className={ROW}>
                <Icon name={icon} className={ICON} />
                <T>{label}</T>
              </li>
            ))}
          </ul>
        </div>

        <div className="col-span-2 sm:col-span-1">
          <h4 className="text-sm font-bold text-slate-900/90"><T>Get in touch</T></h4>
          <ul className="mt-3 space-y-2.5 text-sm text-slate-900/60">
            <li>
              <a href={`tel:${SITE.phone.replace(/\s/g, "")}`} className={`${ROW} hover:text-[color:var(--brand)]`}>
                <Icon name="phone" className={ICON} />
                {SITE.phone}
              </a>
            </li>
            <li>
              <a href={`mailto:${SITE.email}`} className={`${ROW} break-all hover:text-[color:var(--brand)]`}>
                <Icon name="mail" className={ICON} />
                {SITE.email}
              </a>
            </li>
            <li className={ROW}>
              <Icon name="pin" className={ICON} />
              <T>{SITE.footerAddress}</T>
            </li>
            <li className={ROW}>
              <Icon name="clock" className={ICON} />
              <T>Open all days, 9 AM – 6 PM</T>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-200 px-4 pb-24 pt-5 text-center text-xs text-slate-900/50 lg:pb-5">
        <T>© 2026 Rajpoot CSC & Digital Seva Kendra. All rights reserved.</T>
        <br />
        <T>Powered by</T>{" "}
        <a href={SITE.poweredBy.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-[color:var(--brand)] hover:underline">
          {SITE.poweredBy.label}
        </a>
      </div>
    </footer>
  );
}
