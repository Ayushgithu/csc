"use client";

import { useState } from "react";
import { Icon } from "./Icon";
import OpenNow from "./OpenNow";
import { T, useLang } from "@/lib/site/i18n";
import { SERVICES, SITE } from "@/lib/site/data";

const CARD = "s-card flex gap-4 p-4";
const ICON_BOX = "s-tint flex h-11 w-11 shrink-0 items-center justify-center rounded-md";

export default function Contact() {
  const { t } = useLang();
  const [status, setStatus] = useState<"idle" | "sending" | "ok" | "error">("idle");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: fd.get("name"),
          phone: fd.get("phone"),
          email: fd.get("email"),
          service: fd.get("service"),
          message: fd.get("message"),
        }),
      });
      if (!res.ok) throw new Error("failed");
      setStatus("ok");
      form.reset();
    } catch {
      setStatus("error");
    }
  }

  return (
    <section id="contact" className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
      <div className="grid items-start gap-10 lg:grid-cols-2">
        <div>
          <span className="s-eyebrow"><T>Contact</T></span>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900/90 sm:text-4xl"><T>Visit or call us</T></h2>
          <div className="mt-8 space-y-3 text-sm">
            <div className={CARD}>
              <span className={ICON_BOX}><Icon name="pin" /></span>
              <div>
                <b className="text-slate-900/90"><T>{SITE.name}</T></b>
                {SITE.addressLines.map((l) => (
                  <div key={l} className="mt-0.5 text-slate-900/60"><T>{l}</T></div>
                ))}
              </div>
            </div>
            <div className={CARD}>
              <span className={ICON_BOX}><Icon name="phone" /></span>
              <div>
                <a href={`tel:${SITE.phone.replace(/\s/g, "")}`} className="font-bold text-slate-900/90">{SITE.phone}</a>
                <div className="mt-0.5 break-all text-slate-900/60">
                  <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
                </div>
              </div>
            </div>
            <div className={CARD}>
              <span className={ICON_BOX}><Icon name="clock" /></span>
              <div>
                <b className="text-slate-900/90"><T>Open all days: 09:00 AM – 06:00 PM</T></b>
                <div className="mt-0.5 text-slate-900/60"><T>Monday to Sunday</T></div>
                <OpenNow className="mt-2 block" />
              </div>
            </div>
            <div className="s-card overflow-hidden">
              <div
                className="relative flex h-36 items-center justify-center bg-sky-50"
                style={{ backgroundImage: "repeating-linear-gradient(0deg,#dbeaf5 0 1px,transparent 1px 28px),repeating-linear-gradient(90deg,#dbeaf5 0 1px,transparent 1px 28px)" }}
              >
                <span className="s-grad flex h-11 w-11 items-center justify-center rounded-full text-white"><Icon name="pin" /></span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div>
                  <b className="text-slate-900/90"><T>Find us on the map</T></b>
                  <div className="text-slate-900/60"><T>{SITE.addressLines[0]}</T></div>
                </div>
                <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(SITE.mapsQuery)}`} target="_blank" rel="noopener noreferrer" className="s-btn s-btn-primary px-4 py-2.5 text-sm">
                  <T>Get directions</T>
                </a>
              </div>
            </div>
          </div>
        </div>

        <form onSubmit={onSubmit} className="s-card space-y-3 p-6" style={{ boxShadow: "0 20px 50px rgba(15,23,42,.08)" }}>
          <h3 className="text-lg font-extrabold text-slate-900/90"><T>Send a message</T></h3>
          <input name="name" required minLength={2} placeholder={t("Your name")} className="s-input" />
          <input name="phone" type="tel" required minLength={7} placeholder={t("Phone number")} className="s-input" />
          <input name="email" type="email" required placeholder={t("Email address")} className="s-input" />
          <select name="service" required defaultValue="" className="s-input">
            <option value="" disabled>{t("Choose a service")}</option>
            {SERVICES.map((s) => (
              <option key={s.title} value={s.title}>{t(s.title)}</option>
            ))}
            <option value="Other">{t("Other")}</option>
          </select>
          <textarea name="message" required rows={4} placeholder={t("How can we help?")} className="s-input" />
          <button type="submit" disabled={status === "sending"} className="s-btn s-btn-primary w-full px-5 py-3 text-sm disabled:opacity-60">
            {status === "sending" ? <T>Sending...</T> : <T>Send message</T>}
          </button>
          {status === "ok" && <p className="text-center text-sm font-semibold text-emerald-600"><T>Thanks! We will call you back soon.</T></p>}
          {status === "error" && <p className="text-center text-sm font-semibold text-rose-600"><T>Sorry, we could not send your message. Please call us.</T></p>}
        </form>
      </div>
    </section>
  );
}
