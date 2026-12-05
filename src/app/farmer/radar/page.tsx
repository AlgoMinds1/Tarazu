"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Radar } from "lucide-react";
import { Badge, Card } from "@/components/ui/Card";
import { Drawer } from "@/components/ui/Drawer";
import { useApp } from "@/context/AppContext";
import { MANDIS, MandiInfo } from "@/mock/mandis";
import { formatIndianNumber } from "@/lib/utils";

const NODE_POS: Record<string, { x: number; y: number }> = {
  lasalgaon: { x: 240, y: 120 },
  pimpalgaon: { x: 175, y: 105 },
  yeola: { x: 300, y: 135 },
  pune: { x: 215, y: 235 },
  solapur: { x: 430, y: 295 },
};

export default function GlutRadarPage() {
  const { selectedCrop } = useApp();
  const [drawerMandi, setDrawerMandi] = useState<MandiInfo | null>(null);

  return (
    <div className="space-y-6">
      <div>
        <Link href="/farmer" className="inline-flex items-center gap-1.5 text-xs text-[var(--muted)] hover:text-[var(--lime)]">
          <ArrowLeft className="h-3.5 w-3.5" /> Bhav Check
        </Link>
        <h1 className="mt-1 font-display text-2xl font-bold">Glut Radar</h1>
        <p className="text-xs text-[var(--muted)]">
          Arrival anomaly detection across nearby Maharashtra mandis. Red nodes indicate +2σ supply gluts.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Map 8 columns */}
        <Card className="lg:col-span-8">
          <div className="mb-3 flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-sm font-semibold">
              <Radar className="h-4 w-4 text-[var(--lime)]" />
              Maharashtra Mandi Arrival Pulse
            </span>
            <Badge tone="coral">2 Glut Clusters</Badge>
          </div>
          <div className="overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--bg)] p-3">
            <svg viewBox="0 0 600 360" className="w-full h-[320px]">
              <path
                d="M110 80 L280 65 L480 120 L510 260 L380 330 L170 310 L90 190 Z"
                fill="var(--surface)"
                stroke="var(--line-strong)"
                strokeWidth="1.5"
              />
              {MANDIS.map((m) => {
                const pos = NODE_POS[m.id] ?? { x: 200, y: 200 };
                const z = m.arrivalsAnomalyZ[selectedCrop];
                const isGlut = z >= 1.8;
                const color = isGlut ? "var(--coral)" : z <= -0.3 ? "var(--lime)" : "var(--teal)";
                return (
                  <g
                    key={m.id}
                    onClick={() => setDrawerMandi(m)}
                    className="cursor-pointer"
                  >
                    <circle cx={pos.x} cy={pos.y} r={isGlut ? 24 : 16} fill={color} fillOpacity="0.16" />
                    <circle cx={pos.x} cy={pos.y} r={7} fill={color} />
                    <text
                      x={pos.x + 12}
                      y={pos.y + 4}
                      fill="var(--text)"
                      fontSize="12"
                      fontWeight="600"
                    >
                      {m.name} ({z > 0 ? `+${z}` : z}σ)
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </Card>

        {/* Cluster list 4 columns */}
        <div className="lg:col-span-4 space-y-3">
          {MANDIS.map((m) => {
            const z = m.arrivalsAnomalyZ[selectedCrop];
            const tone = z >= 1.8 ? "coral" : z <= -0.3 ? "lime" : "muted";
            return (
              <Card key={m.id} interactive onClick={() => setDrawerMandi(m)}>
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-sm font-semibold">{m.name}</h2>
                  <Badge tone={tone}>{z > 0 ? `+${z}` : z}σ</Badge>
                </div>
                <p className="mt-1 text-xs text-[var(--muted)]">
                  {formatIndianNumber(m.arrivalsTodayQ[selectedCrop])} q today · {m.pressureLabel}
                </p>
              </Card>
            );
          })}
        </div>
      </div>

      <Drawer
        open={Boolean(drawerMandi)}
        onClose={() => setDrawerMandi(null)}
        title={drawerMandi?.name ?? ""}
        subtitle="Arrival anomaly & neighbour spillover"
        footer={
          drawerMandi && (
            <Link href={`/farmer/mandi/${drawerMandi.id}`} className="btn-primary w-full text-xs">
              Open Mandi Detail
            </Link>
          )
        }
      >
        {drawerMandi && (
          <div className="space-y-3 text-sm">
            <p>
              Today&apos;s arrivals:{" "}
              <strong className="font-mono-num">{formatIndianNumber(drawerMandi.arrivalsTodayQ[selectedCrop])} q</strong>
            </p>
            <p className="text-xs text-[var(--muted)]">
              Seasonal z-score: {drawerMandi.arrivalsAnomalyZ[selectedCrop]}σ.{" "}
              {drawerMandi.arrivalsAnomalyZ[selectedCrop] >= 1.8
                ? "Heavy arrivals detected — avoid selling immediately unless storage is unavailable."
                : "Arrivals are normal or below seasonal average."}
            </p>
          </div>
        )}
      </Drawer>
    </div>
  );
}
