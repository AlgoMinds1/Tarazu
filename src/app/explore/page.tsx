"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { PublicNavbar } from "@/components/layout/PublicNavbar";
import { SampleRibbon } from "@/components/ui/Logo";
import { Badge, Card } from "@/components/ui/Card";
import { FanChart } from "@/components/charts/FanChart";
import { FORECAST_SERIES_14D, MANDIS } from "@/mock/mandis";
import { formatINR } from "@/lib/utils";

export default function ExplorePage() {
  return (
    <div className="min-h-[100dvh] bg-[var(--bg)] text-[var(--text)]">
      <SampleRibbon />
      <PublicNavbar />

      <main className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link href="/" className="inline-flex items-center gap-1.5 text-xs text-[var(--muted)] hover:text-[var(--lime)]">
              <ArrowLeft className="h-3.5 w-3.5" />
              Landing
            </Link>
            <h1 className="mt-2 font-display text-3xl font-bold">Public Sample Dashboard</h1>
            <p className="mt-1 text-sm text-[var(--muted)]">
              Read-only preview of Maharashtra Onion, Tomato, and Potato market signals.
            </p>
          </div>
          <Link href="/farmer/signup" className="btn-primary text-xs">
            Create Farmer Account
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {MANDIS.slice(0, 4).map((m) => (
            <Card key={m.id}>
              <div className="flex items-center justify-between">
                <span className="font-display font-semibold">{m.name}</span>
                <Badge tone={m.pressureLabel === "Demand Pull" ? "lime" : m.pressureLabel === "Supply Glut" ? "coral" : "muted"}>
                  {m.pressureLabel}
                </Badge>
              </div>
              <p className="mt-3 font-mono-num text-2xl font-bold text-[var(--text)]">
                {formatINR(m.latestModalPrice.onion)}
                <span className="text-xs font-normal text-[var(--muted)]">/q</span>
              </p>
              <p className="mt-1 text-xs text-[var(--lime)]">
                7d Forecast: {formatINR(m.predicted7dMedian.onion)}/q
              </p>
              <p className="mt-2 text-[11px] text-[var(--muted)]">
                DPI: {m.dpi.onion > 0 ? `+${m.dpi.onion}` : m.dpi.onion} · {m.dataFreshness}
              </p>
            </Card>
          ))}
        </div>

        <Card>
          <h2 className="mb-3 font-display text-lg font-bold">Lasalgaon Onion · 14-Day Forecast</h2>
          <FanChart data={FORECAST_SERIES_14D} />
        </Card>
      </main>
    </div>
  );
}
