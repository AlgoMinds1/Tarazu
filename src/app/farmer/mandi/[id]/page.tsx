"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Badge, Card } from "@/components/ui/Card";
import { FanChart } from "@/components/charts/FanChart";
import { useApp } from "@/context/AppContext";
import { fetchForecast, fetchMandis } from "@/lib/api-client";
import { FORECAST_SERIES_14D, MANDIS, type ForecastPoint, type MandiInfo } from "@/mock/mandis";
import { formatINR, formatIndianNumber } from "@/lib/utils";

export default function MandiDetailPage() {
  const params = useParams<{ id: string }>();
  const { selectedCrop } = useApp();
  const [mandi, setMandi] = useState<MandiInfo>(
    MANDIS.find((m) => m.id === params.id) ?? MANDIS[0]
  );
  const [series, setSeries] = useState<ForecastPoint[]>(FORECAST_SERIES_14D);

  useEffect(() => {
    fetchMandis({ crop: selectedCrop, limit: 20 })
      .then((res) => {
        const found = res.data.items.find((m) => m.id === params.id);
        if (found) setMandi(found);
      })
      .catch(() => {});
  }, [params.id, selectedCrop]);

  useEffect(() => {
    fetchForecast(params.id, selectedCrop, 14)
      .then((res) => {
        setSeries(res.data.series ?? []);
      })
      .catch(() => {});
  }, [params.id, selectedCrop]);

  const modal = mandi.latestModalPrice?.[selectedCrop] ?? null;
  const pred = mandi.predicted7dMedian?.[selectedCrop] ?? null;
  const arr = mandi.arrivalsTodayQ?.[selectedCrop] ?? null;
  const dpi = mandi.dpi?.[selectedCrop] ?? null;
  const isEligible = mandi.eligible !== false && modal !== null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href="/farmer/explorer" className="inline-flex items-center gap-1.5 text-xs text-[var(--muted)] hover:text-[var(--lime)]">
            <ArrowLeft className="h-3.5 w-3.5" /> Market Explorer
          </Link>
          <h1 className="mt-1 font-display text-2xl font-bold">{mandi.name}</h1>
          <p className="text-xs text-[var(--muted)]">
            {mandi.district}, {mandi.state} · {mandi.distanceKm} km
            {mandi.dataFreshness ? ` · Updated ${mandi.dataFreshness}` : ""}
          </p>
        </div>
        <Badge tone={!isEligible ? "muted" : mandi.reliability === "High" ? "lime" : "amber"}>
          {!isEligible ? "Not enough data" : mandi.reliability ?? "Live Actuals"}
        </Badge>
      </div>

      {/* 4 Equal KPI Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Card>
          <span className="text-xs text-[var(--muted)]">Latest Modal</span>
          <p className="mt-1 font-mono-num text-2xl font-bold">
            {isEligible && modal !== null ? `${formatINR(modal)}/q` : "Not enough data"}
          </p>
        </Card>
        <Card>
          <span className="text-xs text-[var(--muted)]">7d Predicted</span>
          <p className="mt-1 font-mono-num text-2xl font-bold text-[var(--lime)]">
            {isEligible && pred !== null ? `${formatINR(pred)}/q` : "—"}
          </p>
        </Card>
        <Card>
          <span className="text-xs text-[var(--muted)]">Latest Arrivals</span>
          <p className="mt-1 font-mono-num text-2xl font-bold">
            {isEligible && arr !== null ? `${formatIndianNumber(arr)} q` : "—"}
          </p>
        </Card>
        <Card>
          <span className="text-xs text-[var(--muted)]">DPI (Demand Proxy)</span>
          <p className="mt-1 font-mono-num text-2xl font-bold text-[var(--teal)]">
            {isEligible && dpi !== null ? dpi : "—"}
          </p>
        </Card>
      </div>

      <Card>
        <h2 className="mb-3 font-display text-lg font-semibold">Price & Arrivals History</h2>
        {isEligible ? (
          <FanChart data={series} />
        ) : (
          <p className="py-12 text-center text-sm text-[var(--muted)]">
            Not enough data for {mandi.name} · {selectedCrop}.
          </p>
        )}
      </Card>
    </div>
  );
}
