"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { BrandLogo, SampleRibbon } from "@/components/ui/Logo";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";

export default function TraderSignupPage() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2 | 3>(1);

  return (
    <div className="min-h-[100dvh] text-[var(--text)] flex flex-col">
      <SampleRibbon />
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-10">
        <div className="mb-6 flex items-center justify-between">
          <BrandLogo href="/" />
          <div className="flex items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--glass)] px-3 py-1.5 backdrop-blur-md">
            {[1, 2, 3].map((s) => (
              <span
                key={s}
                className={cn(
                  "h-2 rounded-full transition-all",
                  step === s ? "w-6 bg-[var(--lime)]" : "w-2 bg-[var(--line-strong)]"
                )}
              />
            ))}
          </div>
        </div>

        <Card raised className="rounded-3xl p-6 sm:p-8 shadow-xl">
          <div className="mb-4 grid grid-cols-2 rounded-full border border-[var(--line)] bg-[var(--surface)] p-1 text-xs font-semibold">
            <Link
              href="/farmer/signup"
              className="rounded-full py-2 text-center text-[var(--muted)] hover:text-[var(--text)]"
            >
              Farmer
            </Link>
            <Link
              href="/trader/signup"
              className="rounded-full bg-[var(--lime)] py-2 text-center text-[var(--lime-ink)] shadow-sm"
            >
              Trader
            </Link>
          </div>
          {step === 1 && (
            <div className="space-y-4">
              <h1 className="font-display text-2xl font-bold">Account Details</h1>
              <p className="text-xs text-[var(--muted)]">Step 1 of 3 · Name, email, password</p>
              <input placeholder="Full name" className="w-full rounded-xl border border-[var(--line-strong)] bg-[var(--bg)] px-3.5 py-2.5 text-sm" />
              <input placeholder="Work email" type="email" className="w-full rounded-xl border border-[var(--line-strong)] bg-[var(--bg)] px-3.5 py-2.5 text-sm" />
              <input placeholder="Password" type="password" className="w-full rounded-xl border border-[var(--line-strong)] bg-[var(--bg)] px-3.5 py-2.5 text-sm" />
              <div className="flex justify-between pt-2">
                <Link href="/trader/login" className="btn-secondary text-xs">
                  <ArrowLeft className="h-3.5 w-3.5" /> Back
                </Link>
                <button type="button" onClick={() => setStep(2)} className="btn-primary text-sm">
                  Next <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <h1 className="font-display text-2xl font-bold">Business & Districts</h1>
              <p className="text-xs text-[var(--muted)]">Step 2 of 3</p>
              <input placeholder="Business / FPO name" className="w-full rounded-xl border border-[var(--line-strong)] bg-[var(--bg)] px-3.5 py-2.5 text-sm" />
              <input placeholder="Districts of interest (e.g. Nashik, Pune)" className="w-full rounded-xl border border-[var(--line-strong)] bg-[var(--bg)] px-3.5 py-2.5 text-sm" />
              <div className="flex justify-between pt-2">
                <button type="button" onClick={() => setStep(1)} className="btn-secondary text-xs">
                  <ArrowLeft className="h-3.5 w-3.5" /> Back
                </button>
                <button type="button" onClick={() => setStep(3)} className="btn-primary text-sm">
                  Next <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <h1 className="font-display text-2xl font-bold">Commodities & Reports</h1>
              <p className="text-xs text-[var(--muted)]">Step 3 of 3</p>
              <select className="w-full rounded-xl border border-[var(--line-strong)] bg-[var(--bg)] px-3.5 py-2.5 text-sm">
                <option>Onion, Tomato, Potato</option>
                <option>Onion only</option>
                <option>Tomato & Potato</option>
              </select>
              <select className="w-full rounded-xl border border-[var(--line-strong)] bg-[var(--bg)] px-3.5 py-2.5 text-sm">
                <option>CSV + PDF Weekly Brief</option>
                <option>CSV Only</option>
              </select>
              <div className="flex justify-between pt-2">
                <button type="button" onClick={() => setStep(2)} className="btn-secondary text-xs">
                  <ArrowLeft className="h-3.5 w-3.5" /> Back
                </button>
                <button type="button" onClick={() => router.push("/trader")} className="btn-primary text-sm">
                  Finish & Open Dashboard
                </button>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
