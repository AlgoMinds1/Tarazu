"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Check } from "lucide-react";
import { Badge, Card } from "@/components/ui/Card";

const TABS = ["ingestion", "quality", "models", "drift", "users"] as const;

export default function AdminTabPage() {
  const params = useParams<{ tab: string }>();
  const activeTab = params.tab ?? "ingestion";
  const [promoted, setPromoted] = useState(false);

  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin" className="inline-flex items-center gap-1.5 text-xs text-[var(--muted)] hover:text-[var(--lime)]">
          <ArrowLeft className="h-3.5 w-3.5" /> Admin Overview
        </Link>
        <h1 className="mt-1 font-display text-2xl font-bold capitalize">Admin · {activeTab}</h1>
      </div>

      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <Link
            key={t}
            href={`/admin/${t}`}
            className={`rounded-xl px-3.5 py-2 text-xs font-medium capitalize ${
              activeTab === t
                ? "bg-[var(--lime)] text-[var(--lime-ink)]"
                : "border border-[var(--line)] bg-[var(--surface)] text-[var(--muted)]"
            }`}
          >
            {t}
          </Link>
        ))}
      </div>

      <Card className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-base font-semibold capitalize">{activeTab} Records (50/page)</h2>
          {activeTab === "models" && (
            <button
              type="button"
              onClick={() => setPromoted(true)}
              className="btn-primary !px-3.5 !py-2 text-xs"
            >
              {promoted ? (
                <>
                  <Check className="h-3.5 w-3.5" /> Promoted to Active
                </>
              ) : (
                "Promote Candidate Model"
              )}
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--line)] text-[var(--muted)]">
                <th className="py-2.5 pr-4">Item</th>
                <th className="py-2.5 pr-4">Metric</th>
                <th className="py-2.5">Status</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-[var(--line)]">
                <td className="py-2.5 pr-4 font-medium">Lasalgaon · Onion (Red)</td>
                <td className="py-2.5 pr-4 font-mono-num">WAPE 5.4% · Coverage 84%</td>
                <td className="py-2.5"><Badge tone="lime">Healthy</Badge></td>
              </tr>
              <tr className="border-b border-[var(--line)]">
                <td className="py-2.5 pr-4 font-medium">Yeola · Onion (Red)</td>
                <td className="py-2.5 pr-4 font-mono-num">5 days since last report</td>
                <td className="py-2.5"><Badge tone="amber">Baseline Fallback</Badge></td>
              </tr>
              <tr>
                <td className="py-2.5 pr-4 font-medium">Solapur · Onion (Red)</td>
                <td className="py-2.5 pr-4 font-mono-num">PSI 0.11 · Arrival +2.48σ</td>
                <td className="py-2.5"><Badge tone="teal">Monitored</Badge></td>
              </tr>
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
