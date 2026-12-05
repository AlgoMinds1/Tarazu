import type { VerdictCode } from "./api-types";
import type { MandiInfo } from "../mock/mandis";

export interface TakeHomeInput {
  grossPerQ: number;
  transportPerQ: number;
  commissionPct: number;
  handlingPerQ: number;
  shrinkagePct: number;
  waitDays?: number;
  holdingPerDay?: number;
  salePoint?: "farm" | "mandi";
  pooled?: boolean;
}

export interface TakeHomeBreakdown {
  grossPerQ: number;
  transportPerQ: number;
  commissionPerQ: number;
  handlingPerQ: number;
  shrinkagePerQ: number;
  holdingPerQ: number;
  totalCostPerQ: number;
  netPerQ: number;
}

export function calculateTakeHome(input: TakeHomeInput): TakeHomeBreakdown {
  const waitDays = input.waitDays ?? 0;
  const holdingPerDay = input.holdingPerDay ?? 8;
  const salePoint = input.salePoint ?? "farm";
  const pooled = input.pooled ?? false;

  const baseTransport = salePoint === "mandi" ? 0 : input.transportPerQ;
  const transportPerQ = pooled ? Math.round(baseTransport * 0.65) : baseTransport;
  const commissionPerQ = Math.round((input.grossPerQ * input.commissionPct) / 100);
  const shrinkagePerQ = Math.round(
    (input.grossPerQ * (input.shrinkagePct + waitDays * 0.15)) / 100
  );
  const holdingPerQ = waitDays * holdingPerDay;
  const totalCostPerQ =
    transportPerQ +
    commissionPerQ +
    input.handlingPerQ +
    shrinkagePerQ +
    holdingPerQ;

  return {
    grossPerQ: input.grossPerQ,
    transportPerQ,
    commissionPerQ,
    handlingPerQ: input.handlingPerQ,
    shrinkagePerQ,
    holdingPerQ,
    totalCostPerQ,
    netPerQ: input.grossPerQ - totalCostPerQ,
  };
}

export function evaluateVerdict(params: {
  offerPerQ: number;
  fairTakeHomePerQ: number;
  isStale?: boolean;
  reliability: MandiInfo["reliability"];
}): VerdictCode {
  if (params.isStale || params.reliability === "Baseline Fallback") {
    return "grey";
  }
  const gapPct =
    ((params.fairTakeHomePerQ - params.offerPerQ) / params.fairTakeHomePerQ) * 100;
  if (gapPct > 15) return "red";
  if (gapPct > 5) return "amber";
  return "green";
}
