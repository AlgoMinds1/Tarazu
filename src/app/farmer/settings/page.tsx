"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, LogOut } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Lang, ThemeMode, useApp } from "@/context/AppContext";

export default function FarmerSettingsPage() {
  const { lang, setLang, theme, setTheme } = useApp();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <Link href="/farmer" className="inline-flex items-center gap-1.5 text-xs text-[var(--muted)] hover:text-[var(--lime)]">
          <ArrowLeft className="h-3.5 w-3.5" /> Bhav Check
        </Link>
        <h1 className="mt-1 font-display text-2xl font-bold">Settings</h1>
      </div>

      <Card className="space-y-5">
        <div>
          <label className="text-sm font-semibold">Language (applies instantly)</label>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {([
              { id: "en", label: "English" },
              { id: "hi", label: "हिंदी" },
              { id: "mr", label: "मराठी" },
            ] as { id: Lang; label: string }[]).map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => setLang(l.id)}
                className={`min-h-[48px] rounded-xl border text-sm font-medium ${
                  lang === l.id
                    ? "border-[var(--lime)] bg-[color-mix(in_srgb,var(--lime)_14%,transparent)] text-[var(--lime)]"
                    : "border-[var(--line-strong)] bg-[var(--bg)]"
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-sm font-semibold">Theme</label>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {([
              { id: "dark", label: "Mandi at Night (Dark)" },
              { id: "field", label: "Field Mode (High-Contrast Daylight)" },
            ] as { id: ThemeMode; label: string }[]).map((th) => (
              <button
                key={th.id}
                type="button"
                onClick={() => setTheme(th.id)}
                className={`min-h-[48px] rounded-xl border px-3 text-xs font-medium ${
                  theme === th.id
                    ? "border-[var(--lime)] bg-[color-mix(in_srgb,var(--lime)_14%,transparent)] text-[var(--lime)]"
                    : "border-[var(--line-strong)] bg-[var(--bg)]"
                }`}
              >
                {th.label}
              </button>
            ))}
          </div>
        </div>

        <div className="border-t border-[var(--line)] pt-4">
          <Link href="/" className="btn-destructive w-full text-sm">
            <LogOut className="h-4 w-4" />
            Log out to Landing
          </Link>
        </div>
      </Card>
    </div>
  );
}
