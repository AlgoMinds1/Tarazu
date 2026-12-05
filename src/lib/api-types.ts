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
  reliability: MandiInfo["reliability"];
  lower_bound: number;
  median: number;
  upper_bound: number;
  series: ForecastPoint[];
  shap_reasons: ShapReason[];
  is_mock: boolean;
}

export interface BhavCheckRequest {
  crop: CropId;
  mandi_id: string;
  quantity_q: number;
  offer_inr_per_q: number;
  sale_point: "farm" | "mandi";
  lang: "en" | "hi" | "mr";
}

export type VerdictCode = "green" | "amber" | "red" | "grey";

export interface BhavCheckResponse {
  verdict: VerdictCode;
  verdict_label: string;
  fair_take_home_inr_q: number;
  gap_inr_q: number;
  gap_total_inr: number;
  best_mandi_id: string;
  best_mandi_name: string;
  best_mandi_distance_km: number;
  wait_advice: string;
  reason_sentence: string;
  reliability: MandiInfo["reliability"];
  data_freshness: string;
  unit: string;
  is_mock: boolean;
}

export interface TrustLedgerApiResponse extends PaginatedResponse<TrustRow> {
  beat_baseline_pct: number;
  interval_coverage_pct: number;
  forecasts_scored: number;
}
