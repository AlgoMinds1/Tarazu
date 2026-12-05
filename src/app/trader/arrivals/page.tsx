"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Badge, Card } from "@/components/ui/Card";
import { MANDIS } from "@/mock/mandis";
import { useApp } from "@/context/AppContext";
import { formatIndianNumber } from "@/lib/utils";

export default function ArrivalsDeskPage() {
  const { selectedCrop } = useApp();

  return (
    <div className="space-y-6">
      <div>
        <Link href="/trader" className="inline-flex items-center gap-1.5 text-xs text-[var(--muted)] hover:text-[var(--lime)]">
          <ArrowLeft className="h-3.5 w-3.5" /> Trader Dashboard
        </Link>
        <h1 className="mt-1 font-display text-2xl font-bold">Arrivals Desk</h1>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-8">
          <h2 className="font-display text-base font-semibold">7-Day Arrival Volume by Mandi</h2>
          <div className="mt-4 space-y-3">
            {MANDIS.map((m) => {
              const q = m.arrivalsTodayQ[selectedCrop];
              return (
                <div key={m.id} className="space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="font-medium">{m.name}</span>
                    <span className="font-mono-num">{formatIndianNumber(q)} q</span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg)]">
                    <div
                      className="h-full rounded-full bg-[var(--teal)]"
                      style={{ width: `${Math.min(100, (q / 20000) * 100)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <Card className="lg:col-span-4 space-y-3">
          <h2 className="font-display text-base font-semibold">Anomaly Summary</h2>
          {MANDIS.filter((m) => Math.abs(m.arrivalsAnomalyZ[selectedCrop]) >= 0.5).map((m) => (
            <div key={m.id} className="rounded-xl border border-[var(--line)] bg-[var(--bg)] p-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-semibold">{m.name}</span>
                <Badge tone={m.arrivalsAnomalyZ[selectedCrop] > 1.5 ? "coral" : "lime"}>
                  {m.arrivalsAnomalyZ[selectedCrop]}σ
                </Badge>
              </div>
              <p className="mt-1 text-[var(--muted)]">{m.pressureLabel}</p>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}
