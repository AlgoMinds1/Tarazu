"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, Moon, Sun, X } from "lucide-react";
import { BrandLogo } from "@/components/ui/Logo";
import { Lang, useApp } from "@/context/AppContext";
import { cn } from "@/lib/utils";

const LANG_OPTIONS: { id: Lang; label: string }[] = [
  { id: "en", label: "EN" },
  { id: "hi", label: "हिं" },
  { id: "mr", label: "मरा" },
];

export function PublicNavbar() {
  const { lang, setLang, theme, toggleTheme, t } = useApp();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <div className="sticky top-0 z-40 px-3 pt-3 sm:px-6">
        <header
          className={cn(
            "mx-auto max-w-[1440px] rounded-full border transition-all duration-200 backdrop-blur-2xl",
            scrolled
              ? "h-14 border-[var(--line-strong)] bg-[var(--glass)] shadow-[var(--card-shadow)]"
              : "h-16 border-[var(--line)] bg-[var(--glass)] shadow-sm"
          )}
        >
          <div className="flex h-full items-center justify-between px-4 sm:px-6">
          <BrandLogo href="/" />

          <nav className="hidden items-center gap-8 text-sm font-medium text-[var(--muted)] md:flex">
            <Link href="/#how-it-works" className="nav-link-underline hover:text-[var(--text)]">
              {t.nav.product}
            </Link>
            <Link href="/trust" className="nav-link-underline hover:text-[var(--text)]">
              {t.nav.trustLedger}
            </Link>
            <Link href="/sources" className="nav-link-underline hover:text-[var(--text)]">
              {t.nav.sources}
            </Link>
            <Link href="/explore" className="nav-link-underline hover:text-[var(--text)]">
              {t.nav.explore}
            </Link>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <div
              className="flex items-center rounded-full border border-[var(--line-strong)] bg-[var(--surface)] p-0.5 text-xs"
              role="group"
              aria-label="Language"
            >
              {LANG_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setLang(opt.id)}
                  className={cn(
                    "min-h-[36px] rounded-full px-3 py-1 font-medium transition-colors",
                    lang === opt.id
                      ? "bg-[var(--lime)] text-[var(--lime-ink)]"
                      : "text-[var(--muted)] hover:text-[var(--text)]"
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle Dark / Field theme"
              className="hidden h-11 w-11 items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--surface)] text-[var(--muted)] hover:text-[var(--text)] sm:flex"
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <div className="hidden items-center gap-2 sm:flex">
              <Link
                href="/farmer/login"
                className="flex min-h-[40px] items-center rounded-full border border-[var(--line-strong)] bg-[var(--surface)] px-4 text-xs font-semibold text-[var(--lime)] hover:border-[var(--lime)]"
              >
                {t.nav.login}
              </Link>
              <Link
                href="/farmer/signup"
                className="flex min-h-[40px] items-center rounded-full bg-[var(--lime)] px-4 text-xs font-semibold text-[var(--lime-ink)] shadow-sm hover:brightness-105"
              >
                {t.nav.signup}
              </Link>
            </div>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--surface)] text-[var(--text)] md:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
        </header>
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex flex-col bg-[var(--bg)] p-5 md:hidden">
          <div className="flex items-center justify-between">
            <BrandLogo href="/" />
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close menu"
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--line)] text-[var(--text)]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="mt-8 flex flex-col gap-4 text-lg font-medium">
            <Link href="/#how-it-works" onClick={() => setMobileOpen(false)} className="border-b border-[var(--line)] py-2">
              {t.nav.product}
            </Link>
            <Link href="/trust" onClick={() => setMobileOpen(false)} className="border-b border-[var(--line)] py-2">
              {t.nav.trustLedger}
            </Link>
            <Link href="/sources" onClick={() => setMobileOpen(false)} className="border-b border-[var(--line)] py-2">
              {t.nav.sources}
            </Link>
            <Link href="/explore" onClick={() => setMobileOpen(false)} className="border-b border-[var(--line)] py-2">
              Explore Sample
            </Link>
          </div>

          <div className="mt-auto grid grid-cols-1 gap-3">
            <button type="button" onClick={toggleTheme} className="btn-secondary min-h-[48px] w-full">
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              {theme === "dark" ? "Field Mode (Sunlight)" : "Mandi at Night (Dark)"}
            </button>
            <Link href="/farmer/login" onClick={() => setMobileOpen(false)} className="btn-primary min-h-[48px] w-full text-base">
              {t.hero.iGrow} ({t.nav.farmerDoor})
            </Link>
            <Link href="/trader/login" onClick={() => setMobileOpen(false)} className="btn-secondary min-h-[48px] w-full text-base">
              {t.hero.iTrade} ({t.nav.traderDoor})
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
