"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Shield } from "lucide-react";
import { BrandLogo, SampleRibbon } from "@/components/ui/Logo";
import { Card } from "@/components/ui/Card";

export default function AdminLoginPage() {
  const router = useRouter();
  return (
    <div className="min-h-[100dvh] text-[var(--text)] flex flex-col">
      <SampleRibbon />
      <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center px-4 py-10">
        <div className="mb-6 flex items-center justify-between">
          <BrandLogo href="/" />
          <span className="inline-flex items-center gap-1 rounded-full border border-[var(--line)] bg-[var(--glass)] px-3 py-1 text-xs text-[var(--muted)] backdrop-blur-md">
            <Shield className="h-3.5 w-3.5 text-[var(--amber)]" />
            Invite-only
          </span>
        </div>
        <Card raised className="rounded-3xl p-6 sm:p-8 shadow-xl">
          <h1 className="font-display text-xl font-bold">Admin Console</h1>
          <p className="mt-1 text-xs text-[var(--muted)]">Operational access for team only.</p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              router.push("/admin");
            }}
            className="mt-4 space-y-3"
          >
            <input
              type="email"
              defaultValue="ops@mandimind.in"
              className="w-full rounded-xl border border-[var(--line-strong)] bg-[var(--bg)] px-3.5 py-2.5 text-sm"
            />
            <input
              type="password"
              defaultValue="admin"
              className="w-full rounded-xl border border-[var(--line-strong)] bg-[var(--bg)] px-3.5 py-2.5 text-sm"
            />
            <button type="submit" className="btn-primary w-full text-sm">
              Sign in to Admin
            </button>
          </form>
        </Card>
      </div>
    </div>
  );
}
