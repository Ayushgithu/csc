"use client";

import { useEffect, useState } from "react";
import { useLang } from "@/lib/site/i18n";
import { SITE } from "@/lib/site/data";

/** Open every day, India time. Returns [isOpen, englishText]. */
function state(): [boolean, string] {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Kolkata",
    hour: "numeric",
    minute: "numeric",
    hour12: false,
  }).formatToParts(new Date());
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? 0);
  const mins = (get("hour") % 24) * 60 + get("minute");
  if (mins >= SITE.openMinute && mins < SITE.closeMinute) return [true, "Open now · Closes at 6:00 PM"];
  return [false, `Closed now · ${mins < SITE.openMinute ? "Opens today at 9:00 AM" : "Opens tomorrow at 9:00 AM"}`];
}

export default function OpenNow({ className = "" }: { className?: string }) {
  const { t } = useLang();
  const [s, setS] = useState<[boolean, string]>(() => state());

  useEffect(() => {
    const id = setInterval(() => setS(state()), 60000);
    return () => clearInterval(id);
  }, []);

  return (
    <span className={className}>
      <span className={`s-ob ${s[0] ? "on" : "off"}`}>
        <i />
        {t(s[1])}
      </span>
    </span>
  );
}
