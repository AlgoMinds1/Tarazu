"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Info } from "lucide-react";
import { Badge, Card } from "@/components/ui/Card";
import { useApp } from "@/context/AppContext";
import { MANDIS, SHAP_REASONS, TRUST_LEDGER_ROWS } from "@/mock/mandis";
import { formatINR } from "@/lib/utils";

export default function WhyForecastPage() {
  const params = useParams<{ id: string }>();
  const { lang } = useApp();
  const [tab, setTab] = useState<"local" | "global" | "errors">("local");
  const mandi = MANDIS.find((m) => m.id === params.id) ?? MANDIS[0];

  return (
    <div className="space-y-6">
      <div>
        <Link href="/farmer/forecast" className="inline-flex items-center gap-1.5 text-xs text-[var(--muted)] hover:text-[var(--lime)]">
          <ArrowLeft className="h-3.5 w-3.5" /> Forecast Studio
        </Link>
        <h1 className="mt-1 font-display text-2xl font-bold">Why this forecast? · {mandi.name}</h1>
        <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-[var(--muted)]">
          <Info className="h-3.5 w-3.5 text-[var(--teal)]" />
          SHAP explains what moved the LightGBM model output, not real-world causation.
        </p>
      </div>

      <div className="flex gap-2">
        {(["local", "global", "errors"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`min-h-[44px] rounded-xl px-4 text-sm font-medium capitalize ${
              tab === t ? "bg-[var(--lime)] text-[var(--lime-ink)]" : "border border-[var(--line)] bg-[var(--surface)] text-[var(--muted)]"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === "local" && (
        <div className="space-y-3">
          {SHAP_REASONS.map((r) => (
            <Card key={r.feature} className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-sm">{r.feature}</span>
                <Badge tone={r.direction === "up" ? "lime" : "coral"}>
                  {r.impactRs > 0 ? `+${formatINR(r.impactRs)}` : formatINR(r.impactRs)}/q
                </Badge>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg)]">
                <div
                  className={`h-full rounded-full ${r.direction === "up" ? "bg-[var(--lime)]" : "bg-[var(--coral)]"}`}
                  style={{ width: `${Math.min(100, Math.abs(r.impactRs) / 1.6)}%` }}
                />
              </div>
              <p className="text-xs text-[var(--muted)]">{r.explanation[lang]}</p>
            </Card>
          ))}
        </div>
      )}

      {tab === "global" && (
        <Card className="space-y-3">
          <h2 className="font-display text-base font-semibold">Global Feature Importance (7d Onion)</h2>
          {[
            { name: "Lag Modal Price (t-1, t-7)", pct: 42 },
            { name: "Rolling 7d Arrivals & Neighbour Arrivals", pct: 26 },
            { name: "Festival / Policy Calendar Dummies", pct: 16 },
            { name: "Open-Meteo Rainfall & Temp Anomalies", pct: 10 },
            { name: "Days Since Last Report", pct: 6 },
          ].map((g) => (
            <div key={g.name} className="space-y-1 text-xs">
              <div className="flex justify-between">
                <span>{g.name}</span>
                <span className="font-mono-num text-[var(--lime)]">{g.pct}%</span>
              </div>
              <div className="h-2 rounded-full bg-[var(--bg)]">
                <div className="h-full rounded-full bg-[var(--teal)]" style={{ width: `${g.pct}%` }} />
              </div>
            </div>
          ))}
        </Card>
      )}

      {tab === "errors" && (
        <Card className="space-y-3">
          <h2 className="font-display text-base font-semibold">Past Misses & Baseline Comparisons</h2>
          {TRUST_LEDGER_ROWS.slice(0, 4).map((r) => (
            <div key={r.id} className="flex items-center justify-between border-b border-[var(--line)] pb-2 text-xs last:border-0">
              <span>{r.mandi} ({r.weekOf})</span>
              <span className="font-mono-num">Error: {r.errorPct}% · {r.status}</span>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}
