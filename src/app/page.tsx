"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ShieldCheck,
} from "lucide-react";
import { PublicNavbar } from "@/components/layout/PublicNavbar";
import { SampleRibbon } from "@/components/ui/Logo";
import { Badge, Card } from "@/components/ui/Card";
import { useApp } from "@/context/AppContext";
import { MANDIS } from "@/mock/mandis";
import { formatINR } from "@/lib/utils";

export default function LandingPage() {
  const { t, lang, setLang } = useApp();

  return (
    <div className="min-h-[100dvh] text-[var(--text)]">
      <SampleRibbon />
      <PublicNavbar />

      {/* 1. Calm Hero: Left Copy + Login/Sign Up | Right Farmer Forecast Photo */}
      <section className="mx-auto max-w-[1440px] px-4 pt-12 sm:px-6 sm:pt-16">
        <Card raised className="overflow-hidden rounded-[32px] p-6 sm:p-10">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-6 space-y-6">
              <h1 className="font-display text-fluid-hero font-bold text-[var(--text)]">
                {t.hero.headline}
              </h1>

              <p className="max-w-xl text-base text-[var(--muted)] sm:text-lg leading-relaxed">
                {t.hero.subhead}
              </p>

              {/* 2 Clean Hero Buttons: Get Started (Sign Up) & Trust Ledger */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link href="/farmer/signup" className="btn-primary px-6 py-3.5 text-sm sm:text-base">
                  {t.hero.getStarted}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href="/trust" className="btn-secondary px-6 py-3.5 text-sm sm:text-base">
                  {t.nav.trustLedger}
                  <ArrowUpRight className="h-4 w-4 text-[var(--lime)]" />
                </Link>
              </div>

              {/* Quiet factual summary */}
              <div className="grid grid-cols-3 gap-4 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 text-xs shadow-sm">
                <div>
                  <p className="font-mono-num text-lg font-bold text-[var(--text)]">78%</p>
                  <p className="text-[var(--muted)]">{t.landing.beatBaseline}</p>
                </div>
                <div className="border-l border-[var(--line)] pl-4">
                  <p className="font-mono-num text-lg font-bold text-[var(--lime)]">84%</p>
                  <p className="text-[var(--muted)]">{t.landing.coverage}</p>
                </div>
                <div className="border-l border-[var(--line)] pl-4">
                  <p className="font-mono-num text-lg font-bold text-[var(--text)]">{t.landing.langs}</p>
                  <p className="text-[var(--muted)]">{t.landing.langsSub}</p>
                </div>
              </div>
            </div>

            {/* Right: Farmer Hero Photo */}
            <div className="lg:col-span-6">
              <div className="relative overflow-hidden rounded-2xl sm:rounded-[28px] border border-[var(--line)] shadow-lg">
                <img
                  src="/images/farmer-hero.jpg"
                  alt="Smiling farmer checking onion price forecast and best mandi on his phone"
                  className="block h-auto w-full object-cover object-center lg:h-[420px]"
                />
              </div>
            </div>
          </div>
        </Card>
      </section>

      {/* 2. Simple 3-Step Farmer Guide */}
      <section id="how-it-works" className="mx-auto max-w-[1440px] px-4 pt-10 sm:px-6">
        <div className="mb-5 flex flex-wrap items-baseline justify-between gap-3">
          <h2 className="font-display text-2xl font-bold tracking-tight">
            {t.landing.howTitle}
          </h2>
          <span className="rounded-full border border-[var(--line)] bg-[var(--surface)] px-3.5 py-1 text-xs text-[var(--muted)] backdrop-blur-md">
            {t.landing.howBadge}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Card className="p-6">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--lime-soft)] font-mono-num text-sm font-bold text-[var(--lime)]">
                1
              </span>
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--lime)]">
                {t.landing.step1Tag}
              </span>
            </div>
            <h3 className="mt-3 font-display text-lg font-semibold">{t.landing.step1Title}</h3>
            <p className="mt-1.5 text-sm text-[var(--muted)] leading-relaxed">
              {t.landing.step1Desc}
            </p>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--amber)_16%,transparent)] font-mono-num text-sm font-bold text-[var(--amber)]">
                2
              </span>
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--amber)]">
                {t.landing.step2Tag}
              </span>
            </div>
            <h3 className="mt-3 font-display text-lg font-semibold">{t.landing.step2Title}</h3>
            <p className="mt-1.5 text-sm text-[var(--muted)] leading-relaxed">
              {t.landing.step2Desc}
            </p>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--teal)_16%,transparent)] font-mono-num text-sm font-bold text-[var(--teal)]">
                3
              </span>
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--teal)]">
                {t.landing.step3Tag}
              </span>
            </div>
            <h3 className="mt-3 font-display text-lg font-semibold">{t.landing.step3Title}</h3>
            <p className="mt-1.5 text-sm text-[var(--muted)] leading-relaxed">
              {t.landing.step3Desc}
            </p>
          </Card>
        </div>
      </section>

      {/* 3. Static Today's Mandi Snapshot */}
      <section className="mx-auto max-w-[1440px] px-4 py-10 sm:px-6">
        <div className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-[var(--lime)]" />
            <h2 className="font-display text-xl font-bold">{t.landing.mandisTitle}</h2>
          </div>
          <Link href="/explore" className="text-xs font-semibold text-[var(--lime)] hover:underline">
            {t.landing.viewAllMandis}
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {MANDIS.slice(0, 4).map((m) => (
            <Card key={m.id} className="p-5">
              <div className="flex items-center justify-between">
                <p className="font-display text-base font-bold text-[var(--text)]">{m.name}</p>
                <Badge tone={m.pressureLabel === "Supply Glut" ? "coral" : "lime"}>
                  {m.pressureLabel}
                </Badge>
              </div>
              <p className="mt-0.5 text-xs text-[var(--muted)]">
                {m.district}, {m.state}
              </p>
              <div className="mt-4 flex items-baseline justify-between border-t border-[var(--line)] pt-3">
                <div>
                  <p className="text-[11px] text-[var(--muted)]">{t.landing.onionModal}</p>
                  <p className="font-mono-num text-lg font-bold text-[var(--text)]">
                    {formatINR(m.latestModalPrice.onion)}{t.common.perQuintal}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[11px] text-[var(--muted)]">{t.landing.sevenDayEst}</p>
                  <p className="font-mono-num text-sm font-semibold text-[var(--lime)] flex items-center gap-1">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {formatINR(m.predicted7dMedian.onion)}{t.common.perQuintal}
                  </p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* 4. Clean Frosted Footer */}
      <footer className="border-t border-[var(--line)] bg-[var(--glass)] backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-4 py-8 text-xs text-[var(--muted)] sm:px-6">
          <div className="space-y-1">
            <p className="font-medium text-[var(--text)]">
              {t.landing.footerTitle}
            </p>
            <p>
              {t.landing.footerSources}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/sources" className="hover:text-[var(--text)]">{t.landing.dataSources}</Link>
            <Link href="/about" className="hover:text-[var(--text)]">{t.landing.about}</Link>
            <Link href="/trust" className="hover:text-[var(--text)]">{t.nav.trustLedger}</Link>
            <div className="flex rounded-full border border-[var(--line)] bg-[var(--surface)] p-0.5">
              {(["en", "hi", "mr"] as const).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setLang(l)}
                  className={`rounded-full px-2.5 py-1 ${
                    lang === l ? "bg-[var(--lime)] text-[var(--lime-ink)] font-semibold" : ""
                  }`}
                >
                  {l.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
