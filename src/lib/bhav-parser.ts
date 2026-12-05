import type { CropId } from "../mock/mandis";

export interface ParsedBhavUtterance {
  crop: CropId | null;
  mandiId: string | null;
  quantityQ: number | null;
  offerInrPerQ: number | null;
  salePoint: "farm" | "mandi";
  confidence: "high" | "medium" | "low";
}

const DEVANAGARI_DIGITS: Record<string, string> = {
  "०": "0",
  "१": "1",
  "२": "2",
  "३": "3",
  "४": "4",
  "५": "5",
  "६": "6",
  "७": "7",
  "८": "8",
  "९": "9",
};

const WORD_NUMBERS: [RegExp, number][] = [
  [/अडीच\s*हजार|ढाई\s*हजार/gu, 2500],
  [/दीड\s*हजार|डेढ़\s*हजार/gu, 1500],
  [/तीन\s*हजार/gu, 3000],
  [/दोन\s*हजार|दो\s*हजार/gu, 2000],
  [/एक\s*हजार/gu, 1000],
  [/सव्वीस\s*शे|छब्बीस\s*सौ/gu, 2600],
  [/पंचवीस\s*शे|पच्चीस\s*सौ/gu, 2500],
  [/चोवीस\s*शे|चौबीस\s*सौ/gu, 2400],
  [/तेवीस\s*शे|तेईस\s*सौ/gu, 2300],
  [/बावीस\s*शे|बाईस\s*सौ/gu, 2200],
  [/एकवीस\s*शे|इक्कीस\s*सौ/gu, 2100],
  [/एकोणीस\s*शे\s*पन्नास|उन्नीस\s*सौ\s*पचास/gu, 1950],
  [/एकोणीस\s*शे|उन्नीस\s*सौ/gu, 1900],
  [/अठरा\s*शे\s*पन्नास|अठारह\s*सौ\s*पचास/gu, 1850],
  [/अठरा\s*शे|अठारह\s*सौ/gu, 1800],
  [/सतरा\s*शे|सत्रह\s*सौ/gu, 1700],
  [/सोळा\s*शे|सोलह\s*सौ/gu, 1600],
  [/पंधरा\s*शे|पंद्रह\s*सौ/gu, 1500],
  [/चौदा\s*शे|चौदह\s*सौ/gu, 1400],
  [/तेरा\s*शे|तेरह\s*सौ/gu, 1300],
  [/बारा\s*शे|बारह\s*सौ/gu, 1200],
  [/अकरा\s*शे|ग्यारह\s*सौ/gu, 1100],
  [/शंभर|एक\s*सौ/gu, 100],
  [/ऐंशी|अस्सी/gu, 80],
  [/सत्तर/gu, 70],
  [/साठ/gu, 60],
  [/पन्नास|पचास|fifty/gi, 50],
  [/चाळीस|चालीस|forty/gi, 40],
  [/तीस|thirty/gi, 30],
  [/पंचवीस|पच्चीस|twenty[\s-]five/gi, 25],
  [/वीस|बीस|twenty/gi, 20],
  [/पंधरा|पंद्रह|fifteen/gi, 15],
  [/दहा|दस|ten/gi, 10],
  [/पाच|पांच|five/gi, 5],
];

function normalizeDigits(text: string): string {
  return text
    .replace(/[०-९]/g, (d) => DEVANAGARI_DIGITS[d] ?? d)
    .replace(/,/g, "");
}

export function parseBhavUtterance(rawText: string): ParsedBhavUtterance {
  let normalized = normalizeDigits(rawText.trim());

  // Replace known number words with digits
  for (const [pattern, value] of WORD_NUMBERS) {
    normalized = normalized.replace(pattern, ` ${value} `);
  }

  const lower = normalized.toLowerCase();

  // Crop detection
  let crop: CropId | null = null;
  if (/(onion|kanda|pyaz|कांदा|प्याज़|प्याज)/i.test(lower)) crop = "onion";
  else if (/(tomato|tamatar|टमाटर|टोमॅटो)/i.test(lower)) crop = "tomato";
  else if (/(potato|batata|aloo|बटाटा|आलू)/i.test(lower)) crop = "potato";

  // Mandi detection
  let mandiId: string | null = null;
  if (/(lasalgaon|लासलगाव|लासलगांव)/i.test(lower)) mandiId = "lasalgaon";
  else if (/(pimpalgaon|पिंपळगाव|पिंपलगांव)/i.test(lower)) mandiId = "pimpalgaon";
  else if (/(pune|gultekdi|पुणे|गुलटेकडी)/i.test(lower)) mandiId = "pune";
  else if (/(solapur|सोलापूर|सोलापुर)/i.test(lower)) mandiId = "solapur";
  else if (/(yeola|येवला)/i.test(lower)) mandiId = "yeola";

  // Sale point (check mandi/market first so "mandi gate" resolves to mandi)
  const salePoint: "farm" | "mandi" =
    /(mandi|market|मंडी)/i.test(lower) &&
    !/(farm|village|खेत|शेत|बांधावर)/i.test(lower)
      ? "mandi"
      : "farm";

  // Extract all numeric values
  const nums = Array.from(normalized.matchAll(/\b\d+(\.\d+)?\b/g)).map((m) =>
    Math.round(Number(m[0]))
  );

  let quantityQ: number | null = null;
  let offerInrPerQ: number | null = null;

  for (const n of nums) {
    if (n >= 400 && offerInrPerQ === null) {
      offerInrPerQ = n;
    } else if (n > 0 && n < 400 && quantityQ === null) {
      quantityQ = n;
    }
  }

  const hits = [crop !== null, quantityQ !== null, offerInrPerQ !== null].filter(Boolean).length;
  const confidence = hits === 3 ? "high" : hits >= 2 ? "medium" : "low";

  return {
    crop,
    mandiId,
    quantityQ,
    offerInrPerQ,
    salePoint,
    confidence,
  };
}
