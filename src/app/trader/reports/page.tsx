"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, FileSpreadsheet } from "lucide-react";
import { Badge, Card } from "@/components/ui/Card";

const REPORTS = [
  { id: "r1", title: "Weekly Nashik Onion Procurement Brief", date: "4 Dec 2026", format: "CSV + PDF" },
  { id: "r2", title: "Solapur & Pune Glut Alert Summary", date: "3 Dec 2026", format: "CSV" },
  { id: "r3", title: "November Trust Ledger Accuracy Audit", date: "1 Dec 2026", format: "PDF" },
];

export default function TraderReportsPage() {
  return (
    <div className="space-y-6">
      <div>
        <Link href="/trader" className="inline-flex items-center gap-1.5 text-xs text-[var(--muted)] hover:text-[var(--lime)]">
          <ArrowLeft className="h-3.5 w-3.5" /> Trader Dashboard
        </Link>
        <h1 className="mt-1 font-display text-2xl font-bold">Reports</h1>
      </div>

      <div className="space-y-3">
        {REPORTS.map((r) => (
          <Card key={r.id} className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <FileSpreadsheet className="h-5 w-5 text-[var(--lime)]" />
              <div>
                <p className="font-semibold text-sm">{r.title}</p>
                <p className="text-xs text-[var(--muted)]">{r.date}</p>
              </div>
            </div>
            <Badge tone="muted">{r.format}</Badge>
          </Card>
        ))}
      </div>
    </div>
  );
}
