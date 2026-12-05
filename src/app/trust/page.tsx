"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, ChevronRight, ShieldCheck } from "lucide-react";
import { PublicNavbar } from "@/components/layout/PublicNavbar";
import { SampleRibbon } from "@/components/ui/Logo";
import { Badge, Card } from "@/components/ui/Card";
import { Drawer } from "@/components/ui/Drawer";
import { Pager } from "@/components/ui/Pagination";
import { TRUST_LEDGER_ROWS, TrustRow } from "@/mock/mandis";
import { formatINR } from "@/lib/utils";

export default function TrustLedgerPage() {
  const [selected, setSelected] = useState<TrustRow | null>(null);
  const [page, setPage] = useState(1);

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
            <h1 className="mt-2 font-display text-3xl font-bold">Public Trust Ledger</h1>
            <p className="mt-1 text-sm text-[var(--muted)]">
              Every 7-day forecast is scored nightly against AGMARKNET reports. If ML loses to naive baseline, we abstain or fall back.
            </p>
          </div>
          <Badge tone="lime">
            <ShieldCheck className="h-3.5 w-3.5" />
            Abstain rule active
          </Badge>
        </div>

        {/* Three equal stat cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Card>
            <span className="text-xs text-[var(--muted)]">Beat-baseline share</span>
            <p className="mt-2 font-mono-num text-3xl font-bold text-[var(--lime)]">78%</p>
            <p className="mt-1 text-xs text-[var(--muted)]">Rolling 10-week window</p>
          </Card>
          <Card>
            <span className="text-xs text-[var(--muted)]">Calibrated interval coverage</span>
            <p className="mt-2 font-mono-num text-3xl font-bold text-[var(--teal)]">84%</p>
            <p className="mt-1 text-xs text-[var(--muted)]">Target 80% conformal band</p>
          </Card>
          <Card>
            <span className="text-xs text-[var(--muted)]">Forecasts scored</span>
            <p className="mt-2 font-mono-num text-3xl font-bold text-[var(--text)]">142</p>
            <p className="mt-1 text-xs text-[var(--muted)]">Across 5 Maharashtra mandis</p>
          </Card>
        </div>

        <Card>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--line)] text-xs text-[var(--muted)]">
                  <th className="py-3 pr-4">Mandi</th>
                  <th className="py-3 pr-4">Crop</th>
                  <th className="py-3 pr-4">Week of</th>
                  <th className="py-3 pr-4">Predicted (Range)</th>
                  <th className="py-3 pr-4">Actual Modal</th>
                  <th className="py-3 pr-4">Error</th>
                  <th className="py-3 pr-4">Engine</th>
                  <th className="py-3" />
                </tr>
              </thead>
              <tbody>
                {TRUST_LEDGER_ROWS.map((row) => (
                  <tr
                    key={row.id}
                    onClick={() => setSelected(row)}
                    className="table-row-interactive border-b border-[var(--line)] last:border-0"
                  >
                    <td className="py-3 pl-3 pr-4 font-medium text-[var(--text)]">{row.mandi}</td>
                    <td className="py-3 pr-4 text-[var(--muted)]">{row.crop}</td>
                    <td className="py-3 pr-4 text-[var(--muted)]">{row.weekOf}</td>
                    <td className="py-3 pr-4 font-mono-num">
                      {formatINR(row.predictedMedian)}{" "}
                      <span className="text-xs text-[var(--muted)]">
                        ({formatINR(row.predictedRange[0])}–{formatINR(row.predictedRange[1])})
                      </span>
                    </td>
                    <td className="py-3 pr-4 font-mono-num font-semibold">{formatINR(row.actualModal)}</td>
                    <td className="py-3 pr-4 font-mono-num">{row.errorPct}%</td>
                    <td className="py-3 pr-4">
                      <Badge tone={row.beatBaseline ? "lime" : "amber"}>
                        <CheckCircle2 className="h-3 w-3" />
                        {row.status}
                      </Badge>
                    </td>
                    <td className="py-3 text-right">
                      <ChevronRight className="row-chevron inline h-4 w-4 text-[var(--muted)]" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pager page={page} totalPages={1} onPageChange={setPage} totalItems={TRUST_LEDGER_ROWS.length} />
        </Card>
      </main>

      <Drawer
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? `${selected.mandi} · Forecast Replay` : ""}
        subtitle={selected ? `${selected.crop} · Week of ${selected.weekOf}` : ""}
      >
        {selected && (
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-[var(--line)] bg-[var(--bg)] p-3.5">
                <span className="text-xs text-[var(--muted)]">Predicted Median</span>
                <p className="mt-1 font-mono-num text-xl font-bold text-[var(--lime)]">
                  {formatINR(selected.predictedMedian)}/q
                </p>
              </div>
              <div className="rounded-xl border border-[var(--line)] bg-[var(--bg)] p-3.5">
                <span className="text-xs text-[var(--muted)]">Actual AGMARKNET</span>
                <p className="mt-1 font-mono-num text-xl font-bold text-[var(--text)]">
                  {formatINR(selected.actualModal)}/q
                </p>
              </div>
            </div>
            <div className="rounded-xl border border-[var(--line)] bg-[var(--bg)] p-4 space-y-2">
              <p className="text-xs text-[var(--muted)]">Calibrated 80% Interval</p>
              <p className="font-mono-num font-semibold">
                {formatINR(selected.predictedRange[0])} – {formatINR(selected.predictedRange[1])}
              </p>
              <p className="text-xs text-[var(--lime)]">
                {selected.inInterval ? "Actual fell inside conformal interval." : "Actual fell outside interval."}
              </p>
            </div>
            <p className="text-xs text-[var(--muted)]">
              {selected.beatBaseline
                ? "LightGBM beat the seasonal-naive baseline on this horizon."
                : "Model did not beat baseline; Trust Ledger flagged this market for fallback review."}
            </p>
          </div>
        )}
      </Drawer>
    </div>
  );
}
