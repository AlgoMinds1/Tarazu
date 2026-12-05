"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  Edit3,
  Mic,
  RotateCcw,
  Share2,
  Sparkles,
  Square,
  Volume2,
  Bookmark,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { CROPS, CropId, MANDIS, SHAP_REASONS } from "@/mock/mandis";
import { Badge } from "@/components/ui/Card";
import { CardSkeleton } from "@/components/ui/States";
import { cn, formatINR } from "@/lib/utils";

type BhavState = "idle" | "listening" | "confirm" | "thinking" | "result";

export function BhavCheckWidget({
  isGuest = false,
  compact = false,
}: {
  isGuest?: boolean;
  compact?: boolean;
}) {
  const { lang, t, selectedCrop, setSelectedCrop, selectedMandiId, setSelectedMandiId } =
    useApp();

  const [state, setState] = useState<BhavState>("idle");
  const [quantityQ, setQuantityQ] = useState<number>(40);
  const [offerRs, setOfferRs] = useState<number>(1950);
  const [salePoint, setSalePoint] = useState<"farm" | "mandi">("farm");
  const [editing, setEditing] = useState<boolean>(false);
  const [transcript, setTranscript] = useState<string>("");
  const [savedNotice, setSavedNotice] = useState<boolean>(false);

  const mandi = MANDIS.find((m) => m.id === selectedMandiId) ?? MANDIS[0];
  const cropInfo = CROPS.find((c) => c.id === selectedCrop) ?? CROPS[0];

  // Fair take-home calculation (conservative lower bound minus costs)
  const bestMandi = [...MANDIS].sort(
    (a, b) =>
      b.predicted7dLower[selectedCrop] -
      b.transportPerQ -
      (a.predicted7dLower[selectedCrop] - a.transportPerQ)
  )[0];

  const grossLower = bestMandi.predicted7dLower[selectedCrop];
  const commission = Math.round((grossLower * bestMandi.commissionPct) / 100);
  const shrinkage = Math.round((grossLower * bestMandi.shrinkagePct) / 100);
  const totalCost =
    (salePoint === "farm" ? bestMandi.transportPerQ : 0) +
    commission +
    bestMandi.handlingPerQ +
    shrinkage;
  const fairTakeHome = grossLower - totalCost;
  const gap = offerRs - fairTakeHome;
  const gapPct = ((fairTakeHome - offerRs) / fairTakeHome) * 100;

  let verdictTone: "lime" | "amber" | "coral" | "muted" = "lime";
  let verdictTitle = t.bhavCheck.verdictFair;
  if (mandi.isStale || mandi.reliability === "Baseline Fallback") {
    verdictTone = "muted";
    verdictTitle = t.bhavCheck.verdictGrey;
  } else if (gapPct > 15) {
    verdictTone = "coral";
    verdictTitle = t.bhavCheck.verdictRed;
  } else if (gapPct > 5) {
    verdictTone = "amber";
    verdictTitle = t.bhavCheck.verdictAmber;
  }

  const startListening = () => {
    setState("listening");
    const sample =
      lang === "mr"
        ? "चाळीस क्विंटल लाल कांदा, व्यापारी एकोणीसशे पन्नास रुपये देतोय"
        : lang === "hi"
        ? "चालीस क्विंटल लाल प्याज, व्यापारी उन्नीस सौ पचास रुपये बोल रहा है"
        : "40 quintal red onion, buyer is offering 1950 rupees per quintal";
    setTranscript(sample);
    setTimeout(() => {
      setQuantityQ(40);
      setOfferRs(1950);
      setState("confirm");
    }, 1500);
  };

  const runCheck = () => {
    setState("thinking");
    setEditing(false);
    setTimeout(() => {
      setState("result");
    }, 650);
  };

  const playAudio = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const text = `${verdictTitle}. Fair take-home is ${fairTakeHome} rupees per quintal. Best mandi is ${bestMandi.name}.`;
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = lang === "mr" ? "mr-IN" : lang === "hi" ? "hi-IN" : "en-IN";
    window.speechSynthesis.speak(utter);
  };

  return (
    <div className="w-full">
      {/* State 1: Idle */}
      {state === "idle" && (
        <div className="flex flex-col items-center text-center">
          <div className="flex flex-wrap items-center justify-center gap-2 mb-5">
            {CROPS.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelectedCrop(c.id as CropId)}
                className={cn(
                  "min-h-[40px] rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors",
                  selectedCrop === c.id
                    ? "border-[var(--lime)] bg-[color-mix(in_srgb,var(--lime)_14%,transparent)] text-[var(--lime)]"
                    : "border-[var(--line-strong)] bg-[var(--surface)] text-[var(--muted)] hover:text-[var(--text)]"
                )}
              >
                {c.name[lang]}
              </button>
            ))}
            <select
              aria-label="Select mandi"
              value={selectedMandiId}
              onChange={(e) => setSelectedMandiId(e.target.value)}
              className="min-h-[40px] rounded-full border border-[var(--line-strong)] bg-[var(--surface)] px-3.5 py-1.5 text-xs font-medium text-[var(--text)]"
            >
              {MANDIS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>

          {/* 168px Mic with pulsing neon rings */}
          <div className="relative my-3 flex items-center justify-center">
            <span
              aria-hidden="true"
              className={cn(
                "animate-mic-ring absolute rounded-full border border-[var(--lime)] opacity-40",
                compact ? "h-36 w-36" : "h-44 w-44"
              )}
            />
            <span
              aria-hidden="true"
              className={cn(
                "animate-mic-ring absolute rounded-full border border-[var(--lime)] opacity-25",
                compact ? "h-44 w-44" : "h-52 w-52"
              )}
              style={{ animationDelay: "0.9s" }}
            />
            <button
              type="button"
              onClick={startListening}
              aria-label={t.bhavCheck.tapToSpeak}
              className={cn(
                "relative z-10 flex flex-col items-center justify-center rounded-full bg-[var(--lime)] text-[var(--lime-ink)] shadow-[0_0_40px_var(--glow-lime)] transition-transform hover:scale-[1.03] active:scale-[0.97]",
                compact ? "h-32 w-32" : "h-[168px] w-[168px]"
              )}
            >
              <Mic className={compact ? "h-9 w-9" : "h-12 w-12"} />
              <span className="mt-2 px-3 text-xs font-bold leading-tight">
                {t.bhavCheck.tapToSpeak}
              </span>
            </button>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setEditing(true);
                setState("confirm");
              }}
              className="btn-secondary text-xs"
            >
              <Edit3 className="h-3.5 w-3.5" />
              {t.bhavCheck.typeInstead}
            </button>
          </div>
        </div>
      )}

      {/* State 2: Listening */}
      {state === "listening" && (
        <div className="flex flex-col items-center py-6 text-center">
          <button
            type="button"
            onClick={() => setState("confirm")}
            className="flex h-32 w-32 items-center justify-center rounded-full border-2 border-[var(--lime)] bg-[color-mix(in_srgb,var(--lime)_16%,transparent)] text-[var(--lime)] shadow-[0_0_32px_var(--glow-lime)]"
          >
            <Square className="h-9 w-9 fill-current" />
          </button>
          <p className="mt-4 text-sm font-semibold text-[var(--lime)]">
            {t.bhavCheck.listening}
          </p>
          <p className="mt-3 max-w-md rounded-xl border border-[var(--line)] bg-[var(--bg)] px-4 py-3 text-sm text-[var(--text)]">
            “{transcript}”
          </p>
        </div>
      )}

      {/* State 3: Confirm */}
      {state === "confirm" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-semibold text-[var(--text)]">
              {t.bhavCheck.confirmTitle}
            </h3>
            <button
              type="button"
              onClick={() => setEditing((e) => !e)}
              className="text-xs font-medium text-[var(--lime)] hover:underline"
            >
              {editing ? "Done editing" : t.bhavCheck.editBtn}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-[var(--line)] bg-[var(--bg)] p-3">
              <span className="text-[11px] text-[var(--muted)]">{t.bhavCheck.crop}</span>
              {editing ? (
                <select
                  value={selectedCrop}
                  onChange={(e) => setSelectedCrop(e.target.value as CropId)}
                  className="mt-1 w-full bg-transparent text-sm font-semibold text-[var(--text)]"
                >
                  {CROPS.map((c) => (
                    <option key={c.id} value={c.id} className="bg-[var(--surface)]">
                      {c.name[lang]}
                    </option>
                  ))}
                </select>
              ) : (
                <p className="mt-0.5 text-sm font-semibold text-[var(--text)]">
                  {cropInfo.name[lang]}
                </p>
              )}
            </div>

            <div className="rounded-xl border border-[var(--line)] bg-[var(--bg)] p-3">
              <span className="text-[11px] text-[var(--muted)]">{t.bhavCheck.quantity}</span>
              {editing ? (
                <input
                  type="number"
                  value={quantityQ}
                  onChange={(e) => setQuantityQ(Math.max(1, Number(e.target.value)))}
                  className="mt-1 w-full bg-transparent font-mono-num text-sm font-semibold text-[var(--text)]"
                />
              ) : (
                <p className="mt-0.5 font-mono-num text-sm font-semibold text-[var(--text)]">
                  {quantityQ} {t.common.quintal}
                </p>
              )}
            </div>

            <div className="rounded-xl border border-[var(--line)] bg-[var(--bg)] p-3">
              <span className="text-[11px] text-[var(--muted)]">{t.bhavCheck.offer}</span>
              {editing ? (
                <input
                  type="number"
                  value={offerRs}
                  onChange={(e) => setOfferRs(Math.max(100, Number(e.target.value)))}
                  className="mt-1 w-full bg-transparent font-mono-num text-sm font-semibold text-[var(--lime)]"
                />
              ) : (
                <p className="mt-0.5 font-mono-num text-base font-bold text-[var(--lime)]">
                  {formatINR(offerRs)}
                </p>
              )}
            </div>

            <div className="rounded-xl border border-[var(--line)] bg-[var(--bg)] p-3">
              <span className="text-[11px] text-[var(--muted)]">{t.bhavCheck.where}</span>
              <div className="mt-1 flex gap-1.5">
                {(["farm", "mandi"] as const).map((pt) => (
                  <button
                    key={pt}
                    type="button"
                    onClick={() => setSalePoint(pt)}
                    className={cn(
                      "rounded-lg px-2 py-1 text-xs font-medium",
                      salePoint === pt
                        ? "bg-[var(--lime)] text-[var(--lime-ink)]"
                        : "bg-[var(--surface)] text-[var(--muted)]"
                    )}
                  >
                    {pt === "farm" ? t.bhavCheck.farmGate : t.bhavCheck.mandiGate}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <button type="button" onClick={runCheck} className="btn-primary flex-1">
              <Check className="h-4 w-4" />
              {t.bhavCheck.correctBtn}
            </button>
            <button
              type="button"
              onClick={() => setState("idle")}
              className="btn-secondary"
              aria-label="Reset"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* State 4: Thinking */}
      {state === "thinking" && (
        <div className="space-y-3">
          <p className="text-xs font-medium text-[var(--lime)]">{t.bhavCheck.thinking}</p>
          <CardSkeleton lines={3} />
        </div>
      )}

      {/* State 5 & 6: Result & Actions */}
      {state === "result" && (
        <div className="space-y-4">
          <div
            className={cn(
              "rounded-2xl border p-4 sm:p-5",
              verdictTone === "lime" &&
                "border-[color-mix(in_srgb,var(--lime)_45%,transparent)] bg-[color-mix(in_srgb,var(--lime)_10%,var(--bg))]",
              verdictTone === "amber" &&
                "border-[color-mix(in_srgb,var(--amber)_45%,transparent)] bg-[color-mix(in_srgb,var(--amber)_10%,var(--bg))]",
              verdictTone === "coral" &&
                "border-[color-mix(in_srgb,var(--coral)_45%,transparent)] bg-[color-mix(in_srgb,var(--coral)_10%,var(--bg))]",
              verdictTone === "muted" &&
                "border-[var(--line-strong)] bg-[var(--surface-raised)]"
            )}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Badge tone={verdictTone}>{verdictTitle}</Badge>
              <span className="text-[11px] text-[var(--muted)]">
                {mandi.reliability} · {mandi.dataFreshness}
              </span>
            </div>

            <div className="mt-3 flex items-baseline justify-between gap-4">
              <div>
                <p className="text-xs text-[var(--muted)]">Buyer offer vs Fair take-home</p>
                <p className="font-mono-num text-3xl font-bold text-[var(--text)]">
                  {gap >= 0 ? `+${formatINR(gap)}` : formatINR(gap)}
                  <span className="text-sm font-normal text-[var(--muted)]">
                    {t.common.perQuintal}
                  </span>
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-[var(--muted)]">Total lot ({quantityQ}q)</p>
                <p className="font-mono-num text-base font-semibold text-[var(--text)]">
                  {formatINR(gap * quantityQ)}
                </p>
              </div>
            </div>
          </div>

          {/* 3 Equal Stacked Cards */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-[var(--line)] bg-[var(--bg)] p-3.5">
              <span className="text-[11px] text-[var(--muted)]">{t.bhavCheck.fairTakeHome}</span>
              <p className="mt-1 font-mono-num text-lg font-bold text-[var(--lime)]">
                {formatINR(fairTakeHome)}
                <span className="text-xs font-normal text-[var(--muted)]">/q</span>
              </p>
            </div>
            <div className="rounded-xl border border-[var(--line)] bg-[var(--bg)] p-3.5">
              <span className="text-[11px] text-[var(--muted)]">{t.bhavCheck.waitAdvice}</span>
              <p className="mt-1 text-sm font-semibold text-[var(--text)]">
                Wait 5–7 days (+₹210/q)
              </p>
            </div>
            <div className="rounded-xl border border-[var(--line)] bg-[var(--bg)] p-3.5">
              <span className="text-[11px] text-[var(--muted)]">{t.bhavCheck.bestMandi}</span>
              <p className="mt-1 text-sm font-semibold text-[var(--text)]">
                {bestMandi.name} ({bestMandi.distanceKm} km)
              </p>
            </div>
          </div>

          {/* One-line SHAP reason */}
          <div className="flex items-start justify-between gap-3 rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3.5 py-2.5 text-xs">
            <div className="flex items-start gap-2">
              <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--lime)]" />
              <span className="text-[var(--text)]">
                {SHAP_REASONS[0].explanation[lang]}
              </span>
            </div>
            <Link
              href={`/farmer/why/${mandi.id}`}
              className="shrink-0 font-semibold text-[var(--lime)] hover:underline"
            >
              {t.bhavCheck.whyBtn}
            </Link>
          </div>

          {/* Action bar */}
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={playAudio} className="btn-secondary !px-3 !py-2 text-xs">
              <Volume2 className="h-3.5 w-3.5" />
              {t.bhavCheck.playAudio}
            </button>
            <button
              type="button"
              onClick={() => {
                if (navigator.share) {
                  navigator.share({
                    title: "MandiMind Bhav Check",
                    text: `${cropInfo.name.en}: Offer ${formatINR(offerRs)}/q vs Fair ${formatINR(fairTakeHome)}/q (${verdictTitle})`,
                  });
                }
              }}
              className="btn-secondary !px-3 !py-2 text-xs"
            >
              <Share2 className="h-3.5 w-3.5" />
              {t.bhavCheck.shareWhatsApp}
            </button>
            {isGuest ? (
              <Link href="/farmer/signup" className="btn-secondary !px-3 !py-2 text-xs">
                <Bookmark className="h-3.5 w-3.5" />
                {t.bhavCheck.saveBtn}
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => setSavedNotice(true)}
                className="btn-secondary !px-3 !py-2 text-xs"
              >
                <Bookmark className="h-3.5 w-3.5" />
                {savedNotice ? "Saved!" : t.bhavCheck.saveBtn}
              </button>
            )}
            <button
              type="button"
              onClick={() => setState("idle")}
              className="btn-secondary !px-3 !py-2 text-xs"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {t.bhavCheck.newCheck}
            </button>
            <Link href="/farmer/sell" className="btn-primary ml-auto !px-3.5 !py-2 text-xs">
              {t.bhavCheck.openPlanner}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
