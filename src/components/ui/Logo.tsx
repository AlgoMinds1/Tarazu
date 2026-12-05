"use client";

import React from "react";
import Link from "next/link";
import { useApp } from "@/context/AppContext";

export function BrandLogo({ href = "/", compact = false }: { href?: string; compact?: boolean }) {
  const { t } = useApp();
  return (
    <Link href={href} className="inline-flex items-center gap-2.5 group focus:outline-none">
      <span className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--line-strong)] bg-[var(--surface-raised)] transition-transform duration-200 group-hover:scale-105">
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className="text-[var(--lime)]"
        >
          {/* Leaf outline */}
          <path
            d="M19.5 4.5C12.5 4.5 6.5 8.5 5.5 15.5C5.2 17.5 6 19.5 6 19.5C6 19.5 8 20.3 10 20C17 19 20.5 13 19.5 4.5Z"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Stem as a pulse line */}
          <path
            d="M4 19L8.5 15L11 16.5L14 11L16 13L19.5 4.5"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      {!compact && (
        <span className="font-display text-lg font-bold tracking-tight text-[var(--text)]">
          {t.brand}
        </span>
      )}
    </Link>
  );
}

export function SampleRibbon() {
  const { t } = useApp();
  return (
    <div className="w-full border-b border-[var(--line)] bg-[color-mix(in_srgb,var(--amber)_10%,var(--bg))] px-4 py-1.5 text-center text-xs font-medium text-[var(--amber)]">
      {t.sampleRibbon}
    </div>
  );
}
