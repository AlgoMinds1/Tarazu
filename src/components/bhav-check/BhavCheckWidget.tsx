"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Bookmark,
  Check,
  CheckCircle2,
  Clock,
  Edit3,
  HelpCircle,
  Mic,
  OctagonAlert,
  RotateCcw,
  Share2,
  Square,
  Volume2,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { CROPS, CropId, MANDIS } from "@/mock/mandis";
import { Badge } from "@/components/ui/Card";
import { CardSkeleton, ErrorState } from "@/components/ui/States";
import { cn, formatINR } from "@/lib/utils";
import { parseBhavUtterance } from "@/lib/bhav-parser";
import { postBhavCheck } from "@/lib/api-client";
import type { BhavCheckResponse, VerdictCode } from "@/lib/api-types";

type BhavState = "idle" | "listening" | "confirm" | "thinking" | "result" | "error";

const VERDICT_META: Record<
  VerdictCode,
  { tone: "lime" | "amber" | "coral" | "muted"; icon: React.ComponentType<{ className?: string }> }
> = {
  green: { tone: "lime", icon: CheckCircle2 },
  amber: { tone: "amber", icon: AlertTriangle },
  red: { tone: "coral", icon: OctagonAlert },
  grey: { tone: "muted", icon: Clock },
};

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
  const [quantityText, setQuantityText] = useState<string>("40");
  const [offerText, setOfferText] = useState<string>("1950");
  const [typedSentence, setTypedSentence] = useState<string>("");
  const [salePoint, setSalePoint] = useState<"farm" | "mandi">("farm");
  const [quality, setQuality] = useState<"good" | "average" | "poor">("average");
  const [editing, setEditing] = useState<boolean>(false);
  const [transcript, setTranscript] = useState<string>("");
  const [result, setResult] = useState<BhavCheckResponse | null>(null);
  const [savedNotice, setSavedNotice] = useState<boolean>(false);

  const mandi = MANDIS.find((m) => m.id === selectedMandiId) ?? MANDIS[0];
  const cropInfo = CROPS.find((c) => c.id === selectedCrop) ?? CROPS[0];

  const applyParsedTranscript = (text: string) => {
    setTranscript(text);
    const parsed = parseBhavUtterance(text);
    if (parsed.crop) setSelectedCrop(parsed.crop);
    if (parsed.mandiId) setSelectedMandiId(parsed.mandiId);
    if (parsed.quantityQ) {
      setQuantityQ(parsed.quantityQ);
      setQuantityText(String(parsed.quantityQ));
    }
    if (parsed.offerInrPerQ) {
      setOfferRs(parsed.offerInrPerQ);
      setOfferText(String(parsed.offerInrPerQ));
    }
    setSalePoint(parsed.salePoint);
    setState("confirm");
  };

  const startListening = () => {
    setState("listening");
    const fallbackSample =
      lang === "mr"
        ? "चाळीस क्विंटल लाल कांदा, व्यापारी एकोणीसशे पन्नास रुपये देतोय"
        : lang === "hi"
        ? "चालीस क्विंटल लाल प्याज, व्यापारी उन्नीस सौ पचास रुपये बोल रहा है"
        : "40 quintal red onion, buyer is offering 1950 rupees per quintal";

    type SpeechCtor = new () => {
      lang: string;
      interimResults: boolean;
      maxAlternatives: number;
      onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
      onerror: (() => void) | null;
      start: () => void;
    };

    const win = window as unknown as {
      SpeechRecognition?: SpeechCtor;
      webkitSpeechRecognition?: SpeechCtor;
    };
    const SpeechRec = win.SpeechRecognition ?? win.webkitSpeechRecognition;

    if (SpeechRec) {
      try {
        const rec = new SpeechRec();
        rec.lang = lang === "mr" ? "mr-IN" : lang === "hi" ? "hi-IN" : "en-IN";
        rec.interimResults = false;
        rec.maxAlternatives = 1;
        let resolved = false;
        rec.onresult = (event) => {
          resolved = true;
          const spoken = event.results?.[0]?.[0]?.transcript ?? fallbackSample;
          applyParsedTranscript(spoken);
        };
        rec.onerror = () => {
          if (!resolved) {
            resolved = true;
            applyParsedTranscript(fallbackSample);
          }
        };
        rec.start();
        setTimeout(() => {
          if (!resolved) {
            resolved = true;
            applyParsedTranscript(fallbackSample);
          }
        }, 4000);
        return;
      } catch {
        // Fallback below
      }
    }

    setTranscript(fallbackSample);
    setTimeout(() => {
      applyParsedTranscript(fallbackSample);
    }, 1200);
  };

  const runCheck = async () => {
    const finalQty = Math.max(1, Number(quantityText) || quantityQ || 1);
    const finalOffer = Math.max(1, Number(offerText) || offerRs || 1);
    setQuantityQ(finalQty);
    setOfferRs(finalOffer);
    setQuantityText(String(finalQty));
    setOfferText(String(finalOffer));

    setState("thinking");
    setEditing(false);
    setSavedNotice(false);
    try {
      const res = await postBhavCheck({
        crop: selectedCrop,
        mandi_id: mandi.id,
        quantity_q: finalQty,
        offer_inr_per_q: finalOffer,
        sale_point: salePoint,
        lang,
        quality,
      });
      setResult(res);
      setState("result");
    } catch {
      setState("error");
    }
  };

  const playAudio = () => {
    if (!result || typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const text = `${result.verdict_label}. Fair take-home is ${result.fair_take_home_inr_q} rupees per quintal. Best mandi is ${result.best_mandi_name}.`;
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = lang === "mr" ? "mr-IN" : lang === "hi" ? "hi-IN" : "en-IN";
    window.speechSynthesis.speak(utter);
  };

  return (
    <div className="w-full">
      {/* State 1: Idle */}
      {state === "idle" && (
        <div className="flex flex-col items-center text-center">
          <div className="mb-5 flex flex-wrap items-center justify-center gap-2">
            {CROPS.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelectedCrop(c.id as CropId)}
                className={cn(
                  "min-h-[48px] rounded-full border px-4 py-2 text-xs font-medium transition-colors",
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
              className="min-h-[48px] rounded-full border border-[var(--line-strong)] bg-[var(--surface)] px-4 py-2 text-xs font-medium text-[var(--text)]"
            >
              {MANDIS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>

          <div className="relative my-4 flex items-center justify-center">
            <span
              aria-hidden="true"
              className={cn(
                "absolute rounded-full border border-[var(--line-strong)]",
                compact ? "h-40 w-40" : "h-48 w-48"
              )}
            />
            <span
              aria-hidden="true"
              className={cn(
                "absolute rounded-full border border-[var(--line)]",
                compact ? "h-48 w-48" : "h-56 w-56"
              )}
            />
            <button
              type="button"
              onClick={startListening}
              aria-label={t.bhavCheck.tapToSpeak}
              className={cn(
                "relative z-10 flex flex-col items-center justify-center rounded-full bg-[var(--lime)] text-[var(--lime-ink)] shadow-[0_0_32px_var(--glow-lime)] transition-transform duration-200 hover:scale-[1.02] active:scale-[0.98]",
                compact ? "h-32 w-32" : "h-[168px] w-[168px]"
              )}
            >
              <Mic className={compact ? "h-8 w-8" : "h-11 w-11"} />
              <span className="mt-2 px-3 text-xs font-bold leading-tight">
                {t.bhavCheck.tapToSpeak}
              </span>
            </button>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setEditing(true);
                setState("confirm");
              }}
              className="btn-secondary min-h-[48px] text-xs"
            >
              <Edit3 className="h-4 w-4" />
              {t.bhavCheck.typeInstead}
            </button>
          </div>
        </div>
      )}

      {/* State 2: Listening */}
      {state === "listening" && (
        <div className="flex flex-col items-center py-6 text-center">
          <div className="relative flex items-center justify-center">
            <span className="animate-mic-ring absolute h-40 w-40 rounded-full border border-[var(--lime)]" />
            <span
              className="animate-mic-ring absolute h-48 w-48 rounded-full border border-[var(--lime)]"
              style={{ animationDelay: "0.7s" }}
            />
            <button
              type="button"
              onClick={() => setState("confirm")}
              className="relative z-10 flex h-32 w-32 items-center justify-center rounded-full border-2 border-[var(--lime)] bg-[color-mix(in_srgb,var(--lime)_16%,transparent)] text-[var(--lime)] shadow-[0_0_32px_var(--glow-lime)]"
            >
              <Square className="h-9 w-9 fill-current" />
            </button>
          </div>
          <p className="mt-5 text-sm font-semibold text-[var(--lime)]">
            {t.bhavCheck.listening}
          </p>
          {transcript && (
            <p className="mt-3 max-w-md rounded-xl border border-[var(--line)] bg-[var(--bg)] px-4 py-3 text-sm text-[var(--text)]">
              “{transcript}”
            </p>
          )}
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
              className="min-h-[44px] px-2 text-xs font-semibold text-[var(--lime)] hover:underline"
            >
              {editing ? "Done editing" : t.bhavCheck.editBtn}
            </button>
          </div>

          {editing && (
            <div className="flex gap-2">
              <input
                type="text"
                value={typedSentence}
                onChange={(e) => setTypedSentence(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && typedSentence.trim()) {
                    e.preventDefault();
                    applyParsedTranscript(typedSentence.trim());
                  }
                }}
                placeholder="Type offer e.g. 40 quintal onion, ₹1950"
                className="min-h-[44px] flex-1 rounded-xl border border-[var(--line-strong)] bg-[var(--surface)] px-3.5 text-sm text-[var(--text)] focus:border-[var(--lime)] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  if (typedSentence.trim()) applyParsedTranscript(typedSentence.trim());
                }}
                className="btn-secondary !py-2 px-4 text-xs"
              >
                Parse
              </button>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-3.5">
              <span className="text-[11px] text-[var(--muted)]">{t.bhavCheck.crop}</span>
              {editing ? (
                <select
                  value={selectedCrop}
                  onChange={(e) => setSelectedCrop(e.target.value as CropId)}
                  className="mt-1.5 min-h-[42px] w-full rounded-lg border border-[var(--line-strong)] bg-[var(--surface-solid)] px-2.5 text-sm font-semibold text-[var(--text)] focus:border-[var(--lime)] focus:outline-none"
                >
                  {CROPS.map((c) => (
                    <option key={c.id} value={c.id} className="bg-[var(--surface-solid)] text-[var(--text)]">
                      {c.name[lang]}
                    </option>
                  ))}
                </select>
              ) : (
                <p className="mt-1 text-sm font-semibold text-[var(--text)]">
                  {cropInfo.name[lang]}
                </p>
              )}
            </div>

            <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-3.5">
              <span className="text-[11px] text-[var(--muted)]">{t.bhavCheck.quantity}</span>
              {editing ? (
                <input
                  type="number"
                  min={1}
                  value={quantityText}
                  onChange={(e) => {
                    setQuantityText(e.target.value);
                    const n = Number(e.target.value);
                    if (n >= 1) setQuantityQ(n);
                  }}
                  className="mt-1.5 min-h-[42px] w-full rounded-lg border border-[var(--line-strong)] bg-[var(--surface-solid)] px-2.5 font-mono-num text-sm font-semibold text-[var(--text)] focus:border-[var(--lime)] focus:outline-none"
                />
              ) : (
                <p className="mt-1 font-mono-num text-sm font-semibold text-[var(--text)]">
                  {quantityQ} {t.common.quintal}
                </p>
              )}
            </div>

            <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-3.5">
              <span className="text-[11px] text-[var(--muted)]">{t.bhavCheck.offer}</span>
              {editing ? (
                <input
                  type="number"
                  min={100}
                  value={offerText}
                  onChange={(e) => {
                    setOfferText(e.target.value);
                    const n = Number(e.target.value);
                    if (n >= 100) setOfferRs(n);
                  }}
                  className="mt-1.5 min-h-[42px] w-full rounded-lg border border-[var(--line-strong)] bg-[var(--surface-solid)] px-2.5 font-mono-num text-sm font-semibold text-[var(--lime)] focus:border-[var(--lime)] focus:outline-none"
                />
              ) : (
                <p className="mt-1 font-mono-num text-base font-bold text-[var(--lime)]">
                  {formatINR(offerRs)}
                </p>
              )}
            </div>

            <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-3.5">
              <span className="text-[11px] text-[var(--muted)]">{t.bhavCheck.where}</span>
              <div className="mt-1.5 flex gap-1.5">
                {(["farm", "mandi"] as const).map((pt) => (
                  <button
                    key={pt}
                    type="button"
                    onClick={() => setSalePoint(pt)}
                    className={cn(
                      "min-h-[40px] flex-1 rounded-lg px-2 py-1 text-xs font-medium",
                      salePoint === pt
                        ? "bg-[var(--lime)] text-[var(--lime-ink)]"
                        : "bg-[var(--surface)] text-[var(--muted)]"
                    )}
                  >
                    {pt === "farm" ? t.bhavCheck.farmGate : t.bhavCheck.mandiGate}
                  </button>
                ))}
              </div>
              <div className="mt-2 flex gap-1">
                {(["good", "average", "poor"] as const).map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => setQuality(q)}
                    className={cn(
                      "flex-1 rounded-md px-1.5 py-1 text-[11px] capitalize",
                      quality === q
                        ? "border border-[var(--lime)] text-[var(--lime)]"
                        : "border border-[var(--line)] text-[var(--muted)]"
                    )}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <button type="button" onClick={runCheck} className="btn-primary min-h-[48px] flex-1">
              <Check className="h-4 w-4" />
              {t.bhavCheck.correctBtn}
            </button>
            <button
              type="button"
              onClick={() => setState("idle")}
              className="btn-secondary min-h-[48px]"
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

      {/* Error State */}
      {state === "error" && (
        <ErrorState message="Could not reach /api/v1/bhav-check." onRetry={runCheck} />
      )}

      {/* State 5 & 6: Result & Actions */}
      {state === "result" && result && (
        <div className="space-y-4">
          {result.needs_confirmation ? (
            <div className="rounded-2xl border border-[color-mix(in_srgb,var(--amber)_45%,transparent)] bg-[color-mix(in_srgb,var(--amber)_10%,var(--bg))] p-4 sm:p-5">
              <Badge tone="amber">
                <AlertTriangle className="h-3.5 w-3.5" />
                Confirm offer
              </Badge>
              <p className="mt-2 text-sm text-[var(--text)]">
                {result.confirmation_message ?? "Offer looks outside plausible range. Please double check."}
              </p>
            </div>
          ) : (() => {
            const vCode: VerdictCode = result.verdict ?? "grey";
            const meta = VERDICT_META[vCode];
            const VerdictIcon = meta.icon;
            return (
              <div
                className={cn(
                  "rounded-2xl border p-4 sm:p-5",
                  meta.tone === "lime" &&
                    "border-[color-mix(in_srgb,var(--lime)_45%,transparent)] bg-[color-mix(in_srgb,var(--lime)_10%,var(--bg))]",
                  meta.tone === "amber" &&
                    "border-[color-mix(in_srgb,var(--amber)_45%,transparent)] bg-[color-mix(in_srgb,var(--amber)_10%,var(--bg))]",
                  meta.tone === "coral" &&
                    "border-[color-mix(in_srgb,var(--coral)_45%,transparent)] bg-[color-mix(in_srgb,var(--coral)_10%,var(--bg))]",
                  meta.tone === "muted" &&
                    "border-[var(--line-strong)] bg-[var(--surface-raised)]"
                )}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge tone={meta.tone}>
                    <VerdictIcon className="h-3.5 w-3.5" />
                    {result.verdict_label ?? "Cannot judge reliably"}
                  </Badge>
                  <span className="text-[11px] text-[var(--muted)]">
                    {result.model_label ? `${result.model_label} · ` : ""}
                    {result.reliability ?? "—"} · {result.data_freshness ?? "—"}
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap items-baseline justify-between gap-4">
                  <div>
                    <p className="text-xs text-[var(--muted)]">Buyer offer vs Fair take-home</p>
                    <p className="text-fluid-num font-mono-num font-bold text-[var(--text)]">
                      {result.gap_inr_q != null ? (
                        <>
                          {result.gap_inr_q >= 0
                            ? `+${formatINR(result.gap_inr_q)}`
                            : formatINR(result.gap_inr_q)}
                          <span className="text-sm font-normal text-[var(--muted)]">
                            {t.common.perQuintal}
                          </span>
                        </>
                      ) : (
                        <span className="text-xl text-[var(--muted)]">Not available</span>
                      )}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-[var(--muted)]">Total lot ({quantityQ}q)</p>
                    <p className="font-mono-num text-base font-semibold text-[var(--text)]">
                      {result.gap_total_inr != null ? formatINR(result.gap_total_inr) : "—"}
                    </p>
                  </div>
                </div>
              </div>
            );
          })()}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-4">
              <span className="text-[11px] text-[var(--muted)]">{t.bhavCheck.fairTakeHome}</span>
              <p className="mt-1 font-mono-num text-lg font-bold text-[var(--lime)]">
                {result.fair_take_home_inr_q != null ? (
                  <>
                    {formatINR(result.fair_take_home_inr_q)}
                    <span className="text-xs font-normal text-[var(--muted)]">/q</span>
                  </>
                ) : (
                  "—"
                )}
              </p>
            </div>
            <div className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-4">
              <span className="text-[11px] text-[var(--muted)]">{t.bhavCheck.waitAdvice}</span>
              <p className="mt-1 text-sm font-semibold text-[var(--text)]">
                {result.wait_advice ?? "—"}
              </p>
            </div>
            <div className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-4">
              <span className="text-[11px] text-[var(--muted)]">{t.bhavCheck.bestMandi}</span>
              <p className="mt-1 text-sm font-semibold text-[var(--text)]">
                {result.best_mandi_name
                  ? `${result.best_mandi_name} (${result.best_mandi_distance_km} km)`
                  : "—"}
              </p>
            </div>
          </div>

          <div className="flex items-start justify-between gap-3 rounded-xl border border-[var(--line)] bg-[var(--bg)] px-4 py-3 text-xs">
            <div className="flex items-start gap-2">
              <HelpCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--lime)]" />
              <span className="text-[var(--text)]">{result.reason_sentence}</span>
            </div>
            <Link
              href={`/farmer/why/${mandi.id}`}
              className="shrink-0 font-semibold text-[var(--lime)] hover:underline"
            >
              {t.bhavCheck.whyBtn}
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={playAudio} className="btn-secondary min-h-[48px] !px-3.5 text-xs">
              <Volume2 className="h-4 w-4" />
              {t.bhavCheck.playAudio}
            </button>
            <button
              type="button"
              onClick={() => {
                if (navigator.share) {
                  navigator.share({
                    title: "Tarazu Bhav Check",
                    text: `${cropInfo.name.en}: Offer ${formatINR(offerRs)}/q vs Fair ${result.fair_take_home_inr_q != null ? formatINR(result.fair_take_home_inr_q) : "—"}/q (${result.verdict_label ?? ""})`,
                  });
                }
              }}
              className="btn-secondary min-h-[48px] !px-3.5 text-xs"
            >
              <Share2 className="h-4 w-4" />
              {t.bhavCheck.shareWhatsApp}
            </button>
            {isGuest ? (
              <Link href="/farmer/signup" className="btn-secondary min-h-[48px] !px-3.5 text-xs">
                <Bookmark className="h-4 w-4" />
                {t.bhavCheck.saveBtn}
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => setSavedNotice(true)}
                className="btn-secondary min-h-[48px] !px-3.5 text-xs"
              >
                <Bookmark className="h-4 w-4" />
                {savedNotice ? "Saved!" : t.bhavCheck.saveBtn}
              </button>
            )}
            <button
              type="button"
              onClick={() => setState("idle")}
              className="btn-secondary min-h-[48px] !px-3.5 text-xs"
            >
              <RotateCcw className="h-4 w-4" />
              {t.bhavCheck.newCheck}
            </button>
            <Link href="/farmer/sell" className="btn-primary ml-auto min-h-[48px] !px-4 text-xs">
              {t.bhavCheck.openPlanner}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
