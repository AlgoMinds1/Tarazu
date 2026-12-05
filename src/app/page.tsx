"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Mic,
  Radar,
  ShieldCheck,
  Sprout,
  TrendingUp,
} from "lucide-react";
import { PublicNavbar } from "@/components/layout/PublicNavbar";
import { SampleRibbon } from "@/components/ui/Logo";
import { Badge, Card } from "@/components/ui/Card";
import { BhavCheckWidget } from "@/components/bhav-check/BhavCheckWidget";
import { FanChart } from "@/components/charts/FanChart";
import { useApp } from "@/context/AppContext";
import { FORECAST_SERIES_14D, MANDIS, TRUST_LEDGER_ROWS } from "@/mock/mandis";
import { formatINR } from "@/lib/utils";

export default function LandingPage() {
  const { t, lang, setLang } = useApp();
  const [qty, setQty] = useState(40);
  const [extraKm, setExtraKm] = useState(25);
  const [showBaseline, setShowBaseline] = useState(true);

  return (
    <div className="min-h-[100dvh] bg-[var(--bg)] text-[var(--text)]">
      <SampleRibbon />
      <PublicNavbar />

      {/* 1. Hero with subtle Mandi Pulse background + Guest Bhav Check */}
      <section className="relative overflow-hidden border-b border-[var(--line)]">
        {/* Subtle SVG Mandi Pulse nodes in background */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1200 500"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-25"
        >
          <path
            d="M120 380 Q 380 220 620 290 T 1060 160"
            fill="none"
            stroke="var(--line-strong)"
            strokeWidth="1.5"
            strokeDasharray="4 6"
          />
          <circle cx="280" cy="270" r="6" fill="var(--lime)" />
          <circle cx="280" cy="270" r="22" stroke="var(--lime)" strokeOpacity="0.3" fill="none" />
          <circle cx="620" cy="290" r="5" fill="var(--teal)" />
          <circle cx="880" cy="210" r="7" fill="var(--amber)" />
          <circle cx="880" cy="210" r="26" stroke="var(--amber)" strokeOpacity="0.25" fill="none" />
        </svg>

        <div className="relative mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:py-20">
          <div className="lg:col-span-6 space-y-6">
            <Badge tone="lime">
              <Sprout className="h-3.5 w-3.5" />
              {t.hero.eyebrow}
            </Badge>

            <h1 className="font-display text-4xl font-bold tracking-tight text-[var(--text)] sm:text-5xl lg:text-6xl leading-[1.08]">
              {t.hero.headline}
            </h1>

            <p className="max-w-xl text-base text-[var(--muted)] sm:text-lg leading-relaxed">
              {t.hero.subhead}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link href="/farmer/login" className="btn-primary px-6 py-3.5 text-base">
                {t.hero.iGrow}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/trader/login" className="btn-secondary px-6 py-3.5 text-base">
                {t.hero.iTrade}
              </Link>
              <Link
                href="/trust"
                className="px-3 py-2 text-sm font-medium text-[var(--muted)] hover:text-[var(--lime)]"
              >
                {t.nav.trustLedger} →
              </Link>
            </div>
          </div>

          {/* Right: Phone frame with live Guest Bhav Check */}
          <div className="lg:col-span-6">
            <Card raised className="mx-auto max-w-lg border-[var(--line-strong)] shadow-2xl">
              <div className="mb-4 flex items-center justify-between border-b border-[var(--line)] pb-3">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-[var(--lime)]" />
                  <span className="font-display text-sm font-semibold">
                    {t.hero.tryGuest} (Guest)
                  </span>
                </div>
                <span className="text-[11px] text-[var(--muted)]">{t.common.dataDate}</span>
              </div>
              <BhavCheckWidget isGuest compact />
            </Card>
          </div>
        </div>
      </section>

      {/* 2. How it works */}
      <section id="how-it-works" className="mx-auto max-w-[1440px] px-4 py-14 sm:px-6">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--lime)]">
              10-second workflow
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold sm:text-3xl">
              How Bhav Check works
            </h2>
          </div>
          <span className="text-xs text-[var(--muted)]">
            Trends · Festival cycles · Weather · Demand Pressure Index
          </span>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <Card>
            <div className="flex items-center justify-between">
              <span className="font-mono-num text-xs text-[var(--lime)]">01</span>
              <Mic className="h-4 w-4 text-[var(--lime)]" />
            </div>
            <h3 className="mt-3 font-display text-lg font-semibold">Speak the buyer&apos;s offer</h3>
            <p className="mt-1.5 text-sm text-[var(--muted)]">
              Say crop, quintals, and ₹/q in Marathi, Hindi, or English. Always confirm parsed numbers before judging.
            </p>
          </Card>
          <Card>
            <div className="flex items-center justify-between">
              <span className="font-mono-num text-xs text-[var(--amber)]">02</span>
              <TrendingUp className="h-4 w-4 text-[var(--amber)]" />
            </div>
            <h3 className="mt-3 font-display text-lg font-semibold">See verdict & wait advice</h3>
            <p className="mt-1.5 text-sm text-[var(--muted)]">
              Compares offer against calibrated 7-day lower-bound take-home after transport, commission, and shrinkage.
            </p>
          </Card>
          <Card>
            <div className="flex items-center justify-between">
              <span className="font-mono-num text-xs text-[var(--teal)]">03</span>
              <ShieldCheck className="h-4 w-4 text-[var(--teal)]" />
            </div>
            <h3 className="mt-3 font-display text-lg font-semibold">Verify or share</h3>
            <p className="mt-1.5 text-sm text-[var(--muted)]">
              Inspect plain-language SHAP drivers, check Trust Ledger accuracy, or share the verdict card on WhatsApp.
            </p>
          </Card>
        </div>
      </section>

      {/* 3. Interactive Take-Home Slider + 4. Fan Chart */}
      <section className="mx-auto grid max-w-[1440px] grid-cols-1 gap-6 px-4 pb-14 sm:px-6 lg:grid-cols-12">
        <Card className="lg:col-span-5 flex flex-col justify-between">
          <div>
            <Badge tone="amber">Sell Planner Preview</Badge>
            <h2 className="mt-3 font-display text-xl font-bold">
              Take-home calculator
            </h2>
            <p className="mt-1 text-xs text-[var(--muted)]">
              Drag lot size and extra haul distance to compare net realization across Nashik & Pune mandis.
            </p>

            <div className="mt-5 space-y-4">
              <div>
                <div className="flex justify-between text-xs">
                  <span className="text-[var(--muted)]">Lot Quantity</span>
                  <span className="font-mono-num font-semibold text-[var(--lime)]">{qty} q</span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={100}
                  value={qty}
                  onChange={(e) => setQty(Number(e.target.value))}
                  className="mt-1.5 w-full accent-[var(--lime)]"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs">
                  <span className="text-[var(--muted)]">Farm-to-Mandi Extra Distance</span>
                  <span className="font-mono-num font-semibold text-[var(--teal)]">{extraKm} km</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={150}
                  value={extraKm}
                  onChange={(e) => setExtraKm(Number(e.target.value))}
                  className="mt-1.5 w-full accent-[var(--teal)]"
                />
              </div>
            </div>

            <div className="mt-5 space-y-2.5">
              {MANDIS.slice(0, 3).map((m) => {
                const net =
                  m.predicted7dMedian.onion -
                  m.transportPerQ -
                  Math.round(extraKm * 1.8) -
                  Math.round((m.predicted7dMedian.onion * m.commissionPct) / 100) -
                  m.handlingPerQ;
                return (
                  <div
                    key={m.id}
                    className="flex items-center justify-between rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3.5 py-2.5 text-sm"
                  >
                    <div>
                      <p className="font-medium text-[var(--text)]">{m.name}</p>
                      <p className="text-[11px] text-[var(--muted)]">{m.pressureLabel}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-mono-num font-bold text-[var(--lime)]">
                        {formatINR(net)}/q
                      </p>
                      <p className="font-mono-num text-[11px] text-[var(--muted)]">
                        Total {formatINR(net * qty)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <Link href="/farmer/sell" className="btn-secondary mt-5 w-full text-xs">
            Open full Sell Planner
          </Link>
        </Card>

        <Card className="lg:col-span-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold">
                Lasalgaon Onion · 14-Day Forecast Fan
              </h2>
              <p className="text-xs text-[var(--muted)]">
                Calibrated interval band (12% opacity) vs. seasonal-naive baseline
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowBaseline((b) => !b)}
              className="btn-secondary !px-3 !py-1.5 text-xs"
            >
              {showBaseline ? "Hide baseline" : "Show baseline"}
            </button>
          </div>
          <FanChart data={FORECAST_SERIES_14D} showBaseline={showBaseline} />
        </Card>
      </section>

      {/* 5. Trust Scoreboard & 6. Glut Radar Teaser */}
      <section className="mx-auto grid max-w-[1440px] grid-cols-1 gap-6 px-4 pb-14 sm:px-6 lg:grid-cols-12">
        <Card className="lg:col-span-8">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-display text-xl font-bold">Public Trust Ledger</h2>
              <p className="text-xs text-[var(--muted)]">
                Scored nightly against AGMARKNET actuals; falls back to baseline when uncertain.
              </p>
            </div>
            <Link href="/trust" className="text-xs font-semibold text-[var(--lime)] hover:underline">
              View all →
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--line)] text-[var(--muted)]">
                  <th className="py-2.5 pr-3">Mandi</th>
                  <th className="py-2.5 pr-3">Week</th>
                  <th className="py-2.5 pr-3">Predicted</th>
                  <th className="py-2.5 pr-3">Actual</th>
                  <th className="py-2.5">Status</th>
                </tr>
              </thead>
              <tbody>
                {TRUST_LEDGER_ROWS.slice(0, 4).map((r) => (
                  <tr key={r.id} className="border-b border-[var(--line)] last:border-0">
                    <td className="py-2.5 pr-3 font-medium text-[var(--text)]">{r.mandi}</td>
                    <td className="py-2.5 pr-3 text-[var(--muted)]">{r.weekOf}</td>
                    <td className="py-2.5 pr-3 font-mono-num">{formatINR(r.predictedMedian)}</td>
                    <td className="py-2.5 pr-3 font-mono-num">{formatINR(r.actualModal)}</td>
                    <td className="py-2.5">
                      <Badge tone={r.beatBaseline ? "lime" : "amber"}>
                        <CheckCircle2 className="h-3 w-3" />
                        {r.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card className="lg:col-span-4 flex flex-col justify-between border-[color-mix(in_srgb,var(--coral)_35%,transparent)]">
          <div>
            <Badge tone="coral">
              <Radar className="h-3.5 w-3.5" />
              Glut Radar Teaser
            </Badge>
            <h2 className="mt-3 font-display text-xl font-bold">
              2 nearby mandis flooded
            </h2>
            <p className="mt-1.5 text-sm text-[var(--muted)]">
              Solapur (+2.48σ onion arrivals) and Pune (+2.35σ tomato arrivals) show supply-glut pressure this week.
            </p>
          </div>
          <Link href="/explore" className="btn-secondary mt-5 w-full text-xs">
            Explore sample dashboard
          </Link>
        </Card>
      </section>

      {/* 7. Transparency & 8. Footer */}
      <footer className="border-t border-[var(--line)] bg-[var(--surface)]">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-4 py-8 text-xs text-[var(--muted)] sm:px-6">
          <div className="space-y-1">
            <p className="font-medium text-[var(--text)]">
              MandiMind · AGT35005 Agri-Market Access
            </p>
            <p>
              Sources: AGMARKNET / CEDA (non-commercial, attributed) · Weather data by Open-Meteo.com (CC BY 4.0)
            </p>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/sources" className="hover:text-[var(--text)]">Data & Sources</Link>
            <Link href="/about" className="hover:text-[var(--text)]">About</Link>
            <div className="flex rounded-lg border border-[var(--line)] bg-[var(--bg)] p-0.5">
              {(["en", "hi", "mr"] as const).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setLang(l)}
                  className={`rounded-md px-2 py-1 ${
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
