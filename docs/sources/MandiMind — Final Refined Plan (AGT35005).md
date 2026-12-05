# MandiMind — Final Refined Plan

*Problem statement AGT35005: AI Demand Forecasting for Local Markets · Agri-Market Access · 5 Dec 2026*

## 1. The product on one page

**MandiMind's hero is Bhav Check: the farmer says the offer a buyer made, and the app answers in his own language in about 10 seconds whether it is fair, when to sell and where.** The forecasting engine, the Trust Ledger and Glut Radar run underneath it as supporting features, not as separate dashboards.

**Pitch line:** "Tell us the offer. We tell you if it is fair, when to sell, and where, in Marathi."

| Layer | What the farmer experiences | What runs underneath |
| --- | --- | --- |
| Hero: Bhav Check | Speak the offer, get a green / amber / red verdict and the rupee gap | Voice recognition, intent parser, fair take-home price, price forecast |
| Decision: Sell Planner | "Sell now, wait N days, or go to Mandi X" with the net rupees per quintal | Price forecast interval, transport and shrinkage arithmetic |
| Proof: Trust Ledger | "This app was right 8 of the last 10 weeks for your mandi" | Nightly scoring of past forecasts against actual reports, baseline fallback |
| Warning: Glut Radar | "Many nearby mandis are flooded this week; hold if you can" | Arrival anomaly detection, neighbour-mandi features |
| Explanation: Why this | One plain sentence on what moved the forecast | SHAP contributions turned into a language template |

**How it answers the problem statement:** trends (price history and forecast), festival cycles (event and policy calendar), weather patterns (rain and temperature features and forecast) and demand (arrival forecast plus the Demand Pressure Index) all feed the wait-or-sell advice. Arrivals are supply, so call the output a demand proxy, never measured demand.

**Demand Pressure Index (DPI):** the part of a price move that arrivals do not explain, seasonally adjusted and z-scored. Positive DPI means price strength without a supply cause, which points to demand-side pull.

## 2. Portals and access

**Three portals plus a public guest area, one codebase and one login service.** The role decides the skin and the home screen.

| Portal | Who | Entry | Sign-in | Look and home screen |
| --- | --- | --- | --- | --- |
| Farmer | Growers | `/farmer` | Phone number + 4-digit PIN (OTP as stretch) | Mobile-first, large type, home = Bhav Check mic |
| Trader | Traders, retailers, aggregators | `/trader` | Email + password | Desktop-first, dense, home = Trader Dashboard |
| Admin | Team only | `/admin` (not linked anywhere) | Invite-only email + password | Operational, home = Data Health overview |
| Guest | Anyone | `/`, `/trust`, `/explore` | None | Landing, public Trust Ledger, read-only sample dashboard, and a live guest Bhav Check |

**Access rules**

- After login the user lands on their role home. Opening another portal's URL redirects to their own home with a short notice.
- A farmer and a trader are separate accounts. There is no portal switcher.
- Guests can try Bhav Check with a sample crop and mandi, but cannot save mandis, alerts or history.
- Logout returns to the landing page. A session timeout shows a small re-login popover and keeps the page state.

**Sign-up steps (progress dots, back button on every step)**

| Step | Farmer | Trader |
| --- | --- | --- |
| 1 | Language: three large tiles (मराठी, हिंदी, English) | Account: name, email, password |
| 2 | Phone number and PIN | Business name, districts of interest |
| 3 | Village on a map or district list, then up to 3 crops as picture-free text tiles (skippable) | Commodities and preferred report format |

On finishing, the user lands on the role home with a one-time coach mark pointing at the main action.

## 3. Feature map

**Build in this order: Must first, then Should, then Stretch.** Priority applies to the first demo.

| Feature | Portal | Priority | Notes |
| --- | --- | --- | --- |
| Bhav Check (voice + typed offer, verdict, audio reply) | Farmer, Guest | Must | Hero. Marathi, Hindi, English |
| Price forecast, 7 and 14 days, calibrated interval | Both | Must | LightGBM direct models; 30 days only as labelled long-range |
| Arrival forecast, 7 and 14 days | Both | Must | Separate model and metrics |
| Baselines and rolling backtest | Admin, Trust | Must | Naive and seasonal-naive |
| Weather features and 16-day forecast | Both | Must | Open-Meteo forecast, history by mandi coordinates |
| Festival and policy event calendar | Both | Must | Hand-verified table incl. export-duty or ban dates |
| Demand Pressure Index and supply-pressure label | Both | Must | Rule-based, per-market thresholds |
| Sell Planner (net take-home per mandi per day) | Farmer | Must | Editable cost assumptions |
| Why this forecast (SHAP in plain language) | Both | Must | Precomputed per forecast |
| Market Explorer, Mandi Detail | Both | Must | Server-side pagination |
| Compare mandis | Both | Must | 2 to 5 mandis |
| Landing, role logins, onboarding | Public | Must | Two doors: I grow, I trade |
| EN / HI / MR interface | All | Must | i18n JSON, template narratives |
| Data-freshness chips and source attribution | All | Must | Reporting date on every number |
| Trust Ledger | Public, Admin | Should | Nightly scoring, reliability badges, abstain rule |
| Glut Radar | Farmer, Trader | Should | Keep as a forecast feature only if ablation helps |
| Alerts and watchlist (in-app + web push) | Both | Should | Triggered by backend rules |
| WhatsApp share card | Farmer | Should | Image of the verdict in the user's language |
| Field mode (light, high contrast) | All | Should | Auto-suggest in daylight |
| Installable offline PWA | All | Should | Cache last forecasts, show stale badge |
| Arrivals Desk, Procurement Planner, Reports | Trader | Should | CSV and PDF export |
| Pool with neighbours | Farmer | Should | Simulated in the demo; say so |
| Grounded Q&A assistant (LLM with tools) | Both | Stretch | Numbers come only from the API |
| Phone call-back voice line | Farmer | Stretch | Needs paid telephony |
| Retail-wholesale spread, more crops and states | Both | Stretch | After data checks |

**Cross-cutting sub-features:** accessibility (WCAG AA contrast, 48 px touch targets on the farmer portal, reduced motion), designed loading, empty, stale and error states, shareable filtered URLs, saved mandis and crops, audit log for admin actions, and CSV export wherever a table appears.

## 4. Navigation and interaction rules

**Every screen has one parent to go back to and at most three places to go next.** Cards that preview something open a drawer; cards that are a destination open a page; modals are rare.

```
Landing
 ├─ I grow  ─► /farmer/login ─► sign-up (3 steps) ─► FARMER HOME = Bhav Check
 │                                                    ├─ Result ─► Sell Planner ─► Option drawer
 │                                                    │           └► Why this forecast (drawer ─► full page)
 │                                                    ├─ Forecast ─► Why this forecast
 │                                                    ├─ Compare ─► Mandi drawer ─► Mandi Detail
 │                                                    ├─ Glut Radar ─► Mandi drawer ─► Mandi Detail
 │                                                    ├─ Weather & Festivals ─► Event drawer
 │                                                    └─ Alerts · Explorer · Settings
 ├─ I trade ─► /trader/login ─► sign-up (3 steps) ─► TRADER DASHBOARD
 │                                                    ├─ Arrivals Desk ─► Mandi drawer
 │                                                    ├─ Procurement Planner ─► Scenario page
 │                                                    ├─ Forecast · Compare · Glut Radar · Explorer
 │                                                    └─ Reports ─► Report preview ─► CSV / PDF
 ├─ Try Bhav Check now (guest) ─► Result ─► "Save this" ─► sign-up
 ├─ Trust Ledger ─► Replay drawer
 └─ Data & Sources · About
/admin/login (hidden) ─► Overview ─► Ingestion · Quality · Models · Drift · Users
```

**What opens when the user taps something**

| Tap | Opens | Why |
| --- | --- | --- |
| A KPI card on a dashboard | Full page for that metric, breadcrumb back | It is a destination |
| A row or card for a mandi | Right drawer on desktop, bottom sheet on mobile, with "Open full page" | Quick look without losing place |
| A chart point | Tooltip on hover; on touch, a detail strip under the chart | No modal over a chart |
| "Why this forecast?" | Bottom sheet on mobile, right drawer on desktop, link to the full page | Short answer first |
| Filters | Inline bar on desktop, bottom sheet on mobile | Keeps results visible |
| Bell icon | Notification drawer; tapping an item opens the page with the item highlighted |  |
| Delete alert or watchlist item | Small popover confirm anchored to the button | Lighter than a modal |
| Bhav Check result | Full screen, not a modal | It is the product's main moment |
| Share | The phone's native share sheet, with copy-link fallback |  |
| Language or theme | Applies instantly, no confirm |  |

**Modals are used only for** a session expiring and a destructive account action.

**Back behaviour**

- Back returns to the previous in-app view with filters, page number and scroll position restored, because all of them live in the URL.
- Detail pages show a back arrow labelled with the parent page name, plus a breadcrumb on desktop.
- On Android and browsers the system back button closes an open drawer or sheet before it leaves the page. `Esc` closes drawers.
- The logo always returns to the role home. Changing a filter resets pagination to page 1.
- Deep links open the same view for another person, so a shared verdict or forecast can be opened by a family member.

## 5. Page layouts

**Layouts are symmetrical by default.** Peers in a row (KPI cards, mandi cards, scenario cards) share the same width and height. The only deliberate asymmetry is a 2/3 chart beside a 1/3 explanation panel (an 8 + 4 split on a 12-column grid). On mobile everything stacks in one column. Farmer pages assume a 360 to 430 px phone first; trader pages assume a 1280 px laptop first.

### Farmer portal

| Page | Layout (phone / desktop) | Tap leads to | Back / next | Pagination |
| --- | --- | --- | --- | --- |
| **F1 Home = Bhav Check** | Phone: top bar (logo, mandi chip, language), 168 px mic with pulsing neon rings, chips for crop, mandi and "Type instead", compact "Today at your mandi" card, bottom tab bar. Desktop: two equal columns, mic and offer form left, Today card and mini forecast right | Mic starts listening; chips open a sheet; Today card opens Forecast | Root. Next: Result | None |
| **F2 Bhav Check Result** | Full screen. Verdict hero (traffic light plus rupee gap), then three equal stacked cards: Fair take-home, Wait N days, Best mandi. Action bar: Play, WhatsApp, Save, New check | "Why?" opens a sheet; Best mandi opens Sell Planner | Back to F1. Next: Sell Planner | None |
| **F3 Sell Planner** | Desktop: inputs panel 4 columns, ranked options 8 columns. Phone: inputs collapse to a summary chip that opens a sheet; options as stacked cards | Option opens a drawer with the cost breakdown bar; Pool toggle card | Back to F2 or F1. Next: Compare | 10 options per page, "Show more" on phone |
| **F4 Forecast Studio** | Selector bar (crop, mandi, 7 / 14 segmented), full-width fan chart, then two equal cards: Arrivals forecast and Reliability badge | "Why this forecast?" opens a drawer; badge opens Trust replay | Back to Home. Next: Sell Planner | None; horizon toggle |
| **F5 Compare** | Up to 5 mandi chips on top, then an equal card grid (1 / 2 / 3 columns): latest, predicted, arrivals, take-home, reliability | Card opens Mandi drawer, then Mandi Detail | Back to Home. Next: Sell Planner | 6 cards per page (3 x 2); "Load more" on phone |
| **F6 Glut Radar** | Desktop: map 8 columns, cluster list 4. Phone: map 50% height, draggable list sheet below | Node or list row opens Mandi drawer | Back to Home | List 20 per page |
| **F7 Weather & Festivals** | Desktop: month calendar 7 columns, selected-event study 5. Below: 14-day rain and temperature strip. Phone: calendar on top, cards stacked | Event opens a drawer with past price behaviour and sample size | Back to Home | Month arrows |
| **F8 Market Explorer** | Filter bar, price and arrival chart, table | Row opens Mandi drawer | Back to Home | 20 rows per page, cursor for long history |
| **F9 Alerts & Watchlist** | Two tabs (Watchlist, Alerts), list, "New alert" 3-step sheet | Item opens its Forecast; bell opens notifications drawer | Back to Home | 20 per page |
| **F10 Why this forecast** | Tabs: Local (waterfall + sentence), Global (importance), Errors (past misses) | Feature opens a short explainer popover | Back to Forecast | None |
| **F11 Mandi Detail** | Header (name, district, distance), four equal KPI cards, price and arrival chart, history table | Row opens a day drawer | Back to the page that opened it | 20 rows per page |
| **F12 Settings** | Language, theme (Dark, Field, Auto), crops, mandis, notifications, privacy, logout | Language applies instantly | Back to Home | None |

### Trader, public and admin

| Page | Layout | Tap leads to | Back / next | Pagination |
| --- | --- | --- | --- | --- |
| **T1 Trader Dashboard** | Four equal KPI cards, two equal fan-chart cards (price, arrivals), watchlist table, pressure strip | KPI opens its page; table row opens Mandi drawer | Root | Watchlist 10 per page |
| **T2 Arrivals Desk** | Filter bar, arrival fan chart (8 columns) beside anomaly summary (4), anomaly list | Anomaly opens Mandi drawer | Back to T1 | 20 per page |
| **T3 Procurement Planner** | Inputs 4 columns; three equal scenario cards (Buy now, Stage over 5 days, Wait) 8 columns; cost chart | Scenario opens a detail page | Back to T1 | None |
| **T4 Compare** | Table-first with sortable columns and a chart toggle; CSV button | Row opens Mandi drawer | Back to T1 | 10 per page |
| **T5 Reports** | Report list, "Generate" 3-step sheet, preview page | Preview opens CSV or PDF download | Back to T1 | 10 per page |
| Trader Forecast, Explorer, Weather & Festivals, Glut Radar, Alerts, Settings | Same pages as the farmer portal with denser tables and no large type | As farmer | Back to T1 | As farmer |
| **P1 Landing** | See the storyboard in section 9 | Doors, guest Bhav Check, Trust Ledger | Root | Single scroll |
| **P2 Trust Ledger** | Three equal stat cards (beat-baseline share, interval coverage, forecasts scored), sortable table | Row opens a replay drawer (forecast vs actual) | Back to Landing | 20 per page |
| **P3 Data & Sources, About** | Single column, attribution and licence table | External source links | Back to Landing | None |
| **A1 Admin Overview** | Four equal KPI cards (last ingestion, missing data, active model, drift), recent job table | Card opens its page | Root | 50 per page |
| **A2 Ingestion, Quality, Models, Drift, Users** | Tabbed console, one table per tab, model promote button with confirm popover | Row opens a drawer | Back to A1 | 50 per page |

**API pagination:** `page` and `limit` for lists, `cursor` for long time series; responses carry `items`, `next`, `total` where cheap, and `data_freshness`. Charts use server-side aggregation, not paging.

## 6. Bhav Check screen by screen

**One flow, six states, all on one route.** The same flow runs for guests on the landing page and for farmers on their home screen.

| State | What the screen shows | Behaviour |
| --- | --- | --- |
| 1 Idle | Big mic, crop and mandi chips, "Type instead" | Chips default from onboarding |
| 2 Listening | Neon rings pulse to voice level, live transcript in the chosen language | Tap to stop; auto-stop after 2 s of silence; 10 s maximum |
| 3 Confirm | Parsed card with editable chips: Crop, Quantity (quintal), Offer (₹ per quintal), Where (village gate or mandi gate); buttons "Correct" and "Edit" | Always shown, so a misheard number never reaches the verdict |
| 4 Thinking | Skeleton of the result card, under 1 s | Uses cached forecasts; no live model call |
| 5 Result | Verdict, fair take-home, wait advice, best mandi, one-line reason, reliability badge, data date | Audio reads it aloud in the user's language |
| 6 Actions | Play again, Share on WhatsApp, Save, New check, Open Sell Planner | Guests see "Save" lead to sign-up |

**Verdict rule (thresholds are illustrative and must be tuned on backtests)**

| Verdict | Condition | Wording |
| --- | --- | --- |
| Green | Offer is within 5% of the fair take-home or higher | "Fair offer" |
| Amber | 5% to 15% below | "Slightly low, try to negotiate" |
| Red | More than 15% below | "Too low, do not sell now" |
| Grey | Data stale, mandi not eligible, or reliability badge is low | "We cannot judge this reliably" with the last known price and its date |

**Fair take-home for a buyer who collects at the farm gate** = the take-home price from the best nearby mandi after transport, commission, handling and shrinkage, using the forecast's lower bound for the conservative figure. The wait advice compares that figure against the expected take-home on later days minus holding and spoilage cost. Every cost is an editable assumption with a visible default.

**Edge cases**

- Low speech-recognition confidence or mic denied: show the typed form with preset chips; never guess.
- Offer far outside the plausible range for the day: ask "Did you mean ₹1,600?" before judging.
- Crop not supported: say which crops are, and offer the closest.
- Offline: show the last cached fair price with a "stale" label and queue nothing.
- Mixed Marathi and English number words are handled by the parser; spoken numbers are always echoed as digits on the confirm screen.

**Under the hood**

1. Audio to text: Bhashini speech recognition, or the browser Web Speech API as a fallback.
2. A rule-based parser extracts crop, quantity, price and place from a crop dictionary and number words. An LLM with a fixed JSON schema is allowed only as a fallback parser.
3. One call to `/api/v1/bhav-check` returns the verdict, take-home figures, wait advice, SHAP reasons and reliability from cached values.
4. A language template writes the sentence. Numbers, units and dates come from the API, never from a language model.
5. Text to speech: Bhashini or the browser voice, tested on real phones.

**90-second demo script**

1. Open the landing page on a phone and tap "Try Bhav Check" (guest).
2. Speak in Marathi: crop, 40 quintal, buyer's offer.
3. Show the confirm card; fix one word to show control.
4. Verdict turns red; the app speaks the fair take-home and the wait advice.
5. Tap "Why?" and show the one-sentence reason.
6. Tap WhatsApp share and show the card.
7. Open Sell Planner and show the ranked mandis and the pooling gain (simulated, say so).
8. Close on the Trust Ledger: the app's own scorecard, including where it fell back to the baseline.

## 7. Data and licensing (pilot)

- **Prices + arrivals:** AGMARKNET via CEDA (non-commercial, attribution, logo in visuals per CEDA terms) or the `agmarknet` SDK. Store raw responses first, then normalise.
- **Weather history:** Open-Meteo archive (ERA5-based) or NASA POWER; **forecast:** Open-Meteo (16 days; the 30-day view must use climatology and wider intervals).
- **Match weather resolution** at training and serving: mandi coordinates both times.
- **Events:** hand-verified table for Maharashtra (Ganesh Chaturthi, Navratri, Diwali, Gudi Padwa, Shravan, wedding season) + a policy-events table with source links.
- **Pilot scope:** Onion, Tomato, Potato at 3–5 mandis chosen by data-completeness rules (e.g. onion: Lasalgaon/Nashik, Pune, Solapur are candidates — verify they have enough history). Eligibility rule decided by experiment, not guess.
- Missing report ≠ zero arrivals. Never fabricate a value.

## 8. ML, XAI, RAG, OpenCV — decisions

| Tech | Decision | Why |
| --- | --- | --- |
| Naive, seasonal-naive, moving average | **Use (mandatory)** | Benchmark, and fallback in Trust Ledger |
| LightGBM (direct h = 7, 14) | **Primary** price + arrival models | Fast, tabular, quantile support |
| XGBoost / CatBoost | Compare once | Pick on backtest, not preference |
| Conformal calibration (MAPIE or manual CQR) | **Use** | Honest intervals |
| LSTM / TFT / foundation models | Skip for MVP | Little data per series, heavy |
| SHAP TreeExplainer | **Use** | Precompute top-5 contributions per forecast |
| Supply-pressure classifier | Rule-based, thresholds learned per market/commodity quantiles | Transparent |
| Anomaly detection (STL/seasonal z-score) | Use | Glut Radar, alerts |
| Drift: PSI / KS test | Use (hand-coded) | Admin monitoring |
| **RAG** | **Not required.** Skip in MVP | The forecaster needs numbers, not documents. If you want an assistant: LLM with **tool-calling** over your forecast API + templates |
| **OpenCV / computer vision** | **Not required** | No image input in the PS. Do not add it just to look advanced |
| LLM | Optional, only to *verbalise* structured JSON (price, interval, SHAP, DPI). Never to produce numbers | Hallucination risk |
| Speech recognition and output (Bhashini, browser fallback) | Use | Bhav Check voice in Marathi, Hindi, English; test on real phones |
| Rule-based intent parser (LLM JSON fallback) | Use | Extracts crop, quantity, offer and place; deterministic and testable. The LLM never produces numbers |

**Validation:** chronological splits only; rolling-origin backtest; MAE, RMSE, WAPE, MASE, interval coverage and width; ablations (with/without weather, festival, policy, neighbour arrivals). Present results where ML did not win, too. SHAP explains the model, not real-world causation — say so in the UI.

### Which engine runs where

| Portal | Page | Engine(s) running | Output |
| --- | --- | --- | --- |
| Farmer | Dashboard | Cached price + arrival forecasts, pressure rules, DPI | Today's price, 7-day forecast, one-line advice |
| Farmer | Sell Planner (USP 1) | Price model lower/median/upper + net-realization arithmetic | Ranked (mandi, day) options |
| Farmer | Forecast | LightGBM price + arrival, conformal intervals, baseline overlay | Fan chart, reliability badge |
| Farmer | Why this forecast | SHAP local (+ global tab) | Waterfall, plain-language text |
| Farmer | Glut Radar | Anomaly detection, neighbour features | Map + warnings |
| Farmer | Weather & Festivals | Event-study stats (no ML), Open-Meteo | Event chart, rain outlook |
| Trader | Dashboard | Same cached forecasts + DPI + pressure | Procurement signals |
| Trader | Arrivals Desk | LightGBM arrival model, anomaly detection | Arrival fan chart, unusual-arrival flags |
| Trader | Procurement Planner | Price + arrival forecasts, scenario arithmetic | Buy-window and volume scenarios |
| Trader | Compare | Forecasts across markets + uncertainty | Side-by-side table, exports |
| Public | Trust Ledger | Scoring job, baseline comparison | Scorecards, coverage |
| Admin | Data Health / Models | PSI/KS drift, ingestion quality metrics, promotion rule | Model versions, alerts |
| Farmer, Guest | Bhav Check (home, result) | Speech recognition, parser, cached price model with interval, Take-Home arithmetic, SHAP template, reliability badge, speech output | Verdict, fair take-home, wait advice, reason, audio |

## 9. UI/UX design system — "Mandi at Night"

**Concept:** a trading-floor-at-night dashboard that still smells like agriculture: ink-green darkness, harvest-lime neon, saffron for festivals, teal for water/weather. The data is the decoration: glowing forecast lines, a living map of mandis, no stock illustrations. Avoid the AI-template look: no purple gradients, no emoji icon-cards, no three-identical-feature-boxes, no stock hero photo.

**Palette**

| Role | Value |
| --- | --- |
| Background | `#070B0A` |
| Surface | `#0D1512` / raised `#122019` |
| Hairline | `rgba(255,255,255,.08)` |
| Primary (harvest lime) | `#B6FF3B` |
| Festival / onion amber | `#FFB020` |
| Weather teal | `#19E3C1` |
| Alert coral | `#FF5C5C` |
| Text / muted | `#E8F1EC` / `#8FA39A` |
| Field mode (light): paper `#F7F5EC`, ink `#0E1A14`, deep-green primary `#1F7A3A`, same semantic hues darkened to pass AA. |  |

**Type:** Sora or Space Grotesk (display), Inter or Manrope (body), JetBrains Mono (numbers, tabular). Devanagari: Hind or Noto Sans Devanagari, **subset and self-hosted** (Fontsource), `font-display: swap`. Fluid scale with `clamp()`.

**Motion rules:** 150–220 ms hover transitions, 400–600 ms entrances, only `transform` and `opacity`. Glow effects are gated behind `@media (hover:hover)` so phones do not pay for them. Honour `prefers-reduced-motion`. No video, no Lottie, no 3D.

**Signature details (what makes it feel crafted)**

- Cards have a cursor-following spotlight and a gradient hairline border that brightens on hover.
- Forecast lines draw in on load; the interval band fades in after.
- Numbers use tabular figures and tick-count up once.
- Reliability badge pulses once when it updates.
- Skeletons match the final layout shape; no spinners.
- Empty and stale states are designed (a "quiet" mandi illustration made from SVG lines).
- Language switch cross-fades text and keeps scroll position.

### Navbar (public)

Sticky 64 px, glass (`backdrop-filter: blur(14px)`, 70% surface). Left: logo glyph (leaf whose stem is a pulse line) + wordmark. Centre links: Product, Trust Ledger, Sources. Links get a lime underline that slides in from the left on hover. Right: language pill (EN · हिं · मरा) and a **split CTA** "Farmer | Trader". On scroll it shrinks to 56 px and a gradient hairline appears. Mobile: logo, language pill, hamburger → full-height sheet with two large door buttons.

### Sidebar / navigation (portals)

- **≥1200 px:** 264 px sidebar. **768–1199 px:** 72 px icon rail with tooltips. **<768 px:** bottom tab bar (Home, Forecast, Sell, Radar, More) with a raised centre action; respects safe-area insets.
- Active item: 3 px lime left bar, tinted background, soft glow. Hover: background +6% and icon nudges 1 px.
- Top of sidebar: role chip and mandi switcher. Bottom: **data-freshness chip** ("Data: 4 Dec · Live") and language/theme toggles. Collapse with the `[` key.
- Breadcrumbs on detail pages; filters live in the URL.

### Buttons

| Type | Look | Hover | Press / Focus |
| --- | --- | --- | --- |
| Primary | Lime fill, near-black text | 1 px lift, lime ring + glow, light sheen sweeps once | `scale(.98)`; focus ring 2 px lime, 2 px offset |
| Secondary | Transparent, gradient hairline | Fills 8% lime, glow 12 px | Same |
| Destructive | Coral outline | Coral glow | Same |
| Icon | 44×44 target | Soft circle glow | Same |

```css
:root{--bg:#070B0A;--surface:#0D1512;--lime:#B6FF3B;--line:rgba(255,255,255,.08)}
.btn-primary{background:var(--lime);color:#06100A;border-radius:12px;padding:.75rem 1.25rem;
  font-weight:600;transition:transform .18s,box-shadow .18s}
.btn-primary:active{transform:scale(.98)}
.btn-primary:focus-visible{outline:2px solid var(--lime);outline-offset:2px}
@media (hover:hover){
  .btn-primary:hover{transform:translateY(-1px);
    box-shadow:0 0 0 1px var(--lime),0 0 28px rgba(182,255,59,.45)}
  .card:hover{border-color:rgba(182,255,59,.35)}
}
.card{position:relative;background:var(--surface);border:1px solid var(--line);border-radius:16px}
.card::before{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;opacity:0;
  background:radial-gradient(240px circle at var(--mx,50%) var(--my,50%),rgba(182,255,59,.12),transparent 60%);
  transition:opacity .2s}
@media (hover:hover){.card:hover::before{opacity:1}}
@media (prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}
```

A 10-line JS handler sets `--mx/--my` from `pointermove` on `.card`.

### Layout, symmetry and component rules

- **Grid:** 12 columns, 24 px gutters on desktop, 16 px on phones, content width capped at 1440 px.
- **Symmetry:** peers in a row have equal width and height; one 8 + 4 split per page at most; never three different card sizes in one row.
- **Card anatomy:** 16 px radius, 20 px padding (16 px on phones), header row with title left and action right, footer line with the data date and source.
- **Spacing scale:** 4, 8, 12, 16, 24, 32, 48 px only.
- **Elevation:** glow and hairline borders, not heavy drop shadows.
- **Numbers:** hero figures 32 to 48 px in the monospace face with tabular digits; rupees in Indian grouping (1,25,000), always with unit and date.
- **Charts:** 240 px high on phones, 320 px on desktop; forecast line lime with soft glow, interval band at 12% opacity, baseline dashed grey, actual values solid white.
- **Farmer portal sizing:** body text at least 16 px, tap targets at least 48 px, one primary action per screen, icons always paired with a word.
- **States:** every list and chart has a skeleton, an empty state, a stale-data state and an error state with a retry button.

### Landing page storyboard

1. **Hero:** headline "Know the offer before you sell" with two door buttons (I grow, I trade) on the left. On the right, a phone frame with a **live guest Bhav Check**: a visitor can tap the mic and speak, or watch a looped Marathi sample. Behind it, the Mandi Pulse map: mandi nodes glow by recent arrival intensity from a small cached JSON of real data.
2. **How it works:** three steps joined by a drawn line: speak the offer, see the verdict, share or sell.
3. **Take-Home slider:** drag quantity and distance and watch the net rupees per quintal change per mandi.
4. **Fan chart with baseline toggle:** one mandi's forecast, interval band and the naive baseline.
5. **Trust scoreboard:** live rolling accuracy table with the abstain rule explained in one line.
6. **Glut Radar teaser:** map with a warning cluster.
7. **Transparency:** sources, licences and attribution (AGMARKNET/CEDA, Open-Meteo).
8. **Footer** with language switch.

## 10. Performance and device compatibility

**Budgets:** initial route ≤ 170 KB gzipped JS, LCP < 2.5 s on a mid-range Android over 4G, CLS < 0.1, Lighthouse mobile ≥ 90. Fonts subset (< 60 KB total), icons via Lucide tree-shaken, no webfont for icons. **How:**

- Next.js with static pages + ISR; forecasts precomputed nightly and served as small JSON from the CDN. No live inference on page load.
- Charts: ECharts modular import, lazy-loaded; uPlot for sparklines. No Plotly.
- Map: Leaflet (small) with a free tile provider; lazy-load below the fold; check tile-provider usage and attribution terms.
- PWA with service worker caching of last forecasts; `<link rel=preconnect>` only to what you use.
- Server-side pagination, gzip/brotli, `Cache-Control` on forecast JSON.

**Device matrix (design to ranges, not model names):**

| Class | Width | Layout |
| --- | --- | --- |
| Small/standard phones (Android, iPhone SE→Pro Max, Galaxy) | 360–430 | One column, bottom tab bar, simplified charts |
| Foldables / large phones | 430–600 | One column, wider cards |
| Tablet portrait (iPad mini, 10–11″ Android) | 600–834 | Icon rail, 2-column dashboard |
| Tablet landscape / 12.9″ | 834–1100 | Rail + 2–3 columns |
| 13–14″ laptops | 1280–1440 | Full sidebar, 12-col grid |
| 15–16″ laptops, desktops | 1440–1920+ | Max content width \~1440 px, extra space goes to side panels |
| Use `dvh` and safe-area insets, CSS container queries so cards adapt to their slot, `hover:hover` gating, orientation-aware charts, and test portrait + landscape. |  |  |

## 11. Free resources worth using

| Need | Resource (check current limits and terms) |
| --- | --- |
| Mandi data | AGMARKNET (agmarknet.gov.in) via `agmarknet` Python SDK; CEDA Agmarknet tool/API; data.gov.in downloads; Mendeley integrated onion dataset |
| Weather | Open-Meteo (non-commercial, attribution); NASA POWER |
| Routing / distance | OSRM or OpenRouteService; Open-Meteo geocoding or Nominatim for place search |
| ML | LightGBM, scikit-learn, SHAP, MAPIE (conformal), Nixtla MLForecast, statsforecast for baselines |
| Hosting | Vercel or Cloudflare Pages (frontend); Render, Fly.io or Hugging Face Spaces (FastAPI) |
| Database / auth | Supabase or Neon free Postgres; Supabase Auth or Auth.js |
| UI | Tailwind + shadcn/ui, Lucide icons, Fontsource self-hosted fonts |
| i18n | next-intl or i18next; IndicTrans2 only offline for drafting translations that a Marathi speaker then reviews |
| Voice | Bhashini (speech recognition, translation and text-to-speech for Indian languages; register for API access and check quotas), browser Web Speech API as fallback |
| Quality | Lighthouse CI, Sentry free tier, UptimeRobot |

## 12. Phased roadmap

**Phases 1 and 2 are built before the hackathon and end in a frozen MVP running on mock data. Phases 3 to 6 are built on the day, adding real data, models and the differentiators.** Each phase has an exit gate that must pass before the next one starts.

| Phase | When | Goal | Data | Ends with |
| --- | --- | --- | --- | --- |
| 1 Shell and experience | Before the event | Every page, every pagination, landing page, premium UI and hover system | Static mock JSON | Click-through of the whole site on phone and laptop |
| 2 MVP on mock data | Before the event | Every feature works end to end: auth, filters, Bhav Check flow, Sell Planner, Compare, alerts, three languages | Mock API with realistic shapes | Tag `v0.1-mvp`, frozen |
| 3 Real data | Hackathon day | Replace the mock API with ingested AGMARKNET prices and arrivals, weather and events | Real | Real prices on every page |
| 4 Models and real Bhav Check | Hackathon day | Baselines, LightGBM, intervals, SHAP, real verdicts | Real | Verdict from a backtested model |
| 5 Differentiators | Hackathon day | Trust Ledger, Glut Radar, WhatsApp card, trader extras | Real | Scored forecasts on the Trust page |
| 6 Proof and pitch | Hackathon day | Backtest slides, demo rehearsal, performance and device pass | Real | Rehearsed 90-second demo |

**Ground rules for all phases**

- **One data contract.** Mock JSON uses exactly the field names and shapes of the real API (`items`, `next`, `data_freshness`, `unit`, `lower_bound`, `upper_bound`). Swapping mock for real in Phase 3 then changes only the base URL and a flag.
- **Label mock data.** While mock data is active the UI shows a small "Sample data" ribbon. Never show invented prices as real in front of judges.
- **Feature flags.** Each differentiator sits behind a flag so an unfinished one never breaks the demo.
- **Git discipline.** Tag `v0.1-shell` at the end of Phase 1 and `v0.1-mvp` at the end of Phase 2; work on the day happens on branches off the MVP tag.
- **Check the event rules first.** Some hackathons require all code to be written during the event. Ask the organisers whether pre-built work is allowed before investing in Phases 1 and 2, and keep a fallback plan if it is not.

### Phase 1: Shell and experience (all pages, all pagination, premium UI)

**Goal:** a complete, clickable site where every page exists with its real layout, real components and real hover behaviour, fed by static mock JSON. No backend, no models.

| Step | Work | Output | Done when |
| --- | --- | --- | --- |
| 1.0 Setup | Monorepo, Next.js + TypeScript, Tailwind, lint, formatting, CI, Lighthouse CI, `/mock` folder, route groups for farmer, trader, admin, public | Running skeleton, deploy preview | A page deploys on every push |
| 1.1 Design tokens | Colour, type, spacing, radius, glow, motion tokens as CSS variables; Dark and Field themes; self-hosted subset fonts incl. Devanagari | Token file and a styleguide page | Every colour passes contrast in both themes |
| 1.2 Primitives | Button (4 types), icon button, chip, segmented control, input, select, toggle, tabs, tooltip, popover, drawer, bottom sheet, modal, toast, skeleton, empty state, badge | Component library with a gallery page | Each has idle, hover, active, focus, disabled, loading states |
| 1.3 Navigation shells | Public navbar, farmer bottom tab bar + rail + sidebar, trader sidebar, admin console shell, mandi switcher, language pill, notification drawer | Three layouts | Resize from 360 to 1920 px without a break |
| 1.4 Landing page | All eight sections from section 9, mock guest Bhav Check, Mandi Pulse map from a static JSON | `/` | Looks finished on phone and 14-inch laptop |
| 1.5 Auth and onboarding | Two login pages, two sign-up flows of 3 steps, admin login, errors and validation states | 5 routes | All steps navigable, back works |
| 1.6 Farmer pages | F1 to F12 with mock data | 12 routes | Every tap target in the section 5 table leads where it says |
| 1.7 Trader pages | T1 to T5 plus shared pages in dense layout | 5+ routes | Same |
| 1.8 Public and admin pages | Trust Ledger, Data & Sources, About, Explore sample, A1 and A2 | 6 routes | Same |
| 1.9 Pagination and URL state | Pager, "Load more", cursor list, filter bar writing to the URL, reset to page 1 on filter change, restore scroll on back | Reusable list components | Reload and share-link restore the same view |
| 1.10 i18n skeleton | Message files for English, Hindi, Marathi; every string through the translator; language switch without reload | `en`, `hi`, `mr` files | No hard-coded text; Marathi layout has no overflow |
| 1.11 Polish and QA | Hover and motion pass, skeletons, empty and error states, device pass, accessibility pass, performance budget check | Tag `v0.1-shell` | Exit gate below passes |

**Page checklist (build each with mock data, pagination and all states)**

| Route | Page | List component and page size |
| --- | --- | --- |
| `/` | Landing | None |
| `/trust` | Trust Ledger | Pager, 20 |
| `/explore` | Public sample dashboard | None |
| `/sources`, `/about` | Data & Sources, About | None |
| `/farmer/login`, `/farmer/signup` | Farmer auth | Stepper |
| `/trader/login`, `/trader/signup` | Trader auth | Stepper |
| `/admin/login` | Admin auth | None |
| `/farmer` | F1 Home / Bhav Check | None |
| `/farmer/check/result` | F2 Result | None |
| `/farmer/sell` | F3 Sell Planner | "Show more", 10 |
| `/farmer/forecast` | F4 Forecast Studio | None |
| `/farmer/compare` | F5 Compare | Cards, 6 per page |
| `/farmer/radar` | F6 Glut Radar | List, 20 |
| `/farmer/weather-festivals` | F7 | Month navigation |
| `/farmer/explorer` | F8 Market Explorer | Pager, 20, cursor for history |
| `/farmer/alerts` | F9 Alerts & Watchlist | Pager, 20 |
| `/farmer/why/[id]` | F10 Why this forecast | None |
| `/farmer/mandi/[id]` | F11 Mandi Detail | Pager, 20 |
| `/farmer/settings` | F12 | None |
| `/trader` | T1 Dashboard | Watchlist, 10 |
| `/trader/arrivals` | T2 Arrivals Desk | Pager, 20 |
| `/trader/procurement` | T3 Procurement Planner | None |
| `/trader/compare` | T4 Compare | Pager, 10 |
| `/trader/reports` | T5 Reports | Pager, 10 |
| `/admin`, `/admin/[tab]` | A1 and A2 | Pager, 50 |

**Hover and interaction spec (build once in the primitives, reuse everywhere)**

| Component | Hover (pointer devices only) | Active / focus | Touch devices |
| --- | --- | --- | --- |
| Primary button | 1 px lift, lime ring and 28 px glow, one sheen sweep | Scale .98; 2 px lime focus ring, 2 px offset | No glow; scale on press |
| Secondary button | 8% lime fill, gradient hairline brightens | Same | Same |
| Card | Cursor-following soft spotlight, border to 35% lime | Focus ring if clickable | Subtle border flash on tap |
| Table row | Row tint, left 3 px lime bar slides in, chevron nudges 2 px | Selected row keeps the bar | Tap highlight only |
| Nav item (sidebar) | Background +6%, icon moves 1 px; rail shows tooltip | Active: lime bar and glow | Active state only |
| Chart | Crosshair, tooltip, nearest point enlarges | Keyboard arrows step the points | Tap shows detail strip |
| Mic button | Rings expand slowly | Listening: rings follow voice level | Same |
| Verdict card | None (it is a result, not a link) | Entrance: number counts up once | Same |
| Link text | Underline draws left to right | Focus underline thickens | None |

**Anti-slop rules for Phase 1 (these decide whether it feels premium)**

- No purple or blue-purple gradients, no stock illustrations, no emoji as icons, no three identical feature cards with centred icons.
- No default component-library look: every shadcn component is re-themed from the tokens before use.
- No lorem ipsum. Use real Marathi, Hindi and English copy and plausible mock values with units and dates.
- One accent per meaning only: lime action, amber festival, teal weather, coral warning.
- Motion is limited to transform and opacity, 150 to 600 ms, and honours reduced-motion.
- Every empty, loading, stale and error state is designed, not a blank box or spinner.
- The data is the decoration: glowing forecast lines, the Mandi Pulse map and real-looking tables.

**Exit gate for Phase 1**

- Every route in the checklist loads and every link in section 5 works.
- Mobile (360, 390, 430 px), tablet (744, 834, 1024 px) and laptop (1280, 1440, 1536 px) show no overflow, in all three languages.
- Lighthouse mobile at least 90 on landing and Home; initial JS at most 170 KB gzipped.
- Hover, focus and touch behaviour matches the table above on a real phone and a real laptop.
- Two people outside the team can complete a mock Bhav Check without help.

### Phase 2: MVP on mock data (features work end to end)

**Goal:** every feature behaves correctly against a mock API that mimics the real one. When Phase 2 passes its gate, the project is frozen as `v0.1-mvp` and becomes the starting point on hackathon day.

| Step | Work | Done when |
| --- | --- | --- |
| 2.0 API contract | Write the OpenAPI spec for every endpoint in the API list; generate TypeScript types from it | Frontend and mock server both compile against the same types |
| 2.1 Mock API | Mock Service Worker or a small FastAPI stub serving realistic series: 3 crops, 5 mandis, 2 years of prices and arrivals, forecasts with intervals, events, weather, scored-forecast history, SHAP reasons. Include deliberate gaps and one stale mandi | Every page loads from the mock API, not from hard-coded JSON |
| 2.2 Auth | Fake accounts for farmer, trader, admin; role guards; redirect rules; onboarding saves preferences; session timeout popover | Wrong-portal access redirects correctly |
| 2.3 Data layer | Query hooks, caching, loading and error states, URL-driven filters, pagination wired to `page`, `limit`, `cursor` | Changing any filter resets to page 1 and the URL is shareable |
| 2.4 Bhav Check flow | Six states working: browser speech input, rule-based parser with unit tests (Marathi, Hindi, English number words), confirm card, verdict logic with the green, amber, red and grey rules, language templates, text-to-speech, share card image | A spoken sample offer gives the right verdict for 30 scripted test phrases |
| 2.5 Take-Home calculator | Real arithmetic: price minus commission, transport by distance and load, handling, shrinkage, holding cost; editable assumptions; ranked mandi and day options; simulated pooling | Unit tests match hand-calculated cases |
| 2.6 Forecast, Compare, Explorer | Fan chart with interval and baseline toggle, arrivals chart, Compare cards, Explorer table and chart, Mandi Detail | Charts match mock values exactly |
| 2.7 Weather and festivals, alerts | Calendar with event study chart from mock history, alert rule creation, mock trigger that creates a notification and a push | An alert fires and opens the right page |
| 2.8 Why this forecast | SHAP-style bars from mock contributions, plain-language sentence templates in three languages | Sentence renders correctly in all languages |
| 2.9 Trader basics | T1 to T5 working on mock data, CSV export | CSV opens with correct columns |
| 2.10 Languages and offline | Full Marathi, Hindi and English text reviewed by a native speaker; installable PWA; stale badge when offline | Core farmer flow works with network off after first load |
| 2.11 Quality | Component and unit tests, 10 end-to-end tests of the main flows, accessibility audit, performance check, error-boundary and 404 pages | All tests pass in CI |
| 2.12 Freeze | Tag `v0.1-mvp`, write the README, record a backup demo video, list known gaps | Exit gate below passes |

**Exit gate for Phase 2 (MVP)**

- A first-time user completes sign-up, a Bhav Check by voice, the Sell Planner and a Compare on a phone with no help.
- All 30 scripted Bhav Check phrases give the expected parsed values and verdicts.
- Trader portal flows and admin screens work on mock data.
- No console errors; all tests pass; Lighthouse mobile at least 90.
- The "Sample data" ribbon is visible everywhere mock data is used.
- A backup demo video exists in case the live demo fails.

**In parallel with Phase 2, run two short research spikes (not feature work):**

- **Data spike:** pull real AGMARKNET prices and arrivals for the candidate mandis and measure completeness, units and missing days, so the hackathon-day plan is based on facts.
- **Voice spike:** test Marathi speech recognition and speech output on two or three real phones, including a rural-accent sample if you can get one, and decide between Bhashini and the browser APIs.

### Phases 3 to 6: hackathon day (start from `v0.1-mvp`)

The event length is not known, so each phase has a share of the available time and a stop rule. Do them in order; if time runs short, stop at the last phase that passed its gate and rehearse.

| Phase | Share of time | Work | Exit gate | If it fails |
| --- | --- | --- | --- | --- |
| 3 Real data | 20% | Ingestion adapters for AGMARKNET (CEDA or SDK), weather and the event table; normalise units; Postgres tables; real endpoints behind the same contract; flip the base URL and remove the ribbon only for real pages | Real prices and arrivals visible on Home, Forecast and Explorer for at least 3 eligible mandis | Keep mock for unfinished crops, keep the ribbon on those pages |
| 4 Models and real Bhav Check | 30% | Naive and seasonal-naive baselines, LightGBM price and arrival models, conformal intervals, SHAP top reasons, nightly precompute job, real `/bhav-check`, verdict thresholds tuned on backtests | Model beats the baseline on a rolling window, or the page says "baseline" | Serve the baseline everywhere and show the honest comparison |
| 5 Differentiators | 25% | Trust Ledger scoring job and badges, Glut Radar (as a feature only if an ablation helps), WhatsApp card, alerts from real data, trader extras | Trust page shows real scored forecasts | Hide unfinished items behind flags |
| 6 Proof and pitch | 25% | Backtest tables including losses to baseline, demo rehearsal three times, device and performance pass, slides, backup video re-recorded with real data | Rehearsed 90-second demo runs twice in a row | Fall back to the recorded video for the failing part |

**Order of risk on the day:** voice on real phones, data completeness, model beating the baseline. These come first in their phases because the demo depends on them.

**Team workstreams:** data and ingestion; models and evaluation; backend and Bhav Check API; frontend and design system; voice and language. Name one owner per stream before the event.

**Risks and responses**

| Risk | Response |
| --- | --- |
| Event rules forbid pre-built code | Ask in advance; if forbidden, use Phases 1 and 2 only as design, mock-up and planning material and build fresh on the day with the same specs |
| Mock data mistaken for real in the demo | Visible "Sample data" ribbon and a per-page data-source label |
| Marathi voice is poor on real phones | Make the typed flow with preset chips the primary path and keep voice as an enhancement |
| Real data is sparse for chosen mandis | Pick mandis by completeness from the data spike; never fabricate or forward-fill silently |
| ML does not beat the baseline | Present the baseline as the product and the Trust Ledger as the feature; this is honest and still strong |
| Too many pages, too little time | Use the cut line: Home, Result, Sell Planner, Forecast, Why this, Trust Ledger, landing with guest Bhav Check, English and Marathi |

## 13. Honest caveats for the pitch

- Say "supply-demand pressure" and "demand proxy", not "consumer demand".
- Present the Sell Planner as decision support with editable assumptions, not a guarantee.
- Show backtest results including where ML lost to the baseline; that candour is the point of USP 2.
- Verify every dataset's licence and attribution before demo day; CEDA and Open-Meteo free tiers are non-commercial.

* Speech recognition on rural Marathi dialects will make errors; the confirm step is part of the product, not a nicety.
* Present the verdict thresholds and cost defaults as tunable assumptions, and show the backtest that tuned them.
* Pooling with neighbours is simulated in the demo; say so on stage.
* Do not claim the app removes a farmer's burden; say it gives a fair reference price and a clearer decision.

## Appendix: cross-verification of the GPT plan

**Verdict:** the direction is right (Maharashtra-first, price + arrivals, baselines first, SHAP, no RAG in the forecaster). But it is a generic "AgriTech dashboard" with a big, heavy stack. It lacks a differentiator that a farmer would actually pay attention to, and several claims need correcting.

| GPT claim / choice | My check | Fix |
| --- | --- | --- |
| data.gov.in is a ready fallback API | The mandi resource page I opened says its API does not exist and must be requested | Treat it as a file-download fallback only. Primary: AGMARKNET via CEDA or the `agmarknet` Python SDK (PyPI; returns min/max/modal prices plus arrival quantity **and arrival unit**) |
| "Daily modal price" series | Mandis do not report every day; modal prices are often repeated or stale | Model on reporting days, add a `days_since_last_report` feature, never forward-fill silently |
| Arrivals in one unit | Source reports units (e.g. Metric Tonnes). CEDA sums multiple arrival rows per day | Normalise to quintals at ingestion (1 MT = 10 q) and keep the source unit |
| LightGBM quantile for intervals | Raw quantile intervals are often under-covered | Add **conformal calibration** (CQR). Publish measured coverage, not the nominal 80% |
| Festival features only | Indian onion/tomato prices are driven just as much by **policy shocks** (export duty/ban, stock limits, MSP/NAFED buffer releases) and fasting periods (Shravan, Navratri) | Add a curated `policy_events` table and a fasting-period feature |
| PostGIS + Redis + Celery + Plotly | Too heavy for 4 people and a "light and fast" goal; Plotly alone is megabytes | Free-tier Postgres (Supabase/Neon), no Redis, nightly job writes precomputed forecasts, ECharts (tree-shaken) + uPlot |
| 5 separate engines + 3 portals | Admin is not a customer portal | Two public portals (Farmer, Trader) + a hidden Admin console |
| "MVP: voice, RAG, WhatsApp = Yes" in the PRD table | Column reads ambiguously; those are not MVP | Move to Stretch |

**Verified in my research:** Open-Meteo free API is non-commercial, under 10,000 calls/day, data CC BY 4.0 with attribution ("Weather data by Open-Meteo.com" + link). AGMARKNET data may be reproduced free if accurate, not misleading, and source-acknowledged (agmarknet.gov.in). CEDA's Agmarknet tool covers 344 commodities, 650+ districts, price and arrivals. **Not verified (check before relying on them):** exact columns and festival variables of the Mendeley onion dataset, the 75.96M-row Hugging Face set, the Springer paper's figures, CEDA's current endpoint paths, Open-Meteo's archived-forecast ("historical forecast") coverage for your coordinates.

**What existing apps do:** Kisan Suvidha, eNAM, IFFCO Kisan, Digital Mandi and similar apps mainly show current prices, arrivals, trends and weather, with some state-level price advisories (e.g. Tamil Nadu). I found no evidence of the three USPs below in them. I cannot prove a negative, so say "not found in the apps we reviewed" in your pitch.
