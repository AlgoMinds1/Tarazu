"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, Download } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { useApp } from "@/context/AppContext";
import { MANDIS } from "@/mock/mandis";
import { formatINR, formatIndianNumber } from "@/lib/utils";

export default function TraderComparePage() {
  const { selectedCrop } = useApp();

  const exportCsv = () => {
    const header = "Mandi,District,Modal_INR_q,Forecast_7d_INR_q,Arrivals_q,DPI\n";
    const rows = MANDIS.map(
      (m) =>
        `${m.name},${m.district},${m.latestModalPrice[selectedCrop]},${m.predicted7dMedian[selectedCrop]},${m.arrivalsTodayQ[selectedCrop]},${m.dpi[selectedCrop]}`
    ).join("\n");
    const blob = new Blob([header + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `mandimind-${selectedCrop}-compare.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href="/trader" className="inline-flex items-center gap-1.5 text-xs text-[var(--muted)] hover:text-[var(--lime)]">
            <ArrowLeft className="h-3.5 w-3.5" /> Trader Dashboard
          </Link>
          <h1 className="mt-1 font-display text-2xl font-bold">Compare Mandis (Table)</h1>
        </div>
        <button type="button" onClick={exportCsv} className="btn-secondary text-xs">
          <Download className="h-3.5 w-3.5" /> Export CSV
        </button>
      </div>

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--line)] text-[var(--muted)]">
                <th className="py-3 pr-4">Mandi</th>
                <th className="py-3 pr-4">District</th>
                <th className="py-3 pr-4">Modal</th>
                <th className="py-3 pr-4">7d Lower–Upper</th>
                <th className="py-3 pr-4">Arrivals</th>
                <th className="py-3">DPI</th>
              </tr>
            </thead>
            <tbody>
              {MANDIS.map((m) => (
                <tr key={m.id} className="border-b border-[var(--line)] last:border-0">
                  <td className="py-3 pr-4 font-semibold">{m.name}</td>
                  <td className="py-3 pr-4 text-[var(--muted)]">{m.district}</td>
                  <td className="py-3 pr-4 font-mono-num">{formatINR(m.latestModalPrice[selectedCrop])}</td>
                  <td className="py-3 pr-4 font-mono-num text-[var(--lime)]">
                    {formatINR(m.predicted7dLower[selectedCrop])} – {formatINR(m.predicted7dUpper[selectedCrop])}
                  </td>
                  <td className="py-3 pr-4 font-mono-num">{formatIndianNumber(m.arrivalsTodayQ[selectedCrop])} q</td>
                  <td className="py-3 font-mono-num">{m.dpi[selectedCrop]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
