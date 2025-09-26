import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { translations, type Dictionary, type LangCode } from "./translations";

interface I18nContextValue {
  lang: LangCode;
  setLang: (lang: LangCode) => void;
  t: (key: string) => string;
  dict: Dictionary;
}

const I18nContext = createContext<I18nContextValue | undefined>(undefined);

const DEFAULT_LANG: LangCode = "EN";
const STORAGE_KEY = "app.lang";

function normalizeLang(code: string | null): LangCode {
  const upper = (code || "").toUpperCase();
  const supported = Object.keys(translations) as LangCode[];
  if (supported.includes(upper as LangCode)) return upper as LangCode;
  // Map common browser locales to our codes
  if (upper.startsWith("ES")) return "ES";
  if (upper.startsWith("PT")) return "PT";
  if (upper.startsWith("TR")) return "TR";
  if (upper.startsWith("RU")) return "RU";
  if (upper.startsWith("UK") || upper.startsWith("UA")) return "UA";
  if (upper.startsWith("AR")) return "AR";
  if (upper.startsWith("HI")) return "HI";
  if (upper.startsWith("ZH")) return "ZH";
  if (upper.startsWith("JA") || upper.startsWith("JP")) return "JP";
  if (upper.startsWith("VI") || upper.startsWith("VN")) return "VN";
  return DEFAULT_LANG;
}

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<LangCode>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return normalizeLang(saved);
    return normalizeLang(navigator.language || navigator.languages?.[0] || DEFAULT_LANG);
  });

  const dict = useMemo<Dictionary>(() => {
    return translations[lang] || translations[DEFAULT_LANG];
  }, [lang]);

  const setLang = useCallback((next: LangCode) => {
    setLangState(next);
    localStorage.setItem(STORAGE_KEY, next);
  }, []);

  const t = useCallback(
    (key: string) => {
      return dict[key] ?? translations[DEFAULT_LANG][key] ?? key;
    },
    [dict]
  );

  // RTL handling (Arabic)
  useEffect(() => {
    const isRTL = lang === "AR";
    const root = document.documentElement;
    root.setAttribute("dir", isRTL ? "rtl" : "ltr");
    root.lang = lang.toLowerCase();
  }, [lang]);

  const value: I18nContextValue = { lang, setLang, t, dict };
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used within I18nProvider");
  return ctx;
}
