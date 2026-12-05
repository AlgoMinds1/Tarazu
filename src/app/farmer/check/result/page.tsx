"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { BhavCheckWidget } from "@/components/bhav-check/BhavCheckWidget";

export default function FarmerCheckResultPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <Link
        href="/farmer/bhav-check"
        className="inline-flex items-center gap-1.5 text-xs text-[var(--muted)] hover:text-[var(--lime)]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Bhav Check
      </Link>
      <Card>
        <h1 className="mb-4 font-display text-xl font-bold">Bhav Check Result</h1>
        <BhavCheckWidget />
      </Card>
    </div>
  );
}
