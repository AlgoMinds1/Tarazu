"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Bell, Plus, Trash2 } from "lucide-react";
import { Badge, Card } from "@/components/ui/Card";
import { Drawer } from "@/components/ui/Drawer";
import { MANDIS } from "@/mock/mandis";

export default function AlertsWatchlistPage() {
  const [tab, setTab] = useState<"watchlist" | "alerts">("alerts");
  const [newOpen, setNewOpen] = useState(false);
  const [alerts, setAlerts] = useState([
    { id: "a1", mandi: "Lasalgaon", rule: "Onion predicted > ₹2,700/q", active: true },
    { id: "a2", mandi: "Solapur", rule: "Arrival anomaly > +2.0σ (Glut)", active: true },
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href="/farmer" className="inline-flex items-center gap-1.5 text-xs text-[var(--muted)] hover:text-[var(--lime)]">
            <ArrowLeft className="h-3.5 w-3.5" /> Bhav Check
          </Link>
          <h1 className="mt-1 font-display text-2xl font-bold">Alerts & Watchlist</h1>
        </div>
        <button type="button" onClick={() => setNewOpen(true)} className="btn-primary text-xs">
          <Plus className="h-4 w-4" /> New alert
        </button>
      </div>

      <div className="flex gap-2">
        {(["alerts", "watchlist"] as const).map((t) => (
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

      {tab === "alerts" ? (
        <div className="space-y-3">
          {alerts.map((a) => (
            <Card key={a.id} className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Bell className="h-4 w-4 text-[var(--lime)]" />
                <div>
                  <p className="font-semibold text-sm">{a.mandi}</p>
                  <p className="text-xs text-[var(--muted)]">{a.rule}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge tone="lime">Active</Badge>
                <button
                  type="button"
                  onClick={() => setAlerts((prev) => prev.filter((x) => x.id !== a.id))}
                  aria-label="Delete alert"
                  className="flex h-10 w-10 items-center justify-center rounded-xl text-[var(--muted)] hover:text-[var(--coral)]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {MANDIS.slice(0, 3).map((m) => (
            <Card key={m.id}>
              <h2 className="font-display font-semibold">{m.name}</h2>
              <p className="text-xs text-[var(--muted)]">{m.district} · {m.pressureLabel}</p>
              <Link href="/farmer/forecast" className="mt-3 inline-block text-xs font-semibold text-[var(--lime)] hover:underline">
                View Forecast →
              </Link>
            </Card>
          ))}
        </div>
      )}

      <Drawer open={newOpen} onClose={() => setNewOpen(false)} title="Create Price or Glut Alert">
        <div className="space-y-4 text-sm">
          <div>
            <label className="text-xs text-[var(--muted)]">Mandi</label>
            <select className="mt-1 w-full rounded-xl border border-[var(--line-strong)] bg-[var(--bg)] px-3 py-2.5">
              {MANDIS.map((m) => (
                <option key={m.id}>{m.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs text-[var(--muted)]">Trigger condition</label>
            <input
              defaultValue="Predicted price > ₹2,800/q"
              className="mt-1 w-full rounded-xl border border-[var(--line-strong)] bg-[var(--bg)] px-3 py-2.5"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              setAlerts((prev) => [
                ...prev,
                { id: `a${Date.now()}`, mandi: "Pimpalgaon Baswant", rule: "Predicted price > ₹2,800/q", active: true },
              ]);
              setNewOpen(false);
            }}
            className="btn-primary w-full"
          >
            Save Alert
          </button>
        </div>
      </Drawer>
    </div>
  );
}
