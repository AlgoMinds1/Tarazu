"use client";

import React from "react";
import Link from "next/link";
import { Badge, Card } from "@/components/ui/Card";

const JOBS = [
  { id: "j1", job: "AGMARKNET / CEDA Daily Sync", status: "Success", duration: "14s", time: "04:00 IST" },
  { id: "j2", job: "Open-Meteo 16d Coordinate Pull", status: "Success", duration: "6s", time: "04:05 IST" },
  { id: "j3", job: "Nightly LightGBM + Conformal Precompute", status: "Success", duration: "31s", time: "04:10 IST" },
  { id: "j4", job: "Trust Ledger Scoring Job", status: "Success", duration: "4s", time: "04:15 IST" },
];

export default function AdminOverviewPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold">Admin Data Health Overview</h1>
          <p className="text-xs text-[var(--muted)]">Operational console for ingestion, quality, models, drift, and users.</p>
        </div>
        <Link href="/admin/models" className="btn-secondary text-xs">Manage Models</Link>
      </div>

      {/* 4 Equal KPI Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Card>
          <span className="text-xs text-[var(--muted)]">Last Ingestion</span>
          <p className="mt-1 font-mono-num text-xl font-bold text-[var(--lime)]">4 Dec · 04:00</p>
        </Card>
        <Card>
          <span className="text-xs text-[var(--muted)]">Missing Data</span>
          <p className="mt-1 font-mono-num text-xl font-bold text-[var(--amber)]">1 Mandi</p>
          <p className="text-xs text-[var(--muted)]">Yeola (5d stale)</p>
        </Card>
        <Card>
          <span className="text-xs text-[var(--muted)]">Active Model</span>
          <p className="mt-1 font-mono-num text-xl font-bold">lgbm-v0.1-mock</p>
        </Card>
        <Card>
          <span className="text-xs text-[var(--muted)]">PSI / KS Drift</span>
          <p className="mt-1 font-mono-num text-xl font-bold text-[var(--teal)]">0.08 (Low)</p>
        </Card>
      </div>

      <Card>
        <h2 className="mb-3 font-display text-base font-semibold">Recent Nightly Jobs</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--line)] text-[var(--muted)]">
                <th className="py-2.5 pr-4">Job</th>
                <th className="py-2.5 pr-4">Status</th>
                <th className="py-2.5 pr-4">Duration</th>
                <th className="py-2.5">Ran at</th>
              </tr>
            </thead>
            <tbody>
              {JOBS.map((j) => (
                <tr key={j.id} className="border-b border-[var(--line)] last:border-0">
                  <td className="py-2.5 pr-4 font-medium">{j.job}</td>
                  <td className="py-2.5 pr-4"><Badge tone="lime">{j.status}</Badge></td>
                  <td className="py-2.5 pr-4 font-mono-num">{j.duration}</td>
                  <td className="py-2.5 text-[var(--muted)]">{j.time}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
