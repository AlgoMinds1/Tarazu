"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, ChevronRight, Search } from "lucide-react";
import { Badge, Card } from "@/components/ui/Card";
import { Drawer } from "@/components/ui/Drawer";
import { Pager } from "@/components/ui/Pagination";
import { EmptyState } from "@/components/ui/States";
import { useApp } from "@/context/AppContext";
import { MANDIS, MandiInfo } from "@/mock/mandis";
import { formatINR, formatIndianNumber } from "@/lib/utils";

function ExplorerInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { selectedCrop } = useApp();

  const query = searchParams.get("q") ?? "";
  const page = Number(searchParams.get("page") ?? "1") || 1;
  const [drawerMandi, setDrawerMandi] = useState<MandiInfo | null>(null);

  const updateParams = (nextQ: string, nextPage: number) => {
    const params = new URLSearchParams(searchParams.toString());
    if (nextQ) params.set("q", nextQ);
    else params.delete("q");
    params.set("page", String(nextPage));
    router.replace(`/farmer/explorer?${params.toString()}`);
  };

  const filtered = MANDIS.filter(
    (m) =>
      m.name.toLowerCase().includes(query.toLowerCase()) ||
      m.district.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div>
        <Link href="/farmer" className="inline-flex items-center gap-1.5 text-xs text-[var(--muted)] hover:text-[var(--lime)]">
          <ArrowLeft className="h-3.5 w-3.5" /> Bhav Check
        </Link>
        <h1 className="mt-1 font-display text-2xl font-bold">Market Explorer</h1>
      </div>

      <Card className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted)]" />
          <input
            type="search"
            value={query}
            onChange={(e) => updateParams(e.target.value, 1)}
            placeholder="Filter mandi or district (resets to page 1)..."
            className="min-h-[44px] w-full rounded-xl border border-[var(--line-strong)] bg-[var(--bg)] pl-9 pr-3 text-sm"
          />
        </div>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState
          title="No mandis match that search"
          description="Try clearing the search filter to see all Maharashtra pilot mandis."
          action={
            <button type="button" onClick={() => updateParams("", 1)} className="btn-secondary text-xs">
              Reset filter
            </button>
          }
        />
      ) : (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--line)] text-xs text-[var(--muted)]">
                  <th className="py-3 pr-4">Mandi</th>
                  <th className="py-3 pr-4">District</th>
                  <th className="py-3 pr-4">Modal Price</th>
                  <th className="py-3 pr-4">7d Forecast</th>
                  <th className="py-3 pr-4">Arrivals</th>
                  <th className="py-3 pr-4">Pressure</th>
                  <th className="py-3" />
                </tr>
              </thead>
              <tbody>
                {filtered.map((m) => (
                  <tr
                    key={m.id}
                    onClick={() => setDrawerMandi(m)}
                    className="table-row-interactive border-b border-[var(--line)] last:border-0"
                  >
                    <td className="py-3 pl-3 pr-4 font-medium">{m.name}</td>
                    <td className="py-3 pr-4 text-[var(--muted)]">{m.district}</td>
                    <td className="py-3 pr-4 font-mono-num">{formatINR(m.latestModalPrice[selectedCrop])}/q</td>
                    <td className="py-3 pr-4 font-mono-num text-[var(--lime)]">{formatINR(m.predicted7dMedian[selectedCrop])}/q</td>
                    <td className="py-3 pr-4 font-mono-num">{formatIndianNumber(m.arrivalsTodayQ[selectedCrop])} q</td>
                    <td className="py-3 pr-4">
                      <Badge tone={m.pressureLabel === "Demand Pull" ? "lime" : m.pressureLabel === "Supply Glut" ? "coral" : "muted"}>
                        {m.pressureLabel}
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
          <Pager
            page={page}
            totalPages={1}
            onPageChange={(p) => updateParams(query, p)}
            totalItems={filtered.length}
          />
        </Card>
      )}

      <Drawer
        open={Boolean(drawerMandi)}
        onClose={() => setDrawerMandi(null)}
        title={drawerMandi?.name ?? ""}
        footer={
          drawerMandi && (
            <Link href={`/farmer/mandi/${drawerMandi.id}`} className="btn-primary w-full text-xs">
              Open Full Mandi Detail
            </Link>
          )
        }
      >
        {drawerMandi && (
          <p className="text-sm text-[var(--muted)]">
            {drawerMandi.district} · Latest modal {formatINR(drawerMandi.latestModalPrice[selectedCrop])}/q · Freshness {drawerMandi.dataFreshness}.
          </p>
        )}
      </Drawer>
    </div>
  );
}

export default function MarketExplorerPage() {
  return (
    <Suspense fallback={<div className="skeleton h-64 w-full" />}>
      <ExplorerInner />
    </Suspense>
  );
}
