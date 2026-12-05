"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import en from "@/mock/i18n/en.json";
import hi from "@/mock/i18n/hi.json";
import mr from "@/mock/i18n/mr.json";
import { CropId } from "@/mock/mandis";

export type Lang = "en" | "hi" | "mr";
export type ThemeMode = "dark" | "field";

const DICTIONARIES = { en, hi, mr } as const;

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  time: string;
  href: string;
  unread: boolean;
}

interface AppContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  selectedMandiId: string;
  setSelectedMandiId: (id: string) => void;
  selectedCrop: CropId;
  setSelectedCrop: (crop: CropId) => void;
  t: typeof en;
  notifications: NotificationItem[];
  markAllRead: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "n1",
    title: "Lasalgaon Onion +₹180/q projected",
    body: "7-day median forecast crossed ₹2,750/q with High reliability.",
    time: "14m ago",
    href: "/farmer/forecast",
    unread: true,
  },
  {
    id: "n2",
    title: "Glut Warning: Solapur & Pune",
    body: "Arrivals at +2.4σ above seasonal normal. Consider holding 5 days.",
    time: "2h ago",
    href: "/farmer/radar",
    unread: true,
  },
  {
    id: "n3",
    title: "Trust Ledger Updated",
    body: "8 of last 10 weekly forecasts within calibrated interval.",
    time: "1d ago",
    href: "/trust",
    unread: false,
  },
];

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");
  const [theme, setThemeState] = useState<ThemeMode>("field");
  const [selectedMandiId, setSelectedMandiId] = useState<string>("lasalgaon");
  const [selectedCrop, setSelectedCrop] = useState<CropId>("onion");
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);

  useEffect(() => {
    const savedTheme = window.localStorage.getItem("mandimind-theme-v2") as ThemeMode | null;
    const savedLang = window.localStorage.getItem("mandimind-lang") as Lang | null;
    const nextTheme = savedTheme === "dark" ? "dark" : "field";
    setThemeState(nextTheme);
    document.documentElement.setAttribute("data-theme", nextTheme);

    if (savedLang && (savedLang === "en" || savedLang === "hi" || savedLang === "mr")) {
      setLangState(savedLang);
      document.documentElement.setAttribute("data-lang", savedLang);
    } else {
      document.documentElement.setAttribute("data-lang", "en");
    }
  }, []);

  const setLang = (next: Lang) => {
    setLangState(next);
    window.localStorage.setItem("mandimind-lang", next);
    document.documentElement.setAttribute("data-lang", next);
  };

  const setTheme = (next: ThemeMode) => {
    setThemeState(next);
    window.localStorage.setItem("mandimind-theme-v2", next);
    document.documentElement.setAttribute("data-theme", next);
  };

  const toggleTheme = () => setTheme(theme === "dark" ? "field" : "dark");

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  return (
    <AppContext.Provider
      value={{
        lang,
        setLang,
        theme,
        setTheme,
        toggleTheme,
        selectedMandiId,
        setSelectedMandiId,
        selectedCrop,
        setSelectedCrop,
        t: DICTIONARIES[lang],
        notifications,
        markAllRead,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
