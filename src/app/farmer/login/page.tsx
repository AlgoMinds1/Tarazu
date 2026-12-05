"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { BrandLogo, SampleRibbon } from "@/components/ui/Logo";
import { Card } from "@/components/ui/Card";

export default function FarmerLoginPage() {
  const router = useRouter();
  const [phone, setPhone] = useState("9823012345");
  const [pin, setPin] = useState("1234");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (phone.length < 10 || pin.length !== 4) {
      setError("Enter a 10-digit phone number and 4-digit PIN.");
      return;
    }
    router.push("/farmer");
  };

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
              className="rounded-full bg-[var(--lime)] py-2 text-center text-[var(--lime-ink)] shadow-sm"
            >
              Farmer
            </Link>
            <Link
              href="/trader/login"
              className="rounded-full py-2 text-center text-[var(--muted)] hover:text-[var(--text)]"
            >
              Trader
            </Link>
          </div>
          <h1 className="font-display text-2xl font-bold">Farmer Sign In</h1>
          <p className="mt-1 text-xs text-[var(--muted)]">
            Enter your phone number and 4-digit PIN to open Bhav Check.
          </p>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label className="text-xs font-medium text-[var(--muted)]">Phone number</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[var(--line-strong)] bg-[var(--surface)] px-3.5 font-mono-num text-base text-[var(--text)] backdrop-blur-sm focus:border-[var(--lime)] focus:outline-none"
                placeholder="98230 12345"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-[var(--muted)]">4-digit PIN</label>
              <input
                type="password"
                maxLength={4}
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[var(--line-strong)] bg-[var(--surface)] px-3.5 font-mono-num text-base text-[var(--text)] backdrop-blur-sm focus:border-[var(--lime)] focus:outline-none"
                placeholder="••••"
              />
            </div>
            {error && <p className="text-xs text-[var(--coral)]">{error}</p>}
            <button type="submit" className="btn-primary min-h-[48px] w-full text-base">
              Continue
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-[var(--muted)]">
            New here?{" "}
            <Link href="/farmer/signup" className="font-semibold text-[var(--lime)] hover:underline">
              Create farmer account
            </Link>
          </p>
        </Card>
      </div>
    </div>
  );
}
