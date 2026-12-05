"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PublicNavbar } from "@/components/layout/PublicNavbar";
import { SampleRibbon } from "@/components/ui/Logo";
import { Card } from "@/components/ui/Card";

export default function AboutPage() {
  return (
    <div className="min-h-[100dvh] bg-[var(--bg)] text-[var(--text)]">
      <SampleRibbon />
      <PublicNavbar />

      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 space-y-6">
        <Link href="/" className="inline-flex items-center gap-1.5 text-xs text-[var(--muted)] hover:text-[var(--lime)]">
          <ArrowLeft className="h-3.5 w-3.5" />
          Landing
        </Link>
        <h1 className="font-display text-3xl font-bold">About MandiMind (AGT35005)</h1>
        <Card className="space-y-3 text-sm text-[var(--muted)] leading-relaxed">
          <p className="text-[var(--text)] font-medium">
            Built for problem statement AGT35005: AI Demand Forecasting for Local Markets.
          </p>
          <p>
            MandiMind combines price & arrival time-series forecasting, Maharashtra festival & policy calendars, Open-Meteo weather forecasts, and the Demand Pressure Index (DPI) into a 10-second voice-first decision tool.
          </p>
          <p>
            Every forecast is benchmarked against naive and seasonal-naive baselines on rolling chronological splits, with SHAP explanations clarifying model drivers—not real-world causation.
          </p>
        </Card>
      </main>
    </div>
  );
}
