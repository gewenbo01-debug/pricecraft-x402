/**
 * Deterministic SaaS Pricing Page Teardown (12 checks), 3-Tier & 25-Country PPP Architect,
 * and Stripe/Paddle/Gumroad/Base-USDC Unit Economics Engine.
 */

import { safeFetchHtml } from "./ssrf.js";

export const PPP_COUNTRIES = [
  { code: "US", name: "United States", multiplier: 1.0, currency: "USD", tier: "Tier 1 (Baseline)" },
  { code: "GB", name: "United Kingdom", multiplier: 0.92, currency: "GBP", tier: "Tier 1" },
  { code: "SE", name: "Sweden", multiplier: 0.91, currency: "SEK", tier: "Tier 1" },
  { code: "AU", name: "Australia", multiplier: 0.9, currency: "AUD", tier: "Tier 1" },
  { code: "NL", name: "Netherlands", multiplier: 0.89, currency: "EUR", tier: "Tier 1" },
  { code: "DE", name: "Germany", multiplier: 0.88, currency: "EUR", tier: "Tier 1" },
  { code: "SG", name: "Singapore", multiplier: 0.88, currency: "SGD", tier: "Tier 1" },
  { code: "FR", name: "France", multiplier: 0.86, currency: "EUR", tier: "Tier 1" },
  { code: "CA", name: "Canada", multiplier: 0.85, currency: "CAD", tier: "Tier 1" },
  { code: "JP", name: "Japan", multiplier: 0.72, currency: "JPY", tier: "Tier 2" },
  { code: "KR", name: "South Korea", multiplier: 0.68, currency: "KRW", tier: "Tier 2" },
  { code: "IT", name: "Italy", multiplier: 0.68, currency: "EUR", tier: "Tier 2" },
  { code: "ES", name: "Spain", multiplier: 0.65, currency: "EUR", tier: "Tier 2" },
  { code: "PL", name: "Poland", multiplier: 0.45, currency: "PLN", tier: "Tier 3 (Growth)" },
  { code: "CN", name: "China", multiplier: 0.42, currency: "CNY", tier: "Tier 3 (Growth)" },
  { code: "MX", name: "Mexico", multiplier: 0.4, currency: "MXN", tier: "Tier 3 (Growth)" },
  { code: "ZA", name: "South Africa", multiplier: 0.38, currency: "ZAR", tier: "Tier 3 (Growth)" },
  { code: "BR", name: "Brazil", multiplier: 0.35, currency: "BRL", tier: "Tier 3 (Growth)" },
  { code: "TR", name: "Turkey", multiplier: 0.32, currency: "TRY", tier: "Tier 4 (Emerging)" },
  { code: "AR", name: "Argentina", multiplier: 0.3, currency: "ARS", tier: "Tier 4 (Emerging)" },
  { code: "ID", name: "Indonesia", multiplier: 0.28, currency: "IDR", tier: "Tier 4 (Emerging)" },
  { code: "PH", name: "Philippines", multiplier: 0.28, currency: "PHP", tier: "Tier 4 (Emerging)" },
  { code: "IN", name: "India", multiplier: 0.25, currency: "INR", tier: "Tier 4 (Emerging)" },
  { code: "VN", name: "Vietnam", multiplier: 0.25, currency: "VND", tier: "Tier 4 (Emerging)" },
  { code: "NG", name: "Nigeria", multiplier: 0.22, currency: "NGN", tier: "Tier 4 (Emerging)" },
];

export const PAYMENT_RAILS = {
  stripe: { id: "stripe", name: "Stripe (Card)", pctFee: 0.029, fixedUsd: 0.3 },
  paddle: { id: "paddle", name: "Paddle (MoR)", pctFee: 0.05, fixedUsd: 0.5 },
  lemonsqueezy: { id: "lemonsqueezy", name: "Lemon Squeezy (MoR)", pctFee: 0.05, fixedUsd: 0.5 },
  gumroad: { id: "gumroad", name: "Gumroad (10% + Card)", pctFee: 0.129, fixedUsd: 0.3 },
  paypal: { id: "paypal", name: "PayPal Standard", pctFee: 0.0349, fixedUsd: 0.49 },
  base_usdc: { id: "base_usdc", name: "Base USDC (0% Platform)", pctFee: 0, fixedUsd: 0.001 },
};

function roundPsych(num) {
  if (num <= 9) return Math.max(5, Math.round(num));
  if (num <= 25) return Math.round(num / 5) * 5 - 1 > 9 ? Math.round(num / 5) * 5 - 1 : Math.round(num);
  if (num <= 120) return Math.max(19, Math.round(num / 10) * 10 - 1);
  return Math.round(num / 50) * 50 - 1;
}

export function computeRailEconomics(priceUsd, cogsUsd = 0, railId = "stripe") {
  const rail = PAYMENT_RAILS[railId] || PAYMENT_RAILS.stripe;
  const price = Math.max(0, Number(priceUsd) || 0);
  const cogs = Math.max(0, Number(cogsUsd) || 0);
  const paymentFeeUsd = price > 0 ? +(price * rail.pctFee + rail.fixedUsd).toFixed(2) : 0;
  const netProfitUsd = +(price - paymentFeeUsd - cogs).toFixed(2);
  const netMarginPct = price > 0 ? +((netProfitUsd / price) * 100).toFixed(1) : 0;
  const usdcDeltaUsd = +(paymentFeeUsd - 0.001).toFixed(2);
  return {
    rail: rail.id,
    railName: rail.name,
    priceUsd: price,
    cogsUsd: cogs,
    paymentFeeUsd,
    netProfitUsd,
    netMarginPct,
    savingsWithBaseUsdcUsd: Math.max(0, usdcDeltaUsd),
  };
}

export function architectPricing({
  cogsUsd = 4,
  targetMarginPct = 80,
  anchorArpaUsd = 29,
  rail = "stripe",
  annualDiscountPct = 17,
} = {}) {
  const cogs = Math.max(0, Math.min(5000, Number(cogsUsd) || 4));
  const margin = Math.max(30, Math.min(95, Number(targetMarginPct) || 80)) / 100;
  const minFloorFromCogs = cogs > 0 ? (cogs + 0.5) / Math.max(0.1, 1 - margin - 0.05) : 9;
  const proMonthly = roundPsych(Math.max(Number(anchorArpaUsd) || 29, minFloorFromCogs));
  const starterMonthly = roundPsych(Math.max(9, proMonthly * 0.42));
  const scaleMonthly = roundPsych(Math.max(proMonthly * 2.8, 79));

  const disc = Math.max(10, Math.min(40, Number(annualDiscountPct) || 17)) / 100;
  const toAnnual = (m) => ({
    monthlyUsd: m,
    annualTotalUsd: Math.round(m * 12 * (1 - disc)),
    effectiveMonthlyUsd: +(m * (1 - disc)).toFixed(2),
    savingsUsd: Math.round(m * 12 * disc),
  });

  const tiers = [
    {
      tier: "Starter",
      badge: "Entry",
      ...toAnnual(starterMonthly),
      economics: computeRailEconomics(starterMonthly, cogs * 0.6, rail),
      recommendedRatioVsNext: +(proMonthly / starterMonthly).toFixed(2),
    },
    {
      tier: "Pro",
      badge: "Most Popular",
      ...toAnnual(proMonthly),
      economics: computeRailEconomics(proMonthly, cogs, rail),
      recommendedRatioVsNext: +(scaleMonthly / proMonthly).toFixed(2),
    },
    {
      tier: "Scale",
      badge: "Anchor",
      ...toAnnual(scaleMonthly),
      economics: computeRailEconomics(scaleMonthly, cogs * 2, rail),
      recommendedRatioVsNext: null,
    },
  ];

  const pppTable = PPP_COUNTRIES.map((c) => ({
    ...c,
    proMonthlyUsd: Math.max(5, Math.round(proMonthly * c.multiplier)),
    discountPct: Math.round((1 - c.multiplier) * 100),
  }));

  const stripePricePayloads = tiers.map((t) => ({
    nickname: `${t.tier} Monthly`,
    currency: "usd",
    unit_amount: t.monthlyUsd * 100,
    recurring: { interval: "month" },
    metadata: { tier: t.tier.toLowerCase(), badge: t.badge },
  }));

  return {
    inputs: { cogsUsd: cogs, targetMarginPct: Math.round(margin * 100), rail, annualDiscountPct: Math.round(disc * 100) },
    decoySpread: {
      proOverStarter: +(proMonthly / starterMonthly).toFixed(2),
      scaleOverPro: +(scaleMonthly / proMonthly).toFixed(2),
      healthyRange: "2.0x–3.5x between adjacent tiers",
    },
    tiers,
    pppSample: pppTable,
    stripePricePayloads,
  };
}

function stripHtmlToText(html) {
  return String(html || "")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function extractPrices(text) {
  const matches = [];
  const re = /\$\s?(\d{1,4}(?:,\d{3})*(?:\.\d{1,2})?)\s*(?:\/\s*(?:mo|month|yr|year|user|seat))?/gi;
  let m;
  while ((m = re.exec(text)) !== null) {
    const val = Number(m[1].replace(/,/g, ""));
    if (!Number.isNaN(val) && val >= 1 && val <= 5000) {
      matches.push(val);
    }
  }
  const uniqueSorted = [...new Set(matches)].sort((a, b) => a - b);
  return uniqueSorted.slice(0, 12);
}

export function auditPricingHtml({ html, url = "https://example.com/pricing", elapsedMs = 0 }) {
  const rawHtml = String(html || "");
  const text = stripHtmlToText(rawHtml);
  const lower = text.toLowerCase();
  const htmlLower = rawHtml.toLowerCase();

  const detectedPrices = extractPrices(text);
  const paidPrices = detectedPrices.filter((p) => p > 0);
  const hasMultiTier = paidPrices.length >= 2 && paidPrices.length <= 8;

  let spreadRatio = 0;
  if (paidPrices.length >= 2) {
    spreadRatio = +(paidPrices[paidPrices.length - 1] / paidPrices[0]).toFixed(2);
  }
  const decoyOk = spreadRatio >= 2.0 || (paidPrices.length >= 3 && paidPrices[1] / paidPrices[0] >= 1.8);

  const hasAnnual = /(annual|yearly|billed\s+yearly|save\s+\d+%|months?\s+free|\/yr)/i.test(text);
  const hasRecommended = /(most\s+popular|recommended|best\s+value|popular\s+plan)/i.test(text);
  const hasEnterprise = /(enterprise|custom\s+pricing|contact\s+sales|talk\s+to\s+sales|book\s+a\s+demo)/i.test(text);
  const hasValueMetric = /(per\s+seat|per\s+user|credits?|requests?|api\s+calls?|tokens?|workspaces?|projects?|gb|emails?)/i.test(text);
  const hasRiskReversal = /(money[- ]back|refund|cancel\s+anytime|guarantee|free\s+trial|14[- ]day|30[- ]day)/i.test(text);
  const hasPppOrCurrency = /(purchasing\s+power|ppp|eur|gbp|currency|local\s+pricing|usdc|crypto)/i.test(text);
  const hasFaq = /(frequently\s+asked|pricing\s+faq|\bfaq\b|can\s+i\s+cancel|switch\s+plans)/i.test(text);
  const hasCta = /(get\s+started|start\s+free|subscribe|upgrade|buy\s+now|choose\s+plan|try\s+free)/i.test(text);
  const hasOfferJsonLd = /"@type"\s*:\s*"(?:offer|aggregateoffer|product|softwareapplication)"/i.test(htmlLower);
  const hasFreemiumGuardrail =
    !/(free\s+plan|free\s+tier|\$0)/i.test(text) ||
    /(up\s+to\s+\d+|limit|quota|credit|per\s+month|per\s+day|rate\s+limit|no\s+credit\s+card)/i.test(text);

  const checks = [
    {
      id: "multi_tier_anchor",
      title: "Multi-Tier Price Anchoring (2–4 Paid Tiers)",
      points: 12,
      passed: hasMultiTier,
      detail: hasMultiTier
        ? `Detected ${paidPrices.length} distinct USD price points: ${paidPrices.map((p) => `$${p}`).join(", ")}.`
        : `Detected ${paidPrices.length} price point(s); single-tier pricing forfeits 25–40% expansion ARPU.`,
      fix: "Publish 3 distinct paid tiers (Starter / Pro / Scale) with clear capability separation.",
    },
    {
      id: "decoy_spread_ratio",
      title: "Decoy & Anchor Spread Ratio (>= 2.0x)",
      points: 10,
      passed: decoyOk,
      detail: decoyOk
        ? `Top-to-entry anchor spread is ${spreadRatio}x, pulling buyers toward the middle tier.`
        : `Spread ratio is ${spreadRatio}x; tiers sit too close together to trigger decoy framing.`,
      fix: "Price Pro at 2.2x–2.8x Starter and Scale at 2.8x–4x Pro to anchor Pro as the obvious value.",
    },
    {
      id: "annual_billing_discount",
      title: "Annual Billing Toggle & Savings Framing",
      points: 10,
      passed: hasAnnual,
      detail: hasAnnual
        ? "Annual billing option or savings framing detected."
        : "No annual billing toggle or '2 months free' framing detected.",
      fix: "Add a Monthly / Annual toggle offering 17% ('2 months free') or 20% off to lock 12-month cash flow.",
    },
    {
      id: "recommended_tier_highlight",
      title: "Visual 'Most Popular' Middle-Tier Highlight",
      points: 8,
      passed: hasRecommended,
      detail: hasRecommended
        ? "Recommended / Most Popular visual cue detected."
        : "No 'Most Popular' or 'Recommended' tier highlight detected.",
      fix: "Highlight the target ARPU tier with a border + 'Most Popular' badge to reduce choice paralysis.",
    },
    {
      id: "enterprise_custom_anchor",
      title: "Enterprise / Custom High-Anchor Tier",
      points: 8,
      passed: hasEnterprise,
      detail: hasEnterprise
        ? "Enterprise / Contact Sales high anchor present."
        : "Missing Enterprise/Custom tier — capping high-WTP B2B deals.",
      fix: "Add an Enterprise card ('Custom / Contact Sales' with SSO, SLA, custom limits) to lift B2B deals.",
    },
    {
      id: "value_metric_clarity",
      title: "Explicit Value Metric Scaling",
      points: 8,
      passed: hasValueMetric,
      detail: hasValueMetric
        ? "Clear scaling metric (seats, credits, API calls, workspaces, or usage) found."
        : "No explicit value metric scaling found alongside tier features.",
      fix: "Tie higher tiers to a clear growth metric (seats, API calls, or monthly credits) instead of flat toggles.",
    },
    {
      id: "risk_reversal_guarantee",
      title: "Risk Reversal (Refund / Cancel Anytime)",
      points: 8,
      passed: hasRiskReversal,
      detail: hasRiskReversal
        ? "Refund policy, guarantee, or 'cancel anytime' reassurance detected."
        : "No risk-reversal copy near pricing tiers.",
      fix: "Place a concise '14-day money-back guarantee · Cancel in 1 click' line right below your CTAs.",
    },
    {
      id: "ppp_or_multi_currency",
      title: "PPP / Multi-Currency / Zero-Fee Rail Option",
      points: 8,
      passed: hasPppOrCurrency,
      detail: hasPppOrCurrency
        ? "Multi-currency, PPP regional pricing, or USDC rail support detected."
        : "USD-only pricing without Purchasing Power Parity or 0%-fee USDC option.",
      fix: "Enable localized PPP discounts (25%–75% off in emerging markets) or 0%-fee Base USDC checkout.",
    },
    {
      id: "pricing_faq_objections",
      title: "Pricing Objection FAQ Section",
      points: 8,
      passed: hasFaq,
      detail: hasFaq
        ? "Billing/cancellation FAQ section detected on page."
        : "Missing pricing FAQ section to resolve procurement & refund objections.",
      fix: "Add 4–6 pricing FAQs covering refunds, overage rules, team seats, and invoicing.",
    },
    {
      id: "cta_action_clarity",
      title: "Action-Oriented Tier CTAs",
      points: 8,
      passed: hasCta,
      detail: hasCta
        ? "Action-oriented conversion CTAs detected."
        : "Clear conversion CTA phrases (Start Free, Subscribe, Upgrade) not detected.",
      fix: "Use specific outcome CTAs ('Start Pro Trial', 'Deploy in 60s') instead of generic labels.",
    },
    {
      id: "schema_offer_jsonld",
      title: "Schema.org Offer / SoftwareApplication JSON-LD",
      points: 6,
      passed: hasOfferJsonLd,
      detail: hasOfferJsonLd
        ? "Structured Offer / Product JSON-LD detected for Google & AI Search."
        : "Missing Offer/SoftwareApplication JSON-LD — ChatGPT Search & Perplexity cannot cite exact prices.",
      fix: "Embed Schema.org SoftwareApplication + AggregateOffer JSON-LD in <head>.",
    },
    {
      id: "freemium_abuse_guardrail",
      title: "Freemium Abuse / Margin Guardrail",
      points: 6,
      passed: hasFreemiumGuardrail,
      detail: hasFreemiumGuardrail
        ? "Free tier quota or gated access guardrail verified."
        : "Free plan mentions lack visible quota/rate-limit guardrails.",
      fix: "Display explicit free-tier limits (e.g., 100 calls/mo) so heavy users upgrade predictably.",
    },
  ];

  const score = checks.reduce((sum, c) => sum + (c.passed ? c.points : 0), 0);
  const grade = score >= 90 ? "A" : score >= 75 ? "B" : score >= 60 ? "C" : score >= 40 ? "D" : "F";
  const topFixes = checks.filter((c) => !c.passed).map((c) => ({ id: c.id, title: c.title, points: c.points, fix: c.fix }));
  const medianPrice = paidPrices.length ? paidPrices[Math.floor(paidPrices.length / 2)] : 29;

  return {
    url,
    elapsedMs,
    score,
    grade,
    detectedPricesUsd: paidPrices,
    spreadRatio,
    passedCount: checks.filter((c) => c.passed).length,
    totalChecks: checks.length,
    checks,
    topFixes,
    recommendedMatrix: architectPricing({ anchorArpaUsd: medianPrice }),
  };
}

export async function scanPricingUrl(rawUrl, deps = {}) {
  const fetched = await safeFetchHtml(rawUrl, deps);
  return auditPricingHtml({
    html: fetched.html,
    url: fetched.finalUrl,
    elapsedMs: fetched.elapsedMs,
  });
}
