"use client";
import React, { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowLeft, Radar } from "lucide-react";
import { Badge, Card } from "@/components/ui/Card";
import { Drawer } from "@/components/ui/Drawer";
import { useApp } from "@/context/AppContext";
import { MANDIS } from "@/mock/mandis";
import { formatIndianNumber } from "@/lib/utils";

const MandiPulseMap = dynamic(() => import("@/components/map/MandiPulseMap"), {
    ssr: false,
    loading: () => (
        <div className="flex h-[340px] w-full items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--bg)] text-xs text-[var(--muted)]">
            Loading Maharashtra map…
        </div>
    ),
});

export default function GlutRadarPage() {
    const { selectedCrop } = useApp();
    const [drawerMandi, setDrawerMandi] = useState(null);
    const glutCount = MANDIS.filter((m) => (m.arrivalsAnomalyZ[selectedCrop] ?? 0) >= 1.8).length;
    return (<div className="space-y-6">
      <div>
        <Link href="/farmer" className="inline-flex items-center gap-1.5 text-xs text-[var(--muted)] hover:text-[var(--lime)]">
          <ArrowLeft className="h-3.5 w-3.5"/> Bhav Check
        </Link>
        <h1 className="mt-1 font-display text-2xl font-bold">Glut Radar</h1>
        <p className="text-xs text-[var(--muted)]">
          See which nearby Maharashtra mandis are overcrowded today. Red dots mean heavy supply where prices may dip.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Map 8 columns */}
        <Card className="lg:col-span-8">
          <div className="mb-3 flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-sm font-semibold">
              <Radar className="h-4 w-4 text-[var(--lime)]"/>
              Nearby Mandi Supply Map
            </span>
            <Badge tone={glutCount > 0 ? "coral" : "lime"}>
              {glutCount > 0
            ? `${glutCount} Overcrowded ${glutCount === 1 ? "Mandi" : "Mandis"}`
            : "Normal Supply"}
            </Badge>
          </div>
          <MandiPulseMap mandis={MANDIS} selectedCrop={selectedCrop} onSelectMandi={setDrawerMandi}/>
        </Card>

        {/* Cluster list 4 columns */}
        <div className="lg:col-span-4 space-y-3">
          {MANDIS.map((m) => {
            const z = m.arrivalsAnomalyZ[selectedCrop];
            const tone = z >= 1.8 ? "coral" : z <= -0.3 ? "lime" : "muted";
            const statusText = z >= 1.8 ? "Heavy Supply" : z <= -0.3 ? "Low Supply" : "Normal";
            return (<Card key={m.id} interactive onClick={() => setDrawerMandi(m)}>
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-sm font-semibold">{m.name}</h2>
                  <Badge tone={tone}>{statusText}</Badge>
                </div>
                <p className="mt-1 text-xs text-[var(--muted)]">
                  {formatIndianNumber(m.arrivalsTodayQ[selectedCrop])} q arrived today · {m.pressureLabel}
                </p>
              </Card>);
        })}
        </div>
      </div>

      <Drawer open={Boolean(drawerMandi)} onClose={() => setDrawerMandi(null)} title={drawerMandi?.name ?? ""} subtitle="Today's mandi supply & selling tip" footer={drawerMandi && (<Link href={`/farmer/mandi/${drawerMandi.id}`} className="btn-primary w-full text-xs">
              Open Mandi Detail
            </Link>)}>
        {drawerMandi && (<div className="space-y-3 text-sm">
            <p>
              Today&apos;s arrivals:{" "}
              <strong className="font-mono-num">{formatIndianNumber(drawerMandi.arrivalsTodayQ[selectedCrop])} q</strong>
            </p>
            <p className="text-xs text-[var(--muted)]">
              {drawerMandi.arrivalsAnomalyZ[selectedCrop] >= 1.8
                ? "Too much stock has arrived today — prices may drop, so wait to sell if you have storage."
                : "Arrivals are normal or light today — steady conditions to sell."}
            </p>
          </div>)}
      </Drawer>
    </div>);
}
