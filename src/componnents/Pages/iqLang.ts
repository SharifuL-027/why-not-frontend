import { useEffect, useState } from "react";

/**
 * Bangla / English for the intelligence (image quiz) pages.
 * The choice is remembered, so the details, quiz and result pages stay in one language.
 */
export type IqLang = "bn" | "en";

const KEY = "wny_iq_lang";

function readLang(): IqLang {
  try {
    return localStorage.getItem(KEY) === "en" ? "en" : "bn";
  } catch {
    return "bn";
  }
}

/** True once the visitor has picked a language on these pages (in this browser). */
export function hasSavedIqLang(): boolean {
  try {
    return localStorage.getItem(KEY) !== null;
  } catch {
    return false;
  }
}

export function useIqLang(): [IqLang, (l: IqLang) => void] {
  const [lang, setLangState] = useState<IqLang>(readLang);
  useEffect(() => {
    try {
      localStorage.setItem(KEY, lang);
    } catch {
      /* private mode: keep it for this page only */
    }
  }, [lang]);
  return [lang, setLangState];
}

/** Text in the chosen language, falling back to the other one when the admin has not added it. */
export function pick(v: { bn?: string; en?: string } | undefined | null, lang: IqLang): string {
  if (!v) return "";
  const other: IqLang = lang === "bn" ? "en" : "bn";
  return (v[lang] || "").trim() || (v[other] || "").trim();
}

/** Picks between a Bangla and an English UI string. */
export const t = (lang: IqLang, bn: string, en: string) => (lang === "bn" ? bn : en);
