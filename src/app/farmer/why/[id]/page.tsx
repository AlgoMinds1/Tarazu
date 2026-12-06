"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Info } from "lucide-react";
import { Badge, Card } from "@/components/ui/Card";
import { useApp } from "@/context/AppContext";
import { fetchForecast } from "@/lib/api-client";
import { MANDIS, SHAP_REASONS, TRUST_LEDGER_ROWS, type ShapReason } from "@/mock/mandis";
import { formatINR } from "@/lib/utils";

export default function WhyForecastPage() {
  const params = useParams<{ id: string }>();
  const { lang, selectedCrop } = useApp();
  const [tab, setTab] = useState<"local" | "global" | "errors">("local");
  const [reasons, setReasons] = useState<ShapReason[]>(SHAP_REASONS);
  const [modelLabel, setModelLabel] = useState<string | null>(null);
  const [reliability, setReliability] = useState<string | null>(null);
  const [sentence, setSentence] = useState<string | null>(null);
  const mandi = MANDIS.find((m) => m.id === params.id) ?? MANDIS[0];

  useEffect(() => {
    fetchForecast(params.id, selectedCrop, 14)
      .then((res) => {
        if (res.data.shap_reasons?.length) setReasons(res.data.shap_reasons);
        setModelLabel(res.data.model_label ?? null);
        setReliability(res.data.reliability ?? null);
        setSentence(res.data.sentences?.[lang] ?? null);
      })
      .catch(() => {});
  }, [params.id, selectedCrop, lang]);

  return (
    <div className="space-y-6">
      <div>
        <Link href="/farmer/forecast" className="inline-flex items-center gap-1.5 text-xs text-[var(--muted)] hover:text-[var(--lime)]">
          <ArrowLeft className="h-3.5 w-3.5" /> Forecast Studio
        </Link>
        <div className="mt-1 flex flex-wrap items-center gap-2">
          <h1 className="font-display text-2xl font-bold">Why this forecast? · {mandi.name}</h1>
          {modelLabel && <Badge tone="muted">{modelLabel}</Badge>}
          {reliability && (
            <Badge tone={reliability === "high" ? "lime" : reliability === "medium" ? "amber" : "muted"}>
              {reliability} reliability
            </Badge>
          )}
        </div>
        {sentence && <p className="mt-2 text-sm text-[var(--text)]">{sentence}</p>}
        <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-[var(--muted)]">
          <Info className="h-3.5 w-3.5 text-[var(--teal)]" />
          Explains the forecast inputs, not real-world causation.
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
          {reasons.map((r) => (
            <Card key={r.feature} className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-sm">{r.feature}</span>
                <Badge tone={r.direction === "up" ? "lime" : "coral"}>
                  {r.impactRs > 0 ? `+${r.impactRs}` : r.impactRs}
                </Badge>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg)]">
                <div
                  className={`h-full rounded-full ${r.direction === "up" ? "bg-[var(--lime)]" : "bg-[var(--coral)]"}`}
                  style={{ width: `${Math.min(100, Math.abs(r.impactRs) / 2)}%` }}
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
