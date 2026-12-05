"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { BrandLogo, SampleRibbon } from "@/components/ui/Logo";
import { Card } from "@/components/ui/Card";

export default function TraderLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("desk@nashikagro.in");
  const [password, setPassword] = useState("demo-pass");

  return (
    <div className="min-h-[100dvh] text-[var(--text)] flex flex-col">
      <SampleRibbon />
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-10">
        <div className="mb-6 flex items-center justify-between">
          <BrandLogo href="/" />
          <Link href="/" className="inline-flex items-center gap-1 rounded-full border border-[var(--line)] bg-[var(--glass)] px-3 py-1.5 text-xs text-[var(--muted)] backdrop-blur-md hover:text-[var(--text)]">
            <ArrowLeft className="h-3.5 w-3.5" />
            Landing
          </Link>
        </div>

        <Card raised className="rounded-3xl p-6 sm:p-8 shadow-xl">
          <div className="mb-4 grid grid-cols-2 rounded-full border border-[var(--line)] bg-[var(--surface)] p-1 text-xs font-semibold">
            <Link
              href="/farmer/login"
              className="rounded-full py-2 text-center text-[var(--muted)] hover:text-[var(--text)]"
            >
              Farmer
            </Link>
            <Link
              href="/trader/login"
              className="rounded-full bg-[var(--lime)] py-2 text-center text-[var(--lime-ink)] shadow-sm"
            >
              Trader
            </Link>
          </div>
          <h1 className="font-display text-2xl font-bold">Trader Sign In</h1>
          <p className="mt-1 text-xs text-[var(--muted)]">
            Access Arrivals Desk, Procurement Planner, and multi-mandi exports.
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              router.push("/trader");
            }}
            className="mt-5 space-y-4"
          >
            <div>
              <label className="text-xs text-[var(--muted)]">Work email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[var(--line-strong)] bg-[var(--surface)] px-3.5 py-2.5 text-sm backdrop-blur-sm focus:border-[var(--lime)] focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs text-[var(--muted)]">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[var(--line-strong)] bg-[var(--surface)] px-3.5 py-2.5 text-sm backdrop-blur-sm focus:border-[var(--lime)] focus:outline-none"
              />
            </div>
            <button type="submit" className="btn-primary w-full">
              Open Trader Dashboard
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-[var(--muted)]">
            Need an account?{" "}
            <Link href="/trader/signup" className="font-semibold text-[var(--lime)] hover:underline">
              Register trading desk
            </Link>
          </p>
        </Card>
      </div>
    </div>
  );
}
