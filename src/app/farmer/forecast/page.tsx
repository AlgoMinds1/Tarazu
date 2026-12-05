"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, HelpCircle, ShieldCheck, Truck } from "lucide-react";
import { Badge, Card } from "@/components/ui/Card";
import { Drawer } from "@/components/ui/Drawer";
import { FanChart } from "@/components/charts/FanChart";
import { useApp } from "@/context/AppContext";
import { CROPS, CropId, FORECAST_SERIES_14D, MANDIS, SHAP_REASONS } from "@/mock/mandis";
import { formatINR, formatIndianNumber } from "@/lib/utils";

export default function ForecastStudioPage() {
  const { lang, selectedCrop, setSelectedCrop, selectedMandiId, setSelectedMandiId } = useApp();
  const [horizon, setHorizon] = useState<7 | 14>(14);
  const [showBaseline, setShowBaseline] = useState(true);
  const [whyOpen, setWhyOpen] = useState(false);

  const mandi = MANDIS.find((m) => m.id === selectedMandiId) ?? MANDIS[0];
  const visibleData =
    horizon === 7 ? FORECAST_SERIES_14D.slice(0, 17) : FORECAST_SERIES_14D;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href="/farmer" className="inline-flex items-center gap-1.5 text-xs text-[var(--muted)] hover:text-[var(--lime)]">
            <ArrowLeft className="h-3.5 w-3.5" />
            Bhav Check
          </Link>
          <h1 className="mt-1 font-display text-2xl font-bold">Forecast Studio</h1>
        </div>
        <Link href="/farmer/sell" className="btn-primary text-xs">
          Open Sell Planner
        </Link>
      </div>

      {/* Selector bar */}
      <Card className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Crop"
            value={selectedCrop}
            onChange={(e) => setSelectedCrop(e.target.value as CropId)}
            className="min-h-[44px] rounded-xl border border-[var(--line-strong)] bg-[var(--bg)] px-3 text-sm"
          >
            {CROPS.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name[lang]}
              </option>
            ))}
          </select>
          <select
            aria-label="Mandi"
            value={selectedMandiId}
            onChange={(e) => setSelectedMandiId(e.target.value)}
            className="min-h-[44px] rounded-xl border border-[var(--line-strong)] bg-[var(--bg)] px-3 text-sm"
          >
            {MANDIS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex rounded-xl border border-[var(--line)] bg-[var(--bg)] p-1 text-xs">
            {([7, 14] as const).map((h) => (
              <button
                key={h}
                type="button"
                onClick={() => setHorizon(h)}
                className={`rounded-lg px-3 py-1.5 font-semibold ${
                  horizon === h
                    ? "bg-[var(--lime)] text-[var(--lime-ink)]"
                    : "text-[var(--muted)]"
                }`}
              >
                {h} days
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setShowBaseline((b) => !b)}
            className="btn-secondary !px-3 !py-2 text-xs"
          >
            {showBaseline ? "Baseline: On" : "Baseline: Off"}
          </button>
        </div>
      </Card>

      {/* Full-width Fan Chart */}
      <Card>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg font-semibold">
            {mandi.name} · {horizon}-Day Price Forecast
          </h2>
          <button
            type="button"
            onClick={() => setWhyOpen(true)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--lime)] hover:underline"
          >
            <HelpCircle className="h-3.5 w-3.5" />
            Why this forecast?
          </button>
        </div>
        <FanChart data={visibleData} showBaseline={showBaseline} height={320} />
      </Card>

      {/* Two equal cards: Arrivals forecast & Reliability badge */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Card>
          <div className="flex items-center justify-between">
            <span className="text-xs text-[var(--muted)]">Arrivals Forecast (Supply)</span>
            <Truck className="h-4 w-4 text-[var(--teal)]" />
          </div>
          <p className="mt-2 font-mono-num text-2xl font-bold">
            {formatIndianNumber(mandi.arrivalsTodayQ[selectedCrop])} q
          </p>
          <p className="mt-1 text-xs text-[var(--muted)]">
            Anomaly z-score:{" "}
            <span className="font-mono-num text-[var(--text)]">
              {mandi.arrivalsAnomalyZ[selectedCrop]}σ
            </span>{" "}
            · {mandi.pressureLabel}
          </p>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <span className="text-xs text-[var(--muted)]">Trust Ledger Reliability</span>
            <ShieldCheck className="h-4 w-4 text-[var(--lime)]" />
          </div>
          <div className="mt-2 flex items-center gap-2">
            <Badge tone={mandi.reliability === "High" ? "lime" : "amber"}>
              {mandi.reliability}
            </Badge>
            <span className="font-mono-num text-sm font-semibold">
              8/10 weeks accurate
            </span>
          </div>
          <div className="mt-3 flex items-center justify-between text-xs">
            <span className="text-[var(--muted)]">Updated {mandi.dataFreshness}</span>
            <Link href="/trust" className="font-semibold text-[var(--lime)] hover:underline">
              Open Trust Replay →
            </Link>
          </div>
        </Card>
      </div>

      <Drawer
        open={whyOpen}
        onClose={() => setWhyOpen(false)}
        title="Why this forecast?"
        subtitle="Top SHAP model drivers (explains model output, not causation)"
        footer={
          <Link href={`/farmer/why/${mandi.id}`} className="btn-primary w-full text-xs">
            Open full Why page
          </Link>
        }
      >
        <div className="space-y-3">
          {SHAP_REASONS.map((r) => (
            <div key={r.feature} className="rounded-xl border border-[var(--line)] bg-[var(--bg)] p-3.5">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold">{r.feature}</span>
                <span
                  className={`font-mono-num text-xs font-bold ${
                    r.direction === "up" ? "text-[var(--lime)]" : "text-[var(--coral)]"
                  }`}
                >
                  {r.impactRs > 0 ? `+${formatINR(r.impactRs)}` : formatINR(r.impactRs)}/q
                </span>
              </div>
              <p className="mt-1 text-xs text-[var(--muted)]">{r.explanation[lang]}</p>
            </div>
          ))}
        </div>
      </Drawer>
    </div>
  );
}
