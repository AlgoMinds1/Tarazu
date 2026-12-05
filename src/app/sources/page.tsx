"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PublicNavbar } from "@/components/layout/PublicNavbar";
import { SampleRibbon } from "@/components/ui/Logo";
import { Card } from "@/components/ui/Card";

const SOURCES = [
  {
    name: "AGMARKNET / CEDA",
    scope: "Daily modal, min, max prices & arrival quantities (normalised to quintals)",
    licence: "Non-commercial, source-attributed (agmarknet.gov.in / CEDA Ashoka Univ.)",
    cadence: "Daily reporting-day ingestion",
  },
  {
    name: "Open-Meteo",
    scope: "Historical ERA5 weather & 16-day forecast matched to mandi coordinates",
    licence: "CC BY 4.0 (Non-commercial, <10,000 calls/day; Weather data by Open-Meteo.com)",
    cadence: "Nightly + 16-day horizon",
  },
  {
    name: "Maharashtra Event & Policy Table",
    scope: "Hand-verified festivals, fasting periods (Shravan, Navratri), export bans/duties",
    licence: "Curated open reference with official gazette links",
    cadence: "Event-driven updates",
  },
];

export default function SourcesPage() {
  return (
    <div className="min-h-[100dvh] bg-[var(--bg)] text-[var(--text)]">
      <SampleRibbon />
      <PublicNavbar />

      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 space-y-6">
        <Link href="/" className="inline-flex items-center gap-1.5 text-xs text-[var(--muted)] hover:text-[var(--lime)]">
          <ArrowLeft className="h-3.5 w-3.5" />
          Landing
        </Link>
        <h1 className="font-display text-3xl font-bold">Data & Sources</h1>
        <p className="text-sm text-[var(--muted)]">
          Missing report ≠ zero arrivals. MandiMind never fabricates or forward-fills missing mandi reports silently.
        </p>

        <Card>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--line)] text-xs text-[var(--muted)]">
                  <th className="py-3 pr-4">Source</th>
                  <th className="py-3 pr-4">Scope</th>
                  <th className="py-3 pr-4">Licence & Attribution</th>
                  <th className="py-3">Cadence</th>
                </tr>
              </thead>
              <tbody>
                {SOURCES.map((s) => (
                  <tr key={s.name} className="border-b border-[var(--line)] last:border-0">
                    <td className="py-3 pr-4 font-semibold text-[var(--lime)]">{s.name}</td>
                    <td className="py-3 pr-4 text-[var(--text)]">{s.scope}</td>
                    <td className="py-3 pr-4 text-xs text-[var(--muted)]">{s.licence}</td>
                    <td className="py-3 text-xs text-[var(--muted)]">{s.cadence}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </main>
    </div>
  );
}
