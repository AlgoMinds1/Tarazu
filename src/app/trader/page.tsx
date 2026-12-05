"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Badge, Card } from "@/components/ui/Card";
import { Drawer } from "@/components/ui/Drawer";
import { FanChart } from "@/components/charts/FanChart";
import { useApp } from "@/context/AppContext";
import { FORECAST_SERIES_14D, MANDIS, MandiInfo } from "@/mock/mandis";
import { formatINR, formatIndianNumber } from "@/lib/utils";

export default function TraderDashboardPage() {
  const { selectedCrop } = useApp();
  const [drawerMandi, setDrawerMandi] = useState<MandiInfo | null>(null);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold">Trader Dashboard</h1>
          <p className="text-xs text-[var(--muted)]">
            Procurement signals, arrival pressure, and multi-mandi outlook.
          </p>
        </div>
        <Link href="/trader/procurement" className="btn-primary text-xs">
          Open Procurement Planner
        </Link>
      </div>

      {/* 4 Equal KPI Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Card>
          <span className="text-xs text-[var(--muted)]">Lowest Sourcing Mandi</span>
          <p className="mt-1 font-display text-xl font-bold">Solapur</p>
          <p className="font-mono-num text-xs text-[var(--lime)]">{formatINR(2290)}/q</p>
        </Card>
        <Card>
          <span className="text-xs text-[var(--muted)]">7d Avg Spread</span>
          <p className="mt-1 font-mono-num text-xl font-bold text-[var(--amber)]">+₹390/q</p>
          <p className="text-xs text-[var(--muted)]">Solapur → Pune</p>
        </Card>
        <Card>
          <span className="text-xs text-[var(--muted)]">Total Pilot Arrivals</span>
          <p className="mt-1 font-mono-num text-xl font-bold">59,900 q</p>
          <p className="text-xs text-[var(--teal)]">+8% vs 7d avg</p>
        </Card>
        <Card>
          <span className="text-xs text-[var(--muted)]">Glut Opportunities</span>
          <p className="mt-1 font-mono-num text-xl font-bold text-[var(--coral)]">2 Mandis</p>
          <p className="text-xs text-[var(--muted)]">Solapur, Pune</p>
        </Card>
      </div>

      {/* 2 Equal Fan Chart Cards */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="mb-3 font-display text-base font-semibold">Price Forecast · Lasalgaon</h2>
          <FanChart data={FORECAST_SERIES_14D} height={240} />
        </Card>
        <Card>
          <h2 className="mb-3 font-display text-base font-semibold">Price Forecast · Solapur (Glut)</h2>
          <FanChart data={FORECAST_SERIES_14D} height={240} />
        </Card>
      </div>

      {/* Watchlist Table */}
      <Card>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-base font-semibold">Watched Mandis</h2>
          <Link href="/trader/compare" className="text-xs font-semibold text-[var(--lime)] hover:underline">
            Full Compare →
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--line)] text-[var(--muted)]">
                <th className="py-2.5 pr-4">Mandi</th>
                <th className="py-2.5 pr-4">Modal</th>
                <th className="py-2.5 pr-4">7d Forecast</th>
                <th className="py-2.5 pr-4">Arrivals</th>
                <th className="py-2.5 pr-4">DPI</th>
                <th className="py-2.5">Signal</th>
              </tr>
            </thead>
            <tbody>
              {MANDIS.map((m) => (
                <tr
                  key={m.id}
                  onClick={() => setDrawerMandi(m)}
                  className="cursor-pointer border-b border-[var(--line)] hover:bg-[color-mix(in_srgb,var(--lime)_6%,transparent)] last:border-0"
                >
                  <td className="py-2.5 pr-4 font-semibold text-[var(--text)]">{m.name}</td>
                  <td className="py-2.5 pr-4 font-mono-num">{formatINR(m.latestModalPrice[selectedCrop])}</td>
                  <td className="py-2.5 pr-4 font-mono-num text-[var(--lime)]">{formatINR(m.predicted7dMedian[selectedCrop])}</td>
                  <td className="py-2.5 pr-4 font-mono-num">{formatIndianNumber(m.arrivalsTodayQ[selectedCrop])} q</td>
                  <td className="py-2.5 pr-4 font-mono-num">{m.dpi[selectedCrop]}</td>
                  <td className="py-2.5">
                    <Badge tone={m.pressureLabel === "Supply Glut" ? "lime" : "muted"}>
                      {m.pressureLabel === "Supply Glut" ? "Buy Window" : m.pressureLabel}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Drawer
        open={Boolean(drawerMandi)}
        onClose={() => setDrawerMandi(null)}
        title={drawerMandi?.name ?? ""}
        footer={
          drawerMandi && (
            <Link href={`/farmer/mandi/${drawerMandi.id}`} className="btn-primary w-full text-xs">
              Open Mandi Detail
            </Link>
          )
        }
      >
        {drawerMandi && (
          <p className="text-sm text-[var(--muted)]">
            {drawerMandi.district} · Modal {formatINR(drawerMandi.latestModalPrice[selectedCrop])}/q · Arrival z-score{" "}
            {drawerMandi.arrivalsAnomalyZ[selectedCrop]}σ.
          </p>
        )}
      </Drawer>
    </div>
  );
}
