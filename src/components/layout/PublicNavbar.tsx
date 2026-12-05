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
      <header
        className={cn(
          "sticky top-0 z-40 w-full border-b transition-all duration-200 backdrop-blur-[14px]",
          scrolled
            ? "h-14 border-[var(--line-strong)] bg-[var(--glass)]"
            : "h-16 border-transparent bg-[var(--glass)]"
        )}
      >
        <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between px-4 sm:px-6">
          <BrandLogo href="/" />

          {/* Centre links */}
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
              Explore
            </Link>
          </nav>

          {/* Right controls */}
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
                    "rounded-full px-2.5 py-1 font-medium transition-colors",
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
              aria-label="Toggle Field / Dark mode"
              className="hidden h-10 w-10 items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--surface)] text-[var(--muted)] hover:text-[var(--text)] sm:flex"
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <div className="hidden items-center overflow-hidden rounded-xl border border-[var(--line-strong)] bg-[var(--surface)] text-xs font-semibold sm:flex">
              <Link
                href="/farmer/login"
                className="px-3.5 py-2 text-[var(--lime)] hover:bg-[color-mix(in_srgb,var(--lime)_10%,transparent)]"
              >
                {t.nav.farmerDoor}
              </Link>
              <span className="h-4 w-px bg-[var(--line-strong)]" />
              <Link
                href="/trader/login"
                className="px-3.5 py-2 text-[var(--text)] hover:bg-[var(--surface-raised)]"
              >
                {t.nav.traderDoor}
              </Link>
            </div>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--surface)] text-[var(--text)] md:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile full-height sheet */}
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
            <Link href="/#how-it-works" onClick={() => setMobileOpen(false)} className="py-2 border-b border-[var(--line)]">
              {t.nav.product}
            </Link>
            <Link href="/trust" onClick={() => setMobileOpen(false)} className="py-2 border-b border-[var(--line)]">
              {t.nav.trustLedger}
            </Link>
            <Link href="/sources" onClick={() => setMobileOpen(false)} className="py-2 border-b border-[var(--line)]">
              {t.nav.sources}
            </Link>
            <Link href="/explore" onClick={() => setMobileOpen(false)} className="py-2 border-b border-[var(--line)]">
              Explore Sample
            </Link>
          </div>

          <div className="mt-auto grid grid-cols-1 gap-3">
            <button
              type="button"
              onClick={toggleTheme}
              className="btn-secondary w-full"
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              {theme === "dark" ? "Switch to Field Mode (Daylight)" : "Switch to Mandi at Night"}
            </button>
            <Link
              href="/farmer/login"
              onClick={() => setMobileOpen(false)}
              className="btn-primary w-full py-3.5 text-base"
            >
              {t.hero.iGrow} ({t.nav.farmerDoor})
            </Link>
            <Link
              href="/trader/login"
              onClick={() => setMobileOpen(false)}
              className="btn-secondary w-full py-3.5 text-base"
            >
              {t.hero.iTrade} ({t.nav.traderDoor})
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
