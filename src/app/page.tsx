"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, CheckCircle2, ChevronRight } from "lucide-react";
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

      {/* Live Market Ticker Strip — "The data is the decoration" */}
      <div className="border-b border-[var(--line)] bg-[var(--surface)]">
        <div className="mx-auto flex max-w-[1440px] items-center gap-6 overflow-x-auto px-4 py-2.5 text-xs sm:px-6">
          <span className="shrink-0 font-mono-num font-semibold uppercase tracking-wider text-[var(--muted)]">
            Maharashtra Pilot · 4 Dec
          </span>
          <span className="h-3.5 w-px shrink-0 bg-[var(--line-strong)]" />
          {MANDIS.slice(0, 4).map((m) => (
            <Link
              key={m.id}
              href="/explore"
              className="flex shrink-0 items-center gap-2 hover:text-[var(--lime)]"
            >
              <span className="font-medium text-[var(--text)]">{m.name}</span>
              <span className="font-mono-num font-semibold text-[var(--lime)]">
                {formatINR(m.latestModalPrice.onion)}/q
              </span>
              <span
                className={`font-mono-num text-[11px] ${
                  m.pressureLabel === "Supply Glut"
                    ? "text-[var(--coral)]"
                    : "text-[var(--muted)]"
                }`}
              >
                {m.pressureLabel === "Supply Glut"
                  ? "GLUT"
                  : `7d ${formatINR(m.predicted7dMedian.onion)}`}
              </span>
            </Link>
          ))}
        </div>
      </div>

      {/* 1. Editorial Hero + Mandi Pulse Map behind Guest Bhav Check */}
      <section className="relative overflow-hidden border-b border-[var(--line)]">
        <svg
          aria-hidden="true"
          viewBox="0 0 1200 520"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-35"
        >
          <path
            d="M140 390 Q 420 210 660 280 T 1080 150"
            fill="none"
            stroke="var(--line-strong)"
            strokeWidth="1.25"
            strokeDasharray="4 6"
          />
          <circle cx="660" cy="280" r="6" fill="var(--lime)" />
          <circle cx="660" cy="280" r="24" stroke="var(--lime)" strokeOpacity="0.25" fill="none" />
          <circle cx="880" cy="210" r="5" fill="var(--teal)" />
          <circle cx="1010" cy="175" r="7" fill="var(--amber)" />
          <circle cx="1010" cy="175" r="26" stroke="var(--amber)" strokeOpacity="0.22" fill="none" />
        </svg>
        <div className="relative mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-6 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:py-16">
          <div className="lg:col-span-6 space-y-6">
            <p className="font-mono-num text-xs uppercase tracking-[0.14em] text-[var(--muted)]">
              AGT35005 · Onion, Tomato & Potato · Nashik · Pune · Solapur
            </p>

            <h1 className="font-display text-fluid-hero font-bold text-[var(--text)]">
              {t.hero.headline}
            </h1>

            <p className="max-w-xl text-base text-[var(--muted)] sm:text-lg leading-relaxed">
              {t.hero.subhead}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link href="/farmer/login" className="btn-primary px-6 py-3.5 text-base">
                {t.hero.iGrow}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/trader/login" className="btn-secondary px-6 py-3.5 text-base">
                {t.hero.iTrade}
              </Link>
              <Link
                href="/trust"
                className="inline-flex items-center gap-1 px-3 py-2 text-sm font-medium text-[var(--muted)] hover:text-[var(--lime)]"
              >
                {t.nav.trustLedger}
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>

            {/* Quiet factual proof strip */}
            <div className="grid grid-cols-3 gap-4 border-t border-[var(--line)] pt-5 text-xs">
              <div>
                <p className="font-mono-num text-lg font-bold text-[var(--text)]">78%</p>
                <p className="text-[var(--muted)]">Beat naive baseline</p>
              </div>
              <div>
                <p className="font-mono-num text-lg font-bold text-[var(--text)]">84%</p>
                <p className="text-[var(--muted)]">Conformal coverage</p>
              </div>
              <div>
                <p className="font-mono-num text-lg font-bold text-[var(--text)]">3 langs</p>
                <p className="text-[var(--muted)]">Marathi · Hindi · EN</p>
              </div>
            </div>
          </div>

          {/* Right: Live Guest Bhav Check Instrument */}
          <div className="lg:col-span-6">
            <Card raised className="mx-auto max-w-lg">
              <div className="mb-4 flex items-center justify-between border-b border-[var(--line)] pb-3">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-[var(--lime)]" />
                  <span className="font-display text-sm font-semibold">
                    {t.hero.tryGuest}
                  </span>
                </div>
                <span className="font-mono-num text-[11px] text-[var(--muted)]">
                  {t.common.dataDate}
                </span>
              </div>
              <BhavCheckWidget isGuest compact />
            </Card>
          </div>
        </div>
      </section>

      {/* 2. How Bhav Check Works — Editorial 3-Step Ledger Strip (No 3 identical icon cards) */}
      <section id="how-it-works" className="border-b border-[var(--line)] bg-[var(--surface)]">
        <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6">
          <div className="mb-8 flex flex-wrap items-baseline justify-between gap-4">
            <h2 className="font-display text-2xl font-bold tracking-tight">
              From buyer offer to fair decision
            </h2>
            <span className="font-mono-num text-xs text-[var(--muted)]">
              Trends · Festival cycles · Weather · Demand Pressure Index
            </span>
          </div>

          <div className="grid grid-cols-1 divide-y divide-[var(--line)] border-y border-[var(--line)] md:grid-cols-3 md:divide-x md:divide-y-0">
            <div className="py-5 md:pr-6">
              <span className="font-mono-num text-xs font-semibold text-[var(--lime)]">STEP 01 · VOICE OR TYPE</span>
              <h3 className="mt-2 font-display text-lg font-semibold">Speak & confirm numbers</h3>
              <p className="mt-1.5 text-sm text-[var(--muted)]">
                Say “40 quintal onion, ₹1,950” in Marathi, Hindi, or English. Confirm the parsed digits before any judgment runs.
              </p>
            </div>
            <div className="py-5 md:px-6">
              <span className="font-mono-num text-xs font-semibold text-[var(--amber)]">STEP 02 · NET ARITHMETIC</span>
              <h3 className="mt-2 font-display text-lg font-semibold">Compare against fair take-home</h3>
              <p className="mt-1.5 text-sm text-[var(--muted)]">
                Benchmarks the offer against 7-day lower-bound mandi prices minus transport, commission, handling, and shrinkage.
              </p>
            </div>
            <div className="py-5 md:pl-6">
              <span className="font-mono-num text-xs font-semibold text-[var(--teal)]">STEP 03 · VERIFY & ACT</span>
              <h3 className="mt-2 font-display text-lg font-semibold">Inspect drivers or hold</h3>
              <p className="mt-1.5 text-sm text-[var(--muted)]">
                Read the one-line SHAP driver, check the Trust Ledger accuracy for your mandi, or share the verdict card on WhatsApp.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Take-Home Calculator + 4. Forecast Fan Chart */}
      <section className="mx-auto grid max-w-[1440px] grid-cols-1 gap-6 px-4 py-12 sm:px-6 lg:grid-cols-12">
        <Card className="lg:col-span-5 flex flex-col justify-between p-5 sm:p-6">
          <div>
            <div className="flex items-center justify-between">
              <span className="font-mono-num text-xs uppercase tracking-wider text-[var(--amber)]">
                Sell Planner
              </span>
              <span className="text-xs text-[var(--muted)]">Editable defaults</span>
            </div>
            <h2 className="mt-2 font-display text-xl font-bold">
              Net take-home simulator
            </h2>
            <p className="mt-1 text-xs text-[var(--muted)]">
              Adjust lot size and extra haul distance to compare net ₹/q across Nashik and Pune.
            </p>

            <div className="mt-5 space-y-4">
              <div>
                <div className="flex justify-between text-xs">
                  <span className="text-[var(--muted)]">Lot Quantity</span>
                  <span className="font-mono-num font-semibold text-[var(--text)]">{qty} q</span>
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
                  <span className="text-[var(--muted)]">Extra Distance</span>
                  <span className="font-mono-num font-semibold text-[var(--text)]">{extraKm} km</span>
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

            <div className="mt-5 divide-y divide-[var(--line)] rounded-xl border border-[var(--line)] bg-[var(--bg)]">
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
                    className="flex items-center justify-between px-3.5 py-2.5 text-sm"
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
                        Lot {formatINR(net * qty)}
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

        <Card className="lg:col-span-7 p-5 sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold">
                Lasalgaon Onion · 14-Day Forecast Fan
              </h2>
              <p className="text-xs text-[var(--muted)]">
                Calibrated 80% conformal band vs. seasonal-naive baseline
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

      {/* 5. Trust Scoreboard & 6. Glut Radar */}
      <section className="mx-auto grid max-w-[1440px] grid-cols-1 gap-6 px-4 pb-14 sm:px-6 lg:grid-cols-12">
        <Card className="lg:col-span-8 p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-display text-xl font-bold">Public Trust Ledger</h2>
              <p className="text-xs text-[var(--muted)]">
                Scored nightly against AGMARKNET reports; falls back to baseline when uncertain.
              </p>
            </div>
            <Link href="/trust" className="text-xs font-semibold text-[var(--lime)] hover:underline">
              Full ledger →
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
                  <th className="py-2.5 pr-3">Engine</th>
                  <th className="py-2.5 text-right" />
                </tr>
              </thead>
              <tbody>
                {TRUST_LEDGER_ROWS.slice(0, 4).map((r) => (
                  <tr key={r.id} className="table-row-interactive border-b border-[var(--line)] last:border-0">
                    <td className="py-3 pl-3 pr-3 font-medium text-[var(--text)]">{r.mandi}</td>
                    <td className="py-3 pr-3 text-[var(--muted)]">{r.weekOf}</td>
                    <td className="py-3 pr-3 font-mono-num">{formatINR(r.predictedMedian)}</td>
                    <td className="py-3 pr-3 font-mono-num">{formatINR(r.actualModal)}</td>
                    <td className="py-3 pr-3">
                      <Badge tone={r.beatBaseline ? "lime" : "amber"}>
                        <CheckCircle2 className="h-3 w-3" />
                        {r.status}
                      </Badge>
                    </td>
                    <td className="py-3 text-right">
                      <ChevronRight className="row-chevron inline h-4 w-4 text-[var(--muted)]" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card className="lg:col-span-4 flex flex-col justify-between border-l-4 border-l-[var(--coral)] p-5 sm:p-6">
          <div>
            <span className="font-mono-num text-xs font-semibold uppercase tracking-wider text-[var(--coral)]">
              Glut Radar Alert
            </span>
            <h2 className="mt-2 font-display text-xl font-bold">
              2 nearby mandis flooded
            </h2>
            <p className="mt-2 text-sm text-[var(--muted)] leading-relaxed">
              Solapur (<span className="font-mono-num text-[var(--text)]">+2.48σ</span> onion arrivals) and Pune (<span className="font-mono-num text-[var(--text)]">+2.35σ</span> tomato arrivals) show supply-glut pressure this week.
            </p>
          </div>
          <Link href="/explore" className="btn-secondary mt-5 w-full text-xs">
            Explore market data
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
