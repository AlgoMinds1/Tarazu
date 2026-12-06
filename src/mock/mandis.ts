export type CropId = "onion" | "tomato" | "potato";

export interface CropInfo {
  id: CropId;
  name: { en: string; hi: string; mr: string };
  unit: string;
  typicalRange: [number, number];
}

export const CROPS: CropInfo[] = [
  {
    id: "onion",
    name: { en: "Onion", hi: "प्याज़", mr: "कांदा" },
    unit: "₹/q",
    typicalRange: [1200, 3200],
  },
  {
    id: "tomato",
    name: { en: "Tomato", hi: "टमाटर", mr: "टोमॅटो" },
    unit: "₹/q",
    typicalRange: [900, 2800],
  },
  {
    id: "potato",
    name: { en: "Potato", hi: "आलू", mr: "बटाटा" },
    unit: "₹/q",
    typicalRange: [1100, 2200],
  },
];

export interface MandiInfo {
  id: string;
  name: string;
  district: string;
  state: string;
  distanceKm: number;
  lat: number;
  lng: number;
  eligible?: boolean;
  eligible_crops?: string[];
  primaryVariety?: Partial<Record<CropId, string | null>>;
  model_name?: string | null;
  model_label?: string | null;
  latestModalPrice: Record<CropId, number>;
  predicted7dMedian: Record<CropId, number>;
  predicted7dLower: Record<CropId, number>;
  predicted7dUpper: Record<CropId, number>;
  arrivalsTodayQ: Record<CropId, number>;
  arrivalsAnomalyZ: Record<CropId, number>;
  dpi: Record<CropId, number>;
  pressureLabel: "Demand Pull" | "Balanced" | "Supply Glut";
  reliability: "High" | "Moderate" | "Baseline Fallback";
  dataFreshness: string;
  isStale?: boolean;
  transportPerQ: number;
  commissionPct: number;
  handlingPerQ: number;
  shrinkagePct: number;
}

export const MANDIS: MandiInfo[] = [
  {
    id: "lasalgaon",
    name: "Lasalgaon",
    district: "Nashik",
    state: "Maharashtra",
    distanceKm: 18,
    lat: 20.145,
    lng: 74.228,
    latestModalPrice: { onion: 2450, tomato: 1850, potato: 1620 },
    predicted7dMedian: { onion: 2780, tomato: 1920, potato: 1680 },
    predicted7dLower: { onion: 2590, tomato: 1740, potato: 1560 },
    predicted7dUpper: { onion: 2980, tomato: 2110, potato: 1810 },
    arrivalsTodayQ: { onion: 14200, tomato: 3100, potato: 2400 },
    arrivalsAnomalyZ: { onion: -0.6, tomato: 0.3, potato: -0.1 },
    dpi: { onion: 1.42, tomato: 0.45, potato: 0.12 },
    pressureLabel: "Demand Pull",
    reliability: "High",
    dataFreshness: "4 Dec 2026",
    transportPerQ: 65,
    commissionPct: 4.0,
    handlingPerQ: 35,
    shrinkagePct: 1.5,
  },
  {
    id: "pimpalgaon",
    name: "Pimpalgaon Baswant",
    district: "Nashik",
    state: "Maharashtra",
    distanceKm: 32,
    lat: 20.167,
    lng: 73.987,
    latestModalPrice: { onion: 2510, tomato: 1980, potato: 1650 },
    predicted7dMedian: { onion: 2820, tomato: 2050, potato: 1700 },
    predicted7dLower: { onion: 2630, tomato: 1860, potato: 1580 },
    predicted7dUpper: { onion: 3040, tomato: 2240, potato: 1840 },
    arrivalsTodayQ: { onion: 11800, tomato: 4800, potato: 1900 },
    arrivalsAnomalyZ: { onion: -0.4, tomato: 0.9, potato: 0.2 },
    dpi: { onion: 1.28, tomato: 0.62, potato: 0.18 },
    pressureLabel: "Demand Pull",
    reliability: "High",
    dataFreshness: "4 Dec 2026",
    transportPerQ: 95,
    commissionPct: 4.0,
    handlingPerQ: 35,
    shrinkagePct: 1.8,
  },
  {
    id: "pune",
    name: "Pune",
    district: "Pune",
    state: "Maharashtra",
    distanceKm: 185,
    lat: 18.494,
    lng: 73.867,
    latestModalPrice: { onion: 2680, tomato: 1720, potato: 1790 },
    predicted7dMedian: { onion: 2890, tomato: 1610, potato: 1840 },
    predicted7dLower: { onion: 2650, tomato: 1410, potato: 1700 },
    predicted7dUpper: { onion: 3150, tomato: 1830, potato: 1990 },
    arrivalsTodayQ: { onion: 9400, tomato: 8900, potato: 6200 },
    arrivalsAnomalyZ: { onion: 0.2, tomato: 2.35, potato: 0.5 },
    dpi: { onion: 0.85, tomato: -1.15, potato: 0.34 },
    pressureLabel: "Supply Glut",
    reliability: "High",
    dataFreshness: "4 Dec 2026",
    transportPerQ: 240,
    commissionPct: 5.0,
    handlingPerQ: 45,
    shrinkagePct: 2.5,
  },
  {
    id: "solapur",
    name: "Solapur",
    district: "Solapur",
    state: "Maharashtra",
    distanceKm: 290,
    lat: 17.659,
    lng: 75.906,
    latestModalPrice: { onion: 2290, tomato: 1640, potato: 1540 },
    predicted7dMedian: { onion: 2410, tomato: 1690, potato: 1570 },
    predicted7dLower: { onion: 2180, tomato: 1490, potato: 1440 },
    predicted7dUpper: { onion: 2640, tomato: 1900, potato: 1710 },
    arrivalsTodayQ: { onion: 18400, tomato: 2600, potato: 1800 },
    arrivalsAnomalyZ: { onion: 2.48, tomato: 0.4, potato: -0.2 },
    dpi: { onion: -1.34, tomato: 0.15, potato: -0.1 },
    pressureLabel: "Supply Glut",
    reliability: "Moderate",
    dataFreshness: "4 Dec 2026",
    transportPerQ: 340,
    commissionPct: 4.5,
    handlingPerQ: 40,
    shrinkagePct: 3.0,
  },
  {
    id: "yeola",
    name: "Yeola",
    district: "Nashik",
    state: "Maharashtra",
    distanceKm: 42,
    lat: 20.042,
    lng: 74.489,
    latestModalPrice: { onion: 2380, tomato: 1790, potato: 1590 },
    predicted7dMedian: { onion: 2420, tomato: 1810, potato: 1600 },
    predicted7dLower: { onion: 2150, tomato: 1580, potato: 1450 },
    predicted7dUpper: { onion: 2690, tomato: 2040, potato: 1750 },
    arrivalsTodayQ: { onion: 6100, tomato: 1200, potato: 900 },
    arrivalsAnomalyZ: { onion: 0.1, tomato: -0.2, potato: 0.0 },
    dpi: { onion: 0.31, tomato: 0.1, potato: 0.05 },
    pressureLabel: "Balanced",
    reliability: "Baseline Fallback",
    dataFreshness: "29 Nov 2026",
    isStale: true,
    transportPerQ: 110,
    commissionPct: 4.0,
    handlingPerQ: 35,
    shrinkagePct: 1.8,
  },
];

export interface ForecastPoint {
  date: string;
  actual?: number;
  median?: number;
  lower?: number;
  upper?: number;
  baseline?: number;
  arrivalsActual?: number;
  arrivalsForecast?: number;
}

export const FORECAST_SERIES_14D: ForecastPoint[] = [
  { date: "25 Nov", actual: 2210, arrivalsActual: 15400 },
  { date: "26 Nov", actual: 2260, arrivalsActual: 15100 },
  { date: "27 Nov", actual: 2290, arrivalsActual: 14800 },
  { date: "28 Nov", actual: 2340, arrivalsActual: 14600 },
  { date: "29 Nov", actual: 2310, arrivalsActual: 15000 },
  { date: "30 Nov", actual: 2380, arrivalsActual: 14500 },
  { date: "1 Dec", actual: 2400, arrivalsActual: 14300 },
  { date: "2 Dec", actual: 2420, arrivalsActual: 14400 },
  { date: "3 Dec", actual: 2440, arrivalsActual: 14100 },
  { date: "4 Dec", actual: 2450, median: 2450, lower: 2450, upper: 2450, baseline: 2450, arrivalsActual: 14200, arrivalsForecast: 14200 },
  { date: "5 Dec", median: 2490, lower: 2380, upper: 2600, baseline: 2450, arrivalsForecast: 13800 },
  { date: "6 Dec", median: 2540, lower: 2410, upper: 2680, baseline: 2440, arrivalsForecast: 13400 },
  { date: "7 Dec", median: 2610, lower: 2450, upper: 2770, baseline: 2460, arrivalsForecast: 12900 },
  { date: "8 Dec", median: 2660, lower: 2480, upper: 2840, baseline: 2450, arrivalsForecast: 12500 },
  { date: "9 Dec", median: 2710, lower: 2520, upper: 2900, baseline: 2470, arrivalsForecast: 12100 },
  { date: "10 Dec", median: 2750, lower: 2560, upper: 2940, baseline: 2450, arrivalsForecast: 11800 },
  { date: "11 Dec", median: 2780, lower: 2590, upper: 2980, baseline: 2460, arrivalsForecast: 11500 },
  { date: "12 Dec", median: 2810, lower: 2600, upper: 3020, baseline: 2450, arrivalsForecast: 11400 },
  { date: "13 Dec", median: 2840, lower: 2610, upper: 3070, baseline: 2440, arrivalsForecast: 11200 },
  { date: "14 Dec", median: 2860, lower: 2610, upper: 3110, baseline: 2450, arrivalsForecast: 11000 },
  { date: "15 Dec", median: 2890, lower: 2620, upper: 3160, baseline: 2460, arrivalsForecast: 10900 },
  { date: "16 Dec", median: 2870, lower: 2590, upper: 3150, baseline: 2450, arrivalsForecast: 11300 },
  { date: "17 Dec", median: 2850, lower: 2560, upper: 3140, baseline: 2440, arrivalsForecast: 11600 },
  { date: "18 Dec", median: 2830, lower: 2540, upper: 3120, baseline: 2450, arrivalsForecast: 11900 },
];

export interface ShapReason {
  feature: string;
  impactRs: number;
  direction: "up" | "down";
  explanation: { en: string; hi: string; mr: string };
}

export const SHAP_REASONS: ShapReason[] = [
  {
    feature: "7d Arrival Drop (-14%)",
    impactRs: 145,
    direction: "up",
    explanation: {
      en: "Lower expected arrivals at Lasalgaon over the next 7 days push prices up.",
      hi: "अगले 7 दिनों में लासलगांव में कम आवक से भाव ऊपर जा रहे हैं।",
      mr: "पुढील ७ दिवसांत लासलगावमधील आवक घटल्याने दर वाढत आहेत.",
    },
  },
  {
    feature: "Wedding Season Demand Pull (DPI +1.42)",
    impactRs: 95,
    direction: "up",
    explanation: {
      en: "Stronger buying without a supply drop signals wedding-season demand pull.",
      hi: "आपूर्ति में कमी के बिना मजबूत खरीदारी शादी सीज़न की मांग दर्शाती है।",
      mr: "आवक स्थिर असतानाही वाढलेली खरेदी लग्नसराईची मागणी दर्शवते.",
    },
  },
  {
    feature: "Solapur Glut Spillover",
    impactRs: -60,
    direction: "down",
    explanation: {
      en: "Heavy arrivals in Solapur slightly cap upside in nearby Nashik markets.",
      hi: "सोलापुर में भारी आवक से नज़दीकी नासिक मंडियों में बढ़त थोड़ी सीमित है।",
      mr: "सोलापूरमधील जास्त आवकेमुळे नाशिक बाजारातील वाढ थोडी मर्यादित आहे.",
    },
  },
  {
    feature: "Dry Weather Outlook (0 mm)",
    impactRs: 45,
    direction: "up",
    explanation: {
      en: "Clear harvest weather lowers spoilage risk and supports holding for 5–7 days.",
      hi: "साफ मौसम से खराब होने का जोखिम कम है और 5-7 दिन रुकना सुरक्षित है।",
      mr: "कोरड्या हवामानामुळे नुकसान कमी आहे व ५-७ दिवस थांबणे सुरक्षित आहे.",
    },
  },
  {
    feature: "Export Policy Stability",
    impactRs: 30,
    direction: "up",
    explanation: {
      en: "No new export duty changes recorded in the last 14 days.",
      hi: "पिछले 14 दिनों में निर्यात शुल्क में कोई नया बदलाव नहीं हुआ।",
      mr: "मागील १४ दिवसांत निर्यात शुल्कात कोणताही नवीन बदल झालेला नाही.",
    },
  },
];

export interface TrustRow {
  id: string;
  mandi: string;
  crop: string;
  weekOf: string;
  predictedMedian: number;
  predictedRange: [number, number];
  actualModal: number;
  errorPct: number;
  inInterval: boolean;
  beatBaseline: boolean;
  status: "ML Model" | "Baseline Fallback";
}

export const TRUST_LEDGER_ROWS: TrustRow[] = [
  { id: "t1", mandi: "Lasalgaon", crop: "Onion (Red)", weekOf: "24 Nov 2026", predictedMedian: 2410, predictedRange: [2240, 2580], actualModal: 2450, errorPct: 1.6, inInterval: true, beatBaseline: true, status: "ML Model" },
  { id: "t2", mandi: "Pimpalgaon Baswant", crop: "Onion (Red)", weekOf: "24 Nov 2026", predictedMedian: 2490, predictedRange: [2310, 2670], actualModal: 2510, errorPct: 0.8, inInterval: true, beatBaseline: true, status: "ML Model" },
  { id: "t3", mandi: "Pune", crop: "Tomato", weekOf: "24 Nov 2026", predictedMedian: 1890, predictedRange: [1680, 2100], actualModal: 1720, errorPct: 9.9, inInterval: true, beatBaseline: false, status: "ML Model" },
  { id: "t4", mandi: "Solapur", crop: "Onion (Red)", weekOf: "24 Nov 2026", predictedMedian: 2340, predictedRange: [2150, 2530], actualModal: 2290, errorPct: 2.2, inInterval: true, beatBaseline: true, status: "ML Model" },
  { id: "t5", mandi: "Yeola", crop: "Onion (Red)", weekOf: "24 Nov 2026", predictedMedian: 2380, predictedRange: [2160, 2600], actualModal: 2380, errorPct: 0.0, inInterval: true, beatBaseline: false, status: "Baseline Fallback" },
  { id: "t6", mandi: "Lasalgaon", crop: "Onion (Red)", weekOf: "17 Nov 2026", predictedMedian: 2280, predictedRange: [2100, 2460], actualModal: 2210, errorPct: 3.2, inInterval: true, beatBaseline: true, status: "ML Model" },
  { id: "t7", mandi: "Pune", crop: "Onion", weekOf: "17 Nov 2026", predictedMedian: 2560, predictedRange: [2350, 2770], actualModal: 2680, errorPct: 4.5, inInterval: true, beatBaseline: true, status: "ML Model" },
  { id: "t8", mandi: "Solapur", crop: "Tomato", weekOf: "17 Nov 2026", predictedMedian: 1710, predictedRange: [1520, 1900], actualModal: 1640, errorPct: 4.3, inInterval: true, beatBaseline: true, status: "ML Model" },
];

export interface EventItem {
  id: string;
  date: string;
  title: string;
  category: "Festival" | "Fasting" | "Policy";
  historicalPriceEffectPct: number;
  sampleSizeYears: number;
  note: string;
}

export const EVENTS: EventItem[] = [
  { id: "e1", date: "2026-12-10", title: "Peak Wedding Season (Margashirsha)", category: "Festival", historicalPriceEffectPct: 8.4, sampleSizeYears: 6, note: "Urban wholesale demand for Nashik red onion rises 12–18%." },
  { id: "e2", date: "2026-12-25", title: "Year-End Retail & Hospitality Surge", category: "Festival", historicalPriceEffectPct: 5.1, sampleSizeYears: 5, note: "Tomato & potato off-take rises in Pune and Mumbai corridors." },
  { id: "e3", date: "2026-11-15", title: "NAFED Buffer Stock Release Check", category: "Policy", historicalPriceEffectPct: -6.2, sampleSizeYears: 3, note: "Coordinated buffer releases historically cap sudden onion spikes." },
  { id: "e4", date: "2026-08-18", title: "Shravan Fasting Period", category: "Fasting", historicalPriceEffectPct: -9.5, sampleSizeYears: 7, note: "Household onion consumption dips sharply during Shravan." },
];

export const WEATHER_14D = [
  { day: "5 Dec", tempMax: 29, tempMin: 14, rainMm: 0, condition: "Clear" },
  { day: "6 Dec", tempMax: 30, tempMin: 15, rainMm: 0, condition: "Clear" },
  { day: "7 Dec", tempMax: 29, tempMin: 14, rainMm: 0, condition: "Clear" },
  { day: "8 Dec", tempMax: 28, tempMin: 13, rainMm: 0, condition: "Sunny" },
  { day: "9 Dec", tempMax: 28, tempMin: 14, rainMm: 2, condition: "Partly Cloudy" },
  { day: "10 Dec", tempMax: 27, tempMin: 15, rainMm: 6, condition: "Light Shower" },
  { day: "11 Dec", tempMax: 28, tempMin: 14, rainMm: 0, condition: "Clear" },
  { day: "12 Dec", tempMax: 29, tempMin: 13, rainMm: 0, condition: "Clear" },
];
