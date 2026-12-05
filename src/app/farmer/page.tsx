"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, HelpCircle, TrendingUp } from "lucide-react";
import { BhavCheckWidget } from "@/components/bhav-check/BhavCheckWidget";
import { Badge, Card } from "@/components/ui/Card";
import { FanChart } from "@/components/charts/FanChart";
import { useApp } from "@/context/AppContext";
import { CROPS, FORECAST_SERIES_14D, MANDIS } from "@/mock/mandis";
import { formatINR, formatIndianNumber } from "@/lib/utils";

export default function FarmerHomePage() {
  const { lang, t, selectedMandiId, selectedCrop } = useApp();
  const mandi = MANDIS.find((m) => m.id === selectedMandiId) ?? MANDIS[0];
  const crop = CROPS.find((c) => c.id === selectedCrop) ?? CROPS[0];

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left: Hero Bhav Check */}
      <Card raised className="lg:col-span-6 flex flex-col justify-between">
        <div>
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h1 className="font-display text-2xl font-bold">{t.bhavCheck.title}</h1>
              <p className="text-xs text-[var(--muted)]">{t.bhavCheck.subtitle}</p>
            </div>
            <Badge tone="lime">{mandi.name}</Badge>
          </div>
          <BhavCheckWidget />
        </div>
      </Card>

      {/* Right: Today at your mandi + mini forecast */}
      <div className="lg:col-span-6 space-y-6">
        <Card>
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-xs text-[var(--muted)]">
                Today at {mandi.name} · {crop.name[lang]}
              </span>
              <p className="mt-1 font-mono-num text-4xl font-bold text-[var(--text)]">
                {formatINR(mandi.latestModalPrice[selectedCrop])}
                <span className="text-base font-normal text-[var(--muted)]">/q</span>
              </p>
            </div>
            <Badge
              tone={
                mandi.pressureLabel === "Demand Pull"
                  ? "lime"
                  : mandi.pressureLabel === "Supply Glut"
                  ? "coral"
                  : "muted"
              }
            >
              {mandi.pressureLabel}
            </Badge>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-3 border-t border-[var(--line)] pt-4 text-xs">
            <div>
              <span className="text-[var(--muted)]">7d Forecast</span>
              <p className="mt-0.5 font-mono-num text-sm font-semibold text-[var(--lime)]">
                {formatINR(mandi.predicted7dMedian[selectedCrop])}/q
              </p>
            </div>
            <div>
              <span className="text-[var(--muted)]">Today Arrivals</span>
              <p className="mt-0.5 font-mono-num text-sm font-semibold">
                {formatIndianNumber(mandi.arrivalsTodayQ[selectedCrop])} q
              </p>
            </div>
            <div>
              <span className="text-[var(--muted)]">DPI (Demand)</span>
              <p className="mt-0.5 font-mono-num text-sm font-semibold text-[var(--teal)]">
                {mandi.dpi[selectedCrop] > 0
                  ? `+${mandi.dpi[selectedCrop]}`
                  : mandi.dpi[selectedCrop]}
              </p>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-[var(--line)] pt-3 text-xs">
            <span className="text-[var(--muted)]">{mandi.dataFreshness}</span>
            <Link
              href="/farmer/forecast"
              className="inline-flex items-center gap-1 font-semibold text-[var(--lime)] hover:underline"
            >
              Open Forecast Studio <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </Card>

        <Card>
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-[var(--lime)]" />
              <h2 className="font-display text-base font-semibold">14-Day Price Outlook</h2>
            </div>
            <Link
              href={`/farmer/why/${mandi.id}`}
              className="inline-flex items-center gap-1 text-xs text-[var(--lime)] hover:underline"
            >
              <HelpCircle className="h-3.5 w-3.5" />
              Why?
            </Link>
          </div>
          <FanChart data={FORECAST_SERIES_14D} height={210} />
        </Card>
      </div>
    </div>
  );
}
