"use client";

import React from "react";
import { BhavCheckWidget } from "@/components/bhav-check/BhavCheckWidget";
import { Badge, Card } from "@/components/ui/Card";
import { useApp } from "@/context/AppContext";
import { MANDIS } from "@/mock/mandis";

export default function FarmerBhavCheckPage() {
  const { t, selectedMandiId } = useApp();
  const mandi = MANDIS.find((m) => m.id === selectedMandiId) ?? MANDIS[0];

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Card raised className="p-5 sm:p-8">
        <div className="mb-5 flex items-center justify-between border-b border-[var(--line)] pb-4">
          <div>
            <h1 className="font-display text-2xl font-bold">{t.bhavCheck.title}</h1>
            <p className="mt-0.5 text-xs text-[var(--muted)]">{t.bhavCheck.subtitle}</p>
          </div>
          <Badge tone="lime">{mandi.name}</Badge>
        </div>
        <BhavCheckWidget />
      </Card>
    </div>
  );
}
