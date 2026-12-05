import test from "node:test";
import assert from "node:assert/strict";
import { parseBhavUtterance } from "../src/lib/bhav-parser.ts";
import { calculateTakeHome, evaluateVerdict } from "../src/lib/take-home.ts";

const SCRIPTED_PHRASES = [
  // English (10)
  { text: "40 quintal onion buyer offering 1950 at farm gate", crop: "onion", qty: 40, offer: 1950, point: "farm" },
  { text: "25 quintal tomato 1400 rupees mandi gate", crop: "tomato", qty: 25, offer: 1400, point: "mandi" },
  { text: "50 q potato at 1600 in Lasalgaon", crop: "potato", qty: 50, offer: 1600, mandi: "lasalgaon" },
  { text: "30 quintal red onion 2200 Pune", crop: "onion", qty: 30, offer: 2200, mandi: "pune" },
  { text: "15 quintal tomato 1850 Solapur", crop: "tomato", qty: 15, offer: 1850, mandi: "solapur" },
  { text: "20 quintal potato 1500 Pimpalgaon", crop: "potato", qty: 20, offer: 1500, mandi: "pimpalgaon" },
  { text: "10 q onion 2400 Yeola mandi", crop: "onion", qty: 10, offer: 2400, mandi: "yeola", point: "mandi" },
  { text: "forty quintal onion 2000", crop: "onion", qty: 40, offer: 2000 },
  { text: "fifty quintal tomato 1700", crop: "tomato", qty: 50, offer: 1700 },
  { text: "twenty quintal potato 1300", crop: "potato", qty: 20, offer: 1300 },
  // Hindi (10)
  { text: "चालीस क्विंटल प्याज उन्नीस सौ पचास रुपये खेत पर", crop: "onion", qty: 40, offer: 1950, point: "farm" },
  { text: "बीस क्विंटल टमाटर पंद्रह सौ रुपये मंडी", crop: "tomato", qty: 20, offer: 1500, point: "mandi" },
  { text: "पचास क्विंटल आलू सोलह सौ रुपये", crop: "potato", qty: 50, offer: 1600 },
  { text: "तीस क्विंटल प्याज दो हजार रुपये लासलगांव", crop: "onion", qty: 30, offer: 2000, mandi: "lasalgaon" },
  { text: "पच्चीस क्विंटल टमाटर अठारह सौ पुणे", crop: "tomato", qty: 25, offer: 1800, mandi: "pune" },
  { text: "दस क्विंटल आलू चौदह सौ सोलापुर", crop: "potato", qty: 10, offer: 1400, mandi: "solapur" },
  { text: "40 क्विंटल प्याज 2100 रुपये", crop: "onion", qty: 40, offer: 2100 },
  { text: "15 क्विंटल टमाटर 1200 रुपये", crop: "tomato", qty: 15, offer: 1200 },
  { text: "60 क्विंटल आलू 1700 रुपये", crop: "potato", qty: 60, offer: 1700 },
  { text: "5 क्विंटल प्याज 2500 रुपये", crop: "onion", qty: 5, offer: 2500 },
  // Marathi (10)
  { text: "चाळीस क्विंटल लाल कांदा एकोणीसशे पन्नास रुपये शेत बांधावर", crop: "onion", qty: 40, offer: 1950, point: "farm" },
  { text: "वीस क्विंटल टोमॅटो पंधराशे रुपये मंडी", crop: "tomato", qty: 20, offer: 1500, point: "mandi" },
  { text: "पन्नास क्विंटल बटाटा सोळाशे रुपये", crop: "potato", qty: 50, offer: 1600 },
  { text: "तीस क्विंटल कांदा दोन हजार रुपये लासलगाव", crop: "onion", qty: 30, offer: 2000, mandi: "lasalgaon" },
  { text: "पंचवीस क्विंटल टोमॅटो अठराशे पुणे", crop: "tomato", qty: 25, offer: 1800, mandi: "pune" },
  { text: "दहा क्विंटल बटाटा चौदाशे सोलापूर", crop: "potato", qty: 10, offer: 1400, mandi: "solapur" },
  { text: "४० क्विंटल कांदा २२०० रुपये", crop: "onion", qty: 40, offer: 2200 },
  { text: "१५ क्विंटल टोमॅटो १३०० रुपये", crop: "tomato", qty: 15, offer: 1300 },
  { text: "६० क्विंटल बटाटा १७०० रुपये", crop: "potato", qty: 60, offer: 1700 },
  { text: "५ क्विंटल कांदा अडीच हजार रुपये", crop: "onion", qty: 5, offer: 2500 },
];

test("Bhav Check parser handles all 30 scripted EN/HI/MR phrases", () => {
  for (const p of SCRIPTED_PHRASES) {
    const res = parseBhavUtterance(p.text);
    assert.equal(res.crop, p.crop, `Crop mismatch for: ${p.text}`);
    assert.equal(res.quantityQ, p.qty, `Qty mismatch for: ${p.text}`);
    assert.equal(res.offerInrPerQ, p.offer, `Offer mismatch for: ${p.text}`);
    if (p.mandi) assert.equal(res.mandiId, p.mandi, `Mandi mismatch for: ${p.text}`);
    if (p.point) assert.equal(res.salePoint, p.point, `SalePoint mismatch for: ${p.text}`);
  }
});

test("Take-Home arithmetic matches hand-calculated values", () => {
  const res = calculateTakeHome({
    grossPerQ: 2500,
    transportPerQ: 100,
    commissionPct: 4,
    handlingPerQ: 35,
    shrinkagePct: 2,
    waitDays: 0,
    salePoint: "farm",
    pooled: false,
  });
  // commission = 100, shrinkage = 50, transport = 100, handling = 35 => totalCost = 285, net = 2215
  assert.equal(res.commissionPerQ, 100);
  assert.equal(res.shrinkagePerQ, 50);
  assert.equal(res.totalCostPerQ, 285);
  assert.equal(res.netPerQ, 2215);

  const pooled = calculateTakeHome({
    grossPerQ: 2500,
    transportPerQ: 100,
    commissionPct: 4,
    handlingPerQ: 35,
    shrinkagePct: 2,
    pooled: true,
  });
  assert.equal(pooled.transportPerQ, 65);
  assert.equal(pooled.netPerQ, 2250);
});

test("Verdict rules return green, amber, red, and grey accurately", () => {
  assert.equal(evaluateVerdict({ offerPerQ: 2350, fairTakeHomePerQ: 2400, reliability: "High" }), "green");
  assert.equal(evaluateVerdict({ offerPerQ: 2150, fairTakeHomePerQ: 2400, reliability: "High" }), "amber");
  assert.equal(evaluateVerdict({ offerPerQ: 1900, fairTakeHomePerQ: 2400, reliability: "High" }), "red");
  assert.equal(evaluateVerdict({ offerPerQ: 2400, fairTakeHomePerQ: 2400, isStale: true, reliability: "High" }), "grey");
  assert.equal(evaluateVerdict({ offerPerQ: 2400, fairTakeHomePerQ: 2400, reliability: "Baseline Fallback" }), "grey");
});
