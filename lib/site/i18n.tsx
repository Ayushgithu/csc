"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { HI } from "./hi";

type Lang = "en" | "hi";

type Ctx = { lang: Lang; setLang: (l: Lang) => void; t: (s: string) => string };

const LangContext = createContext<Ctx>({ lang: "en", setLang: () => {}, t: (s) => s });

/** Looks the exact English text up in the Hindi dictionary. Unknown text stays English. */
function translate(s: string): string {
  const key = s.trim();
  if (!key) return s;
  if (Object.prototype.hasOwnProperty.call(HI, key)) return s.replace(key, HI[key]);
  if (key.includes(" · ")) {
    let changed = false;
    const parts = key.split(" · ").map((p) => {
      if (Object.prototype.hasOwnProperty.call(HI, p)) {
        changed = true;
        return HI[p];
      }
      return p;
    });
    if (changed) return s.replace(key, parts.join(" · "));
  }
  return s;
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    if (typeof window === "undefined") return "en";
    try {
      return localStorage.getItem("lang") === "hi" ? "hi" : "en";
    } catch {
      return "en";
    }
  });

  useEffect(() => {
    document.documentElement.lang = lang === "hi" ? "hi" : "en";
  }, [lang]);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try {
      localStorage.setItem("lang", l);
    } catch {}
  }, []);

  const t = useCallback((s: string) => (lang === "hi" ? translate(s) : s), [lang]);

  return <LangContext.Provider value={{ lang, setLang, t }}>{children}</LangContext.Provider>;
}

export const useLang = () => useContext(LangContext);

/** <T>Some English text</T> shows the Hindi version when Hindi is selected. */
export function T({ children }: { children: string }) {
  const { t } = useLang();
  return <>{t(children)}</>;
}
