"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, HelpCircle, TrendingUp } from "lucide-react";
import { Badge, Card } from "@/components/ui/Card";
import { FanChart } from "@/components/charts/FanChart";
import { useApp } from "@/context/AppContext";
import { fetchForecast, fetchMandis } from "@/lib/api-client";
import { CROPS, FORECAST_SERIES_14D, MANDIS, type CropId, type ForecastPoint, type MandiInfo } from "@/mock/mandis";
import { formatINR, formatIndianNumber } from "@/lib/utils";

export default function FarmerDashboardPage() {
  const { lang, t, selectedMandiId, selectedCrop, setSelectedCrop } = useApp();
  const [mandis, setMandis] = useState<MandiInfo[]>(MANDIS);
  const [series, setSeries] = useState<ForecastPoint[]>(FORECAST_SERIES_14D);

  useEffect(() => {
    fetchMandis({ crop: selectedCrop, limit: 20 })
      .then((res) => {
        if (res.data.items.length > 0) setMandis(res.data.items);
      })
      .catch(() => {});
  }, [selectedCrop]);

  useEffect(() => {
    fetchForecast(selectedMandiId, selectedCrop, 14)
      .then((res) => {
        setSeries(res.data.series ?? []);
      })
      .catch(() => {});
  }, [selectedMandiId, selectedCrop]);

  const mandi = mandis.find((m) => m.id === selectedMandiId) ?? mandis[0];
  const crop = CROPS.find((c) => c.id === selectedCrop) ?? CROPS[0];
  const primaryVariety = mandi.primaryVariety?.[selectedCrop] ?? null;
  const cropLabel = primaryVariety ? `${crop.name[lang]} (${primaryVariety})` : crop.name[lang];
  const latestModal = mandi.latestModalPrice?.[selectedCrop] ?? null;
  const latestArrivals = mandi.arrivalsTodayQ?.[selectedCrop] ?? null;
  const isEligible = mandi.eligible !== false && latestModal !== null && latestModal > 0;
  const predictedMedian = mandi.predicted7dMedian?.[selectedCrop] ?? null;
  const dpiVal = mandi.dpi?.[selectedCrop] ?? null;
  const hasForecast = series.some((p) => p.median !== undefined && p.median !== null);

  const eligibleMandis = mandis.filter((m) => m.eligible !== false && (m.latestModalPrice?.[selectedCrop] ?? 0) > 0);
  const sameVarietyMandis = primaryVariety
    ? eligibleMandis.filter((m) => m.primaryVariety?.[selectedCrop] === primaryVariety)
    : eligibleMandis;
  const comparePool = sameVarietyMandis.length > 0 ? sameVarietyMandis : eligibleMandis.length > 0 ? eligibleMandis : mandis;
  const bestMandi = [...comparePool].sort(
    (a, b) =>
      (b.latestModalPrice?.[selectedCrop] ?? 0) -
      (a.latestModalPrice?.[selectedCrop] ?? 0)
  )[0];
  const bestVariety = bestMandi?.primaryVariety?.[selectedCrop] ?? primaryVariety;
  const priceDiff =
    predictedMedian !== null && latestModal !== null ? predictedMedian - latestModal : null;

  return (
    <div className="space-y-6">
      {/* Main Dashboard Overview (Simple & Farmer-Friendly) */}
      <Card raised className="p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-[var(--text)]">
              {t.farmerDash.greeting}
            </h1>
            <p className="mt-1 text-sm text-[var(--muted)]">
              {t.farmerDash.subtitle} ({cropLabel} · {mandi.name})
            </p>
          </div>
          <div
            className="flex flex-wrap items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--surface)] p-1"
            role="group"
            aria-label="Select crop"
          >
            {CROPS.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelectedCrop(c.id as CropId)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                  selectedCrop === c.id
                    ? "bg-[var(--lime)] text-[var(--lime-ink)] shadow-sm"
                    : "text-[var(--muted)] hover:text-[var(--text)]"
                }`}
              >
                {c.name[lang]}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* 4 Simple Farmer KPI Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Card>
          <span className="text-xs text-[var(--muted)]">{t.farmerDash.todayRate} ({mandi.name})</span>
          <p className="mt-1 font-mono-num text-2xl font-bold text-[var(--text)]">
            {isEligible
              ? `${formatINR(latestModal!)}${t.common.perQuintal}`
              : "Not enough data"}
          </p>
          <p className="mt-0.5 text-xs text-[var(--muted)]">
            {cropLabel}{mandi.dataFreshness ? ` · ${mandi.dataFreshness}` : ""}
          </p>
        </Card>
        <Card>
          <span className="text-xs text-[var(--muted)]">{t.farmerDash.expected7d}</span>
          <p className="mt-1 font-mono-num text-2xl font-bold text-[var(--lime)]">
            {isEligible && predictedMedian !== null
              ? `${formatINR(predictedMedian)}${t.common.perQuintal}`
              : "—"}
          </p>
          <p className="mt-0.5 text-xs text-[var(--lime)]">
            {!isEligible
              ? `Try ${bestMandi.name}`
              : priceDiff === null
              ? "Models pending (Phase 4)"
              : `${priceDiff >= 0 ? "+" : ""}${formatINR(priceDiff)}${t.common.perQuintal} ${
                  priceDiff >= 0 ? t.farmerDash.rising : t.farmerDash.softening
                }${mandi.model_label ? ` · ${mandi.model_label}` : ""}`}
          </p>
        </Card>
        <Card>
          <span className="text-xs text-[var(--muted)]">{t.farmerDash.bestNearby}</span>
          <p className="mt-1 font-display text-xl font-bold text-[var(--text)] truncate">
            {bestMandi.name}
          </p>
          <p className="mt-0.5 font-mono-num text-xs text-[var(--teal)]">
            {bestMandi.latestModalPrice?.[selectedCrop] != null
              ? `${formatINR(bestMandi.latestModalPrice[selectedCrop]!)}${t.common.perQuintal}${bestVariety ? ` · ${bestVariety}` : ""}`
              : "Not enough data"}
          </p>
        </Card>
        <Card>
          <span className="text-xs text-[var(--muted)]">{t.farmerDash.marketSupply}</span>
          <p className="mt-1 font-display text-xl font-bold text-[var(--text)]">
            {isEligible ? (mandi.pressureLabel ?? "Live Arrivals") : "Not enough data"}
          </p>
          <p className="mt-0.5 text-xs text-[var(--muted)]">
            {isEligible && latestArrivals !== null
              ? `${formatIndianNumber(latestArrivals)} ${t.farmerDash.arrivedToday}`
              : "—"}
          </p>
        </Card>
      </div>

      {/* Today at your mandi + 14-Day Price Outlook */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-5 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-xs text-[var(--muted)]">
                  {t.farmerDash.todayAt} {mandi.name} · {cropLabel}
                </span>
                <p className="mt-1 font-mono-num text-4xl font-bold text-[var(--text)]">
                  {isEligible ? (
                    <>
                      {formatINR(latestModal!)}
                      <span className="text-base font-normal text-[var(--muted)]">{t.common.perQuintal}</span>
                    </>
                  ) : (
                    <span className="text-2xl text-[var(--muted)]">Not enough data</span>
                  )}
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
                {mandi.pressureLabel ?? (isEligible ? "Live" : "Not eligible")}
              </Badge>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-3 border-t border-[var(--line)] pt-4 text-xs">
              <div>
                <span className="text-[var(--muted)]">{t.farmerDash.forecast7d}</span>
                <p className="mt-0.5 font-mono-num text-sm font-semibold text-[var(--lime)]">
                  {predictedMedian !== null ? `${formatINR(predictedMedian)}${t.common.perQuintal}` : "—"}
                </p>
              </div>
              <div>
                <span className="text-[var(--muted)]">{t.farmerDash.arrivalsToday}</span>
                <p className="mt-0.5 font-mono-num text-sm font-semibold">
                  {latestArrivals !== null ? `${formatIndianNumber(latestArrivals)} ${t.common.quintal}` : "—"}
                </p>
              </div>
              <div>
                <span className="text-[var(--muted)]">{t.farmerDash.dpiDemand}</span>
                <p className="mt-0.5 font-mono-num text-sm font-semibold text-[var(--teal)]">
                  {dpiVal !== null ? (dpiVal > 0 ? `+${dpiVal}` : dpiVal) : "—"}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-[var(--line)] pt-3 text-xs">
            <span className="text-[var(--muted)]">{mandi.dataFreshness ?? "No recent report"}</span>
            <Link
              href="/farmer/forecast"
              className="inline-flex items-center gap-1 font-semibold text-[var(--lime)] hover:underline"
            >
              {t.farmerDash.openForecast} <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </Card>

        <Card className="lg:col-span-7">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-[var(--lime)]" />
              <h2 className="font-display text-base font-semibold">
                {hasForecast ? t.farmerDash.outlook14d : "Recent prices"}
              </h2>
            </div>
            <Link
              href={`/farmer/why/${mandi.id}`}
              className="inline-flex items-center gap-1 text-xs text-[var(--lime)] hover:underline"
            >
              <HelpCircle className="h-3.5 w-3.5" />
              {t.farmerDash.why}
            </Link>
          </div>
          <FanChart data={series} compact />
        </Card>
      </div>
    </div>
  );
}
