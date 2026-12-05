"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Badge, Card } from "@/components/ui/Card";
import { Drawer } from "@/components/ui/Drawer";
import { useApp } from "@/context/AppContext";
import { MANDIS, MandiInfo } from "@/mock/mandis";
import { formatINR, formatIndianNumber } from "@/lib/utils";

export default function CompareMandisPage() {
  const { selectedCrop } = useApp();
  const [selectedIds, setSelectedIds] = useState<string[]>(["lasalgaon", "pimpalgaon", "pune", "solapur"]);
  const [drawerMandi, setDrawerMandi] = useState<MandiInfo | null>(null);

  const toggleMandi = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id)
        ? prev.length > 2
          ? prev.filter((x) => x !== id)
          : prev
        : prev.length < 5
        ? [...prev, id]
        : prev
    );
  };

  const items = MANDIS.filter((m) => selectedIds.includes(m.id));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href="/farmer" className="inline-flex items-center gap-1.5 text-xs text-[var(--muted)] hover:text-[var(--lime)]">
            <ArrowLeft className="h-3.5 w-3.5" /> Bhav Check
          </Link>
          <h1 className="mt-1 font-display text-2xl font-bold">Compare Mandis (2 to 5)</h1>
        </div>
        <Link href="/farmer/sell" className="btn-primary text-xs">Open Sell Planner</Link>
      </div>

      <div className="flex flex-wrap gap-2">
        {MANDIS.map((m) => {
          const active = selectedIds.includes(m.id);
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => toggleMandi(m.id)}
              className={`min-h-[40px] rounded-full border px-3.5 py-1.5 text-xs font-medium ${
                active
                  ? "border-[var(--lime)] bg-[color-mix(in_srgb,var(--lime)_14%,transparent)] text-[var(--lime)]"
                  : "border-[var(--line-strong)] bg-[var(--surface)] text-[var(--muted)]"
              }`}
            >
              {m.name}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {items.map((m) => {
          const takeHome =
            m.predicted7dMedian[selectedCrop] -
            m.transportPerQ -
            Math.round((m.predicted7dMedian[selectedCrop] * m.commissionPct) / 100) -
            m.handlingPerQ;
          return (
            <Card key={m.id} interactive onClick={() => setDrawerMandi(m)}>
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-semibold">{m.name}</h2>
                <Badge tone={m.reliability === "High" ? "lime" : "amber"}>{m.reliability}</Badge>
              </div>
              <p className="text-xs text-[var(--muted)]">{m.district} · {m.distanceKm} km</p>

              <div className="mt-4 grid grid-cols-2 gap-3 border-t border-[var(--line)] pt-3 text-xs">
                <div>
                  <span className="text-[var(--muted)]">Latest Modal</span>
                  <p className="font-mono-num text-base font-semibold">{formatINR(m.latestModalPrice[selectedCrop])}/q</p>
                </div>
                <div>
                  <span className="text-[var(--muted)]">7d Predicted</span>
                  <p className="font-mono-num text-base font-semibold text-[var(--lime)]">{formatINR(m.predicted7dMedian[selectedCrop])}/q</p>
                </div>
                <div>
                  <span className="text-[var(--muted)]">Arrivals</span>
                  <p className="font-mono-num font-medium">{formatIndianNumber(m.arrivalsTodayQ[selectedCrop])} q</p>
                </div>
                <div>
                  <span className="text-[var(--muted)]">Est. Take-Home</span>
                  <p className="font-mono-num font-bold text-[var(--lime)]">{formatINR(takeHome)}/q</p>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <Drawer
        open={Boolean(drawerMandi)}
        onClose={() => setDrawerMandi(null)}
        title={drawerMandi?.name ?? ""}
        subtitle={drawerMandi ? `${drawerMandi.district} · ${drawerMandi.distanceKm} km` : ""}
        footer={
          drawerMandi && (
            <Link href={`/farmer/mandi/${drawerMandi.id}`} className="btn-primary w-full text-xs">
              Open Mandi Detail Page
            </Link>
          )
        }
      >
        {drawerMandi && (
          <div className="space-y-3 text-sm">
            <p className="text-[var(--muted)]">
              Pressure status: <strong className="text-[var(--text)]">{drawerMandi.pressureLabel}</strong>
            </p>
            <p className="text-[var(--muted)]">
              Demand Pressure Index (DPI): <strong className="font-mono-num text-[var(--teal)]">{drawerMandi.dpi[selectedCrop]}</strong>
            </p>
            <p className="text-xs text-[var(--muted)]">Data reported: {drawerMandi.dataFreshness}</p>
          </div>
        )}
      </Drawer>
    </div>
  );
}
