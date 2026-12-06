"use client";
import React, { createContext, useContext, useEffect, useState } from "react";
import en from "@/mock/i18n/en.json";
import hi from "@/mock/i18n/hi.json";
import mr from "@/mock/i18n/mr.json";
const DICTIONARIES = { en, hi, mr };
const AppContext = createContext(null);
const INITIAL_NOTIFICATIONS = [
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
export function AppProvider({ children }) {
    const [lang, setLangState] = useState("en");
    const [theme, setThemeState] = useState("field");
    const [selectedMandiId, setSelectedMandiId] = useState("pune");
    const [selectedCrop, setSelectedCrop] = useState("onion");
    const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
    useEffect(() => {
        const savedTheme = window.localStorage.getItem("mandimind-theme-v2");
        const savedLang = window.localStorage.getItem("mandimind-lang");
        const nextTheme = savedTheme === "dark" ? "dark" : "field";
        setThemeState(nextTheme);
        document.documentElement.setAttribute("data-theme", nextTheme);
        if (savedLang && (savedLang === "en" || savedLang === "hi" || savedLang === "mr")) {
            setLangState(savedLang);
            document.documentElement.setAttribute("data-lang", savedLang);
        }
        else {
            document.documentElement.setAttribute("data-lang", "en");
        }
    }, []);
    const setLang = (next) => {
        setLangState(next);
        window.localStorage.setItem("mandimind-lang", next);
        document.documentElement.setAttribute("data-lang", next);
    };
    const setTheme = (next) => {
        setThemeState(next);
        window.localStorage.setItem("mandimind-theme-v2", next);
        document.documentElement.setAttribute("data-theme", next);
    };
    const toggleTheme = () => setTheme(theme === "dark" ? "field" : "dark");
    const markAllRead = () => {
        setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
    };
    return (<AppContext.Provider value={{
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
        }}>
      {children}
    </AppContext.Provider>);
}
export function useApp() {
    const ctx = useContext(AppContext);
    if (!ctx)
        throw new Error("useApp must be used inside AppProvider");
    return ctx;
}
