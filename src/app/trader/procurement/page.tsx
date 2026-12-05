"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Badge, Card } from "@/components/ui/Card";
import { formatINR } from "@/lib/utils";

export default function ProcurementPlannerPage() {
  const [volumeTons, setVolumeTons] = useState(25);
  const q = volumeTons * 10;

  const scenarios = [
    {
      title: "Buy Now (Spot)",
      badge: "Recommended in Demand Pull",
      tone: "lime" as const,
      avgPrice: 2450,
      note: "Locks current Lasalgaon modal price before projected 7d +13% climb.",
    },
    {
      title: "Stage Over 5 Days",
      badge: "Balanced Risk",
      tone: "teal" as const,
      avgPrice: 2560,
      note: "Splits 5 lots across Lasalgaon & Solapur to smooth daily arrival volatility.",
    },
    {
      title: "Wait 7 Days",
      badge: "Higher Price Risk",
      tone: "amber" as const,
      avgPrice: 2780,
      note: "Exposed to wedding-season demand pull; interval upper bound reaches ₹2,980/q.",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <Link href="/trader" className="inline-flex items-center gap-1.5 text-xs text-[var(--muted)] hover:text-[var(--lime)]">
          <ArrowLeft className="h-3.5 w-3.5" /> Trader Dashboard
        </Link>
        <h1 className="mt-1 font-display text-2xl font-bold">Procurement Planner</h1>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-4 space-y-4 h-fit">
          <h2 className="font-display text-base font-semibold">Target Volume</h2>
          <div>
            <label className="text-xs text-[var(--muted)]">Metric Tonnes (1 MT = 10 q)</label>
            <input
              type="number"
              min={1}
              value={volumeTons}
              onChange={(e) => setVolumeTons(Math.max(1, Number(e.target.value)))}
              className="mt-1.5 w-full rounded-xl border border-[var(--line-strong)] bg-[var(--bg)] px-3.5 py-2.5 font-mono-num"
            />
            <p className="mt-1 text-xs text-[var(--muted)]">Normalised: {q} quintals</p>
          </div>
        </Card>

        <div className="lg:col-span-8 grid grid-cols-1 gap-4 md:grid-cols-3">
          {scenarios.map((s) => (
            <Card key={s.title} className="flex flex-col justify-between">
              <div>
                <Badge tone={s.tone}>{s.badge}</Badge>
                <h3 className="mt-3 font-display text-lg font-bold">{s.title}</h3>
                <p className="mt-2 font-mono-num text-2xl font-bold text-[var(--lime)]">
                  {formatINR(s.avgPrice)}/q
                </p>
                <p className="mt-1 font-mono-num text-xs text-[var(--muted)]">
                  Est. total: {formatINR(s.avgPrice * q)}
                </p>
                <p className="mt-3 text-xs text-[var(--muted)]">{s.note}</p>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
