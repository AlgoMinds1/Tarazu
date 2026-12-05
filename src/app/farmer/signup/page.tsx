"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { BrandLogo, SampleRibbon } from "@/components/ui/Logo";
import { Card } from "@/components/ui/Card";
import { Lang, useApp } from "@/context/AppContext";
import { CROPS, CropId } from "@/mock/mandis";
import { cn } from "@/lib/utils";

export default function FarmerSignupPage() {
  const router = useRouter();
  const { lang, setLang, setSelectedMandiId, setSelectedCrop } = useApp();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [phone, setPhone] = useState("");
  const [pin, setPin] = useState("");
  const [district, setDistrict] = useState("Pune");
  const [crops, setCrops] = useState<CropId[]>(["onion"]);

  const toggleCrop = (id: CropId) => {
    setCrops((prev) =>
      prev.includes(id)
        ? prev.filter((c) => c !== id)
        : prev.length < 3
        ? [...prev, id]
        : prev
    );
  };

  return (
    <div className="min-h-[100dvh] text-[var(--text)] flex flex-col">
      <SampleRibbon />
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-10">
        <div className="mb-6 flex items-center justify-between">
          <BrandLogo href="/" />
          <div className="flex items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--glass)] px-3 py-1.5 backdrop-blur-md" aria-label={`Step ${step} of 3`}>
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
              className="rounded-full bg-[var(--lime)] py-2 text-center text-[var(--lime-ink)] shadow-sm"
            >
              Farmer
            </Link>
            <Link
              href="/trader/signup"
              className="rounded-full py-2 text-center text-[var(--muted)] hover:text-[var(--text)]"
            >
              Trader
            </Link>
          </div>
          {step === 1 && (
            <div className="space-y-4">
              <h1 className="font-display text-2xl font-bold">Choose your language</h1>
              <p className="text-xs text-[var(--muted)]">Step 1 of 3 · भाषा निवडा / चुनें</p>
              <div className="grid grid-cols-1 gap-3 pt-2">
                {([
                  { id: "mr", label: "मराठी", sub: "Marathi" },
                  { id: "hi", label: "हिंदी", sub: "Hindi" },
                  { id: "en", label: "English", sub: "English" },
                ] as { id: Lang; label: string; sub: string }[]).map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => setLang(l.id)}
                    className={cn(
                      "flex min-h-[56px] items-center justify-between rounded-xl border px-4 py-3 text-left transition-colors",
                      lang === l.id
                        ? "border-[var(--lime)] bg-[color-mix(in_srgb,var(--lime)_12%,transparent)]"
                        : "border-[var(--line-strong)] bg-[var(--bg)]"
                    )}
                  >
                    <div>
                      <p className="font-display text-lg font-bold">{l.label}</p>
                      <p className="text-xs text-[var(--muted)]">{l.sub}</p>
                    </div>
                    {lang === l.id && <Check className="h-5 w-5 text-[var(--lime)]" />}
                  </button>
                ))}
              </div>
              <div className="flex items-center justify-between pt-2">
                <Link href="/farmer/login" className="btn-secondary text-xs">
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back
                </Link>
                <button type="button" onClick={() => setStep(2)} className="btn-primary text-sm">
                  Next
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <h1 className="font-display text-2xl font-bold">Phone & PIN</h1>
              <p className="text-xs text-[var(--muted)]">Step 2 of 3 · Quick sign-in on your phone</p>
              <div>
                <label className="text-xs text-[var(--muted)]">Mobile number</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="98230 12345"
                  className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[var(--line-strong)] bg-[var(--bg)] px-3.5 font-mono-num"
                />
              </div>
              <div>
                <label className="text-xs text-[var(--muted)]">Choose 4-digit PIN</label>
                <input
                  type="password"
                  maxLength={4}
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  placeholder="••••"
                  className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[var(--line-strong)] bg-[var(--bg)] px-3.5 font-mono-num"
                />
              </div>
              <div className="flex items-center justify-between pt-2">
                <button type="button" onClick={() => setStep(1)} className="btn-secondary text-xs">
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back
                </button>
                <button type="button" onClick={() => setStep(3)} className="btn-primary text-sm">
                  Next
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <h1 className="font-display text-2xl font-bold">District & Crops</h1>
              <p className="text-xs text-[var(--muted)]">Step 3 of 3 · Select up to 3 crops (skippable)</p>
              <div>
                <label className="text-xs text-[var(--muted)]">District</label>
                <select
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="mt-1.5 min-h-[48px] w-full rounded-xl border border-[var(--line-strong)] bg-[var(--bg)] px-3.5 text-sm"
                >
                  <option value="Nashik">Nashik</option>
                  <option value="Pune">Pune</option>
                  <option value="Solapur">Solapur</option>
                  <option value="Ahmednagar">Ahmednagar</option>
                </select>
              </div>
              <div className="grid grid-cols-1 gap-2">
                {CROPS.map((c) => {
                  const selected = crops.includes(c.id);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => toggleCrop(c.id)}
                      className={cn(
                        "flex min-h-[48px] items-center justify-between rounded-xl border px-3.5 py-2.5 text-sm font-medium",
                        selected
                          ? "border-[var(--lime)] bg-[color-mix(in_srgb,var(--lime)_12%,transparent)] text-[var(--lime)]"
                          : "border-[var(--line-strong)] bg-[var(--bg)] text-[var(--text)]"
                      )}
                    >
                      <span>{c.name[lang]}</span>
                      {selected && <Check className="h-4 w-4" />}
                    </button>
                  );
                })}
              </div>
              <div className="flex items-center justify-between pt-2">
                <button type="button" onClick={() => setStep(2)} className="btn-secondary text-xs">
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const districtMandiMap: Record<string, string> = {
                      Pune: "pune",
                      Nashik: "lasalgaon",
                      Solapur: "solapur",
                      Ahmednagar: "ahmednagar",
                    };
                    setSelectedMandiId(districtMandiMap[district] ?? "pune");
                    if (crops[0]) setSelectedCrop(crops[0]);
                    router.push("/farmer");
                  }}
                  className="btn-primary text-sm"
                >
                  Finish & Open Bhav Check
                </button>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
