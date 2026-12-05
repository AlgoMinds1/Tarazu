"use client";

import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Badge, Card } from "@/components/ui/Card";
import { FanChart } from "@/components/charts/FanChart";
import { useApp } from "@/context/AppContext";
import { FORECAST_SERIES_14D, MANDIS } from "@/mock/mandis";
import { formatINR, formatIndianNumber } from "@/lib/utils";

export default function MandiDetailPage() {
  const params = useParams<{ id: string }>();
  const { selectedCrop } = useApp();
  const mandi = MANDIS.find((m) => m.id === params.id) ?? MANDIS[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href="/farmer/explorer" className="inline-flex items-center gap-1.5 text-xs text-[var(--muted)] hover:text-[var(--lime)]">
            <ArrowLeft className="h-3.5 w-3.5" /> Market Explorer
          </Link>
          <h1 className="mt-1 font-display text-2xl font-bold">{mandi.name}</h1>
          <p className="text-xs text-[var(--muted)]">{mandi.district}, {mandi.state} · {mandi.distanceKm} km</p>
        </div>
        <Badge tone={mandi.reliability === "High" ? "lime" : "amber"}>{mandi.reliability}</Badge>
      </div>

      {/* 4 Equal KPI Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Card>
          <span className="text-xs text-[var(--muted)]">Latest Modal</span>
          <p className="mt-1 font-mono-num text-2xl font-bold">{formatINR(mandi.latestModalPrice[selectedCrop])}/q</p>
        </Card>
        <Card>
          <span className="text-xs text-[var(--muted)]">7d Predicted</span>
          <p className="mt-1 font-mono-num text-2xl font-bold text-[var(--lime)]">{formatINR(mandi.predicted7dMedian[selectedCrop])}/q</p>
        </Card>
        <Card>
          <span className="text-xs text-[var(--muted)]">Today Arrivals</span>
          <p className="mt-1 font-mono-num text-2xl font-bold">{formatIndianNumber(mandi.arrivalsTodayQ[selectedCrop])} q</p>
        </Card>
        <Card>
          <span className="text-xs text-[var(--muted)]">DPI (Demand Proxy)</span>
          <p className="mt-1 font-mono-num text-2xl font-bold text-[var(--teal)]">{mandi.dpi[selectedCrop]}</p>
        </Card>
      </div>

      <Card>
        <h2 className="mb-3 font-display text-lg font-semibold">Price & Interval History</h2>
        <FanChart data={FORECAST_SERIES_14D} />
      </Card>
    </div>
  );
}
