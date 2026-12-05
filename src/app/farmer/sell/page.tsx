"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Users } from "lucide-react";
import { Badge, Card } from "@/components/ui/Card";
import { Drawer } from "@/components/ui/Drawer";
import { useApp } from "@/context/AppContext";
import { MANDIS, MandiInfo } from "@/mock/mandis";
import { calculateTakeHome } from "@/lib/take-home";
import { formatINR } from "@/lib/utils";

interface SellOption {
  id: string;
  mandi: MandiInfo;
  dayLabel: string;
  waitDays: number;
  grossPerQ: number;
  transportPerQ: number;
  commissionPerQ: number;
  handlingPerQ: number;
  shrinkagePerQ: number;
  holdingPerQ: number;
  netPerQ: number;
}

export default function SellPlannerPage() {
  const { selectedCrop } = useApp();
  const [qty, setQty] = useState(40);
  const [pooling, setPooling] = useState(false);
  const [holdingPerDay, setHoldingPerDay] = useState(8);
  const [selectedOption, setSelectedOption] = useState<SellOption | null>(null);

  const options = useMemo<SellOption[]>(() => {
    const list: SellOption[] = [];
    MANDIS.forEach((m) => {
      [0, 5, 7].forEach((waitDays) => {
        const gross =
          waitDays === 0
            ? m.latestModalPrice[selectedCrop]
            : m.predicted7dMedian[selectedCrop];
        const b = calculateTakeHome({
          grossPerQ: gross,
          transportPerQ: m.transportPerQ,
          commissionPct: m.commissionPct,
          handlingPerQ: m.handlingPerQ,
          shrinkagePct: m.shrinkagePct,
          waitDays,
          holdingPerDay,
          pooled: pooling,
        });
        list.push({
          id: `${m.id}-${waitDays}`,
          mandi: m,
          dayLabel: waitDays === 0 ? "Sell Today" : `Wait ${waitDays} days`,
          waitDays,
          grossPerQ: b.grossPerQ,
          transportPerQ: b.transportPerQ,
          commissionPerQ: b.commissionPerQ,
          handlingPerQ: b.handlingPerQ,
          shrinkagePerQ: b.shrinkagePerQ,
          holdingPerQ: b.holdingPerQ,
          netPerQ: b.netPerQ,
        });
      });
    });
    return list.sort((a, b) => b.netPerQ - a.netPerQ).slice(0, 10);
  }, [selectedCrop, pooling, holdingPerDay]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href="/farmer" className="inline-flex items-center gap-1.5 text-xs text-[var(--muted)] hover:text-[var(--lime)]">
            <ArrowLeft className="h-3.5 w-3.5" />
            Bhav Check
          </Link>
          <h1 className="mt-1 font-display text-2xl font-bold">Sell Planner</h1>
          <p className="text-xs text-[var(--muted)]">
            Ranked (mandi, day) options by net rupees per quintal after editable costs.
          </p>
        </div>
        <Link href="/farmer/compare" className="btn-secondary text-xs">
          Compare Mandis
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Inputs 4 columns */}
        <Card className="lg:col-span-4 space-y-4 h-fit">
          <h2 className="font-display text-base font-semibold">Cost Assumptions</h2>
          <div>
            <label className="text-xs text-[var(--muted)]">Lot Quantity (quintals)</label>
            <input
              type="number"
              min={1}
              value={qty}
              onChange={(e) => setQty(Math.max(1, Number(e.target.value)))}
              className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[var(--line-strong)] bg-[var(--bg)] px-3.5 font-mono-num"
            />
          </div>
          <div>
            <label className="text-xs text-[var(--muted)]">Holding & storage (₹/q/day)</label>
            <input
              type="number"
              min={0}
              value={holdingPerDay}
              onChange={(e) => setHoldingPerDay(Math.max(0, Number(e.target.value)))}
              className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[var(--line-strong)] bg-[var(--bg)] px-3.5 font-mono-num"
            />
          </div>

          <div className="rounded-xl border border-[color-mix(in_srgb,var(--teal)_35%,transparent)] bg-[color-mix(in_srgb,var(--teal)_8%,var(--bg))] p-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-[var(--teal)]" />
                <span className="text-sm font-semibold">Pool with neighbours</span>
              </div>
              <input
                type="checkbox"
                checked={pooling}
                onChange={(e) => setPooling(e.target.checked)}
                aria-label="Pool transport with neighbours"
                className="h-5 w-5 accent-[var(--lime)]"
              />
            </div>
            <p className="mt-1.5 text-[11px] text-[var(--muted)]">
              Simulated in demo: cuts shared truck transport cost by ~35% for full 10-ton loads.
            </p>
          </div>
        </Card>

        {/* Ranked options 8 columns */}
        <div className="lg:col-span-8 space-y-3">
          {options.map((opt, idx) => (
            <Card
              key={opt.id}
              interactive
              onClick={() => setSelectedOption(opt)}
              className="flex flex-wrap items-center justify-between gap-4"
            >
              <div className="flex items-center gap-3.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--surface-raised)] font-mono-num text-xs font-bold text-[var(--lime)]">
                  #{idx + 1}
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-display text-base font-semibold">{opt.mandi.name}</h3>
                    <Badge tone={opt.waitDays === 0 ? "muted" : "lime"}>{opt.dayLabel}</Badge>
                  </div>
                  <p className="text-xs text-[var(--muted)]">
                    {opt.mandi.distanceKm} km · Gross {formatINR(opt.grossPerQ)}/q · {opt.mandi.reliability}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-mono-num text-xl font-bold text-[var(--lime)]">
                  {formatINR(opt.netPerQ)}/q
                </p>
                <p className="font-mono-num text-xs text-[var(--muted)]">
                  Lot net: {formatINR(opt.netPerQ * qty)}
                </p>
              </div>
            </Card>
          ))}
        </div>
      </div>

      <Drawer
        open={Boolean(selectedOption)}
        onClose={() => setSelectedOption(null)}
        title={selectedOption ? `${selectedOption.mandi.name} · ${selectedOption.dayLabel}` : ""}
        subtitle="Per-quintal cost breakdown"
      >
        {selectedOption && (
          <div className="space-y-3 text-sm">
            <div className="flex justify-between border-b border-[var(--line)] pb-2">
              <span className="text-[var(--muted)]">Expected Mandi Price</span>
              <span className="font-mono-num font-semibold">{formatINR(selectedOption.grossPerQ)}/q</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--muted)]">Transport</span>
              <span className="font-mono-num text-[var(--coral)]">-{formatINR(selectedOption.transportPerQ)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--muted)]">Commission ({selectedOption.mandi.commissionPct}%)</span>
              <span className="font-mono-num text-[var(--coral)]">-{formatINR(selectedOption.commissionPerQ)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--muted)]">Handling & Weighing</span>
              <span className="font-mono-num text-[var(--coral)]">-{formatINR(selectedOption.handlingPerQ)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--muted)]">Shrinkage & Holding</span>
              <span className="font-mono-num text-[var(--coral)]">
                -{formatINR(selectedOption.shrinkagePerQ + selectedOption.holdingPerQ)}
              </span>
            </div>
            <div className="flex justify-between border-t border-[var(--line-strong)] pt-3 text-base font-bold">
              <span>Net Take-Home</span>
              <span className="font-mono-num text-[var(--lime)]">{formatINR(selectedOption.netPerQ)}/q</span>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
}
