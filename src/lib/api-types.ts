import type { CropId, ForecastPoint, MandiInfo, ShapReason, TrustRow } from "@/mock/mandis";

export interface PaginatedResponse<T> {
  items: T[];
  page: number;
  limit: number;
  total: number;
  next: number | null;
  data_freshness: string;
  is_mock: boolean;
}

export interface ForecastApiResponse {
  mandi_id: string;
  crop: CropId;
  horizon: 7 | 14;
  unit: string;
  data_freshness: string;
  reliability: MandiInfo["reliability"] | null;
  model_name?: string | null;
  model_label?: string | null;
  lower_bound: number | null;
  median: number | null;
  upper_bound: number | null;
  arrivals_forecast?: number | null;
  series: ForecastPoint[];
  shap_reasons: ShapReason[];
  sentences?: Record<string, string>;
  is_mock: boolean;
}

export interface BhavCheckRequest {
  crop: CropId;
  mandi_id: string;
  quantity_q: number;
  offer_inr_per_q: number;
  sale_point: "farm" | "mandi";
  lang: "en" | "hi" | "mr";
  quality?: "good" | "average" | "poor";
}

export type VerdictCode = "green" | "amber" | "red" | "grey";

export interface BhavCheckResponse {
  eligible?: boolean;
  needs_confirmation?: boolean;
  confirmation_message?: string;
  verdict: VerdictCode | null;
  verdict_label: string | null;
  fair_take_home_inr_q: number | null;
  gap_inr_q: number | null;
  gap_total_inr: number | null;
  best_mandi_id: string | null;
  best_mandi_name: string | null;
  best_mandi_distance_km: number | null;
  wait_advice: string | null;
  reason_sentence: string | null;
  reliability: string | null;
  model_name?: string | null;
  model_label?: string | null;
  data_freshness: string | null;
  unit: string;
  is_mock: boolean;
}

export interface TrustLedgerApiResponse extends PaginatedResponse<TrustRow> {
  beat_baseline_pct: number;
  interval_coverage_pct: number;
  forecasts_scored: number;
}
