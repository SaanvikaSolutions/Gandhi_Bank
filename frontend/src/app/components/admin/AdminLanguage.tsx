import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { adminMessages } from "./adminMessages";

export const adminLanguages = [
  { code: "en", label: "English", locale: "en-IN" },
  { code: "hi", label: "हिन्दी", locale: "hi-IN" },
  { code: "te", label: "తెలుగు", locale: "te-IN" },
] as const;

type AdminLanguage = typeof adminLanguages[number]["code"];
type TextSize = "standard" | "larger";
type MessageValues = Record<string, string | number>;
type Translate = (text: string, values?: MessageValues) => string;
const languageKey = "admin-language";
const textSizeKey = "admin-text-size";
function formatMessage(text: string, values?: MessageValues) {
  return values ? text.replace(/\{(\w+)\}/g, (placeholder, key: string) => String(values[key] ?? placeholder)) : text;
}
const Preferences = createContext<{
  language: AdminLanguage;
  locale: string;
  setLanguage: (language: AdminLanguage) => void;
  textSize: TextSize;
  setTextSize: (size: TextSize) => void;
  t: Translate;
}>({ language: "en", locale: "en-IN", setLanguage: () => {}, textSize: "standard", setTextSize: () => {}, t: formatMessage });

export function AdminLanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<AdminLanguage>(() =>
    adminLanguages.find(option => option.code === localStorage.getItem(languageKey))?.code ?? "en");
  const [textSize, setTextSize] = useState<TextSize>(() => localStorage.getItem(textSizeKey) === "larger" ? "larger" : "standard");

  useEffect(() => {
    localStorage.setItem(languageKey, language);
    const root = document.documentElement;
    const prior = root.lang;
    root.lang = language;
    return () => { root.lang = prior; };
  }, [language]);

  useEffect(() => {
    localStorage.setItem(textSizeKey, textSize);
    document.documentElement.dataset.adminTextSize = textSize;
    return () => { delete document.documentElement.dataset.adminTextSize; };
  }, [textSize]);

  function t(text: string, values?: MessageValues) {
    const translation = language !== "en" && Object.prototype.hasOwnProperty.call(adminMessages, text)
      ? adminMessages[text][language === "hi" ? 0 : 1] : text;
    return formatMessage(translation, values);
  }

  const locale = adminLanguages.find(option => option.code === language)?.locale ?? "en-IN";
  return <Preferences.Provider value={{ language, locale, setLanguage, textSize, setTextSize, t }}>
    {children}
  </Preferences.Provider>;
}

export function useAdminLanguage() {
  return useContext(Preferences);
}

export function AdminText({ text, values }: { text: string; values?: MessageValues }) {
  return useAdminLanguage().t(text, values);
}
