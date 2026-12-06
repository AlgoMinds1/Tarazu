"use client";
import React, { useEffect, useRef } from "react";
import { attachCardSpotlight, cn } from "@/lib/utils";
export function Card({ children, className, raised = false, interactive = false, ...props }) {
    const ref = useRef(null);
    useEffect(() => {
        return attachCardSpotlight(ref.current);
    }, []);
    return (<div ref={ref} className={cn("card p-4 sm:p-5", raised && "card-raised", interactive && "cursor-pointer", className)} {...props}>
      {children}
    </div>);
}
const TONE_MAP = {
    lime: "bg-[color-mix(in_srgb,var(--lime)_14%,transparent)] text-[var(--lime)] border-[color-mix(in_srgb,var(--lime)_35%,transparent)]",
    amber: "bg-[color-mix(in_srgb,var(--amber)_14%,transparent)] text-[var(--amber)] border-[color-mix(in_srgb,var(--amber)_35%,transparent)]",
    teal: "bg-[color-mix(in_srgb,var(--teal)_14%,transparent)] text-[var(--teal)] border-[color-mix(in_srgb,var(--teal)_35%,transparent)]",
    coral: "bg-[color-mix(in_srgb,var(--coral)_14%,transparent)] text-[var(--coral)] border-[color-mix(in_srgb,var(--coral)_35%,transparent)]",
    muted: "bg-[var(--surface-raised)] text-[var(--muted)] border-[var(--line-strong)]",
};
export function Badge({ children, tone = "muted", className, }) {
    return (<span className={cn("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium", TONE_MAP[tone], className)}>
      {children}
    </span>);
}
