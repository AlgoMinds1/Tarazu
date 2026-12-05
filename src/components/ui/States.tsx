"use client";

import React from "react";
import { AlertTriangle, Clock, RefreshCw } from "lucide-react";
import { useApp } from "@/context/AppContext";

export function CardSkeleton({ lines = 3 }: { lines?: number }) {
  return (
    <div className="card p-5 space-y-3" aria-busy="true" aria-label="Loading">
      <div className="skeleton h-4 w-1/3" />
      <div className="skeleton h-8 w-1/2" />
      {Array.from({ length: lines }).map((_, i) => (
        <div key={i} className="skeleton h-3.5 w-full" />
      ))}
    </div>
  );
}

export function EmptyState({
  title = "Quiet mandi today",
  description = "No arrivals or price updates match the selected filters.",
  action,
}: {
  title?: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="card flex flex-col items-center justify-center px-6 py-12 text-center">
      <svg
        width="96"
        height="64"
        viewBox="0 0 96 64"
        fill="none"
        aria-hidden="true"
        className="mb-4 text-[var(--muted)]"
      >
        <path d="M8 52H88" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M18 52V28L34 18L50 28V52" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M56 52V34H78V52" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        <circle cx="72" cy="18" r="6" stroke="var(--lime)" strokeWidth="1.5" strokeDasharray="2 3" />
      </svg>
      <h3 className="font-display text-base font-semibold text-[var(--text)]">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-[var(--muted)]">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ErrorState({
  message = "Could not load mandi records.",
  onRetry,
}: {
  message?: string;
  onRetry?: () => void;
}) {
  const { t } = useApp();
  return (
    <div className="card flex flex-col items-center justify-center border-[color-mix(in_srgb,var(--coral)_40%,transparent)] px-6 py-10 text-center">
      <AlertTriangle className="mb-3 h-7 w-7 text-[var(--coral)]" />
      <p className="text-sm font-medium text-[var(--text)]">{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn-secondary mt-4 text-sm">
          <RefreshCw className="h-4 w-4" />
          {t.common.retry}
        </button>
      )}
    </div>
  );
}

export function StaleChip({ date }: { date: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-[color-mix(in_srgb,var(--amber)_40%,transparent)] bg-[color-mix(in_srgb,var(--amber)_12%,transparent)] px-2.5 py-0.5 text-xs font-medium text-[var(--amber)]">
      <Clock className="h-3 w-3" />
      Stale · {date}
    </span>
  );
}
