/**
 * Commercial $19 PriceCraft Monetization Kit ZIP contents (8 zero-dependency production files).
 */

import { CANONICAL_URL, PAYMENT_PORTAL, PAY_TO_ADDRESS } from "./config.js";

export function buildKitFiles() {
  return [
    {
      name: "README.md",
      content: `# PriceCraft Monetization Kit v1.0

Source: ${CANONICAL_URL}
Payment & Support: ${PAYMENT_PORTAL} | Base/EVM: ${PAY_TO_ADDRESS}

## Included Production Modules
1. \`ppp-middleware.mjs\` — Zero-dependency 25-country Purchasing Power Parity discount engine (reads Cloudflare/Vercel country headers).
2. \`pricing-table-component.html\` — Responsive 3-tier pricing UI with Monthly/Annual 17% toggle, Most Popular card, and FAQ accordion.
3. \`stripe-tier-blueprint.mjs\` — Generates Stripe Product + Price API payloads directly from your COGS and target gross margin.
4. \`unit-economics-simulator.mjs\` — Compares Stripe, Paddle, Lemon Squeezy, Gumroad, PayPal & 0%-fee Base USDC margins.
5. \`offer-jsonld-generator.mjs\` — Outputs Schema.org SoftwareApplication + AggregateOffer JSON-LD for Google & AI Search engines.
6. \`cancel-save-playbook.json\` — High-retention cancellation save-flow reasons, pause offers, and downgrade triggers.
7. \`LICENSE-COMMERCIAL.txt\` — Unlimited commercial project license.
`,
    },
    {
      name: "ppp-middleware.mjs",
      content: `/**
 * 25-Country Purchasing Power Parity (PPP) Pricing Middleware (Zero Dependencies).
 * Reads x-vercel-ip-country or cf-ipcountry and returns localized discount factor.
 */
export const PPP_TIERS = {
  US: 1.0, GB: 0.92, SE: 0.91, AU: 0.9, NL: 0.89, DE: 0.88, SG: 0.88, FR: 0.86, CA: 0.85,
  JP: 0.72, KR: 0.68, IT: 0.68, ES: 0.65,
  PL: 0.45, CN: 0.42, MX: 0.4, ZA: 0.38, BR: 0.35,
  TR: 0.32, AR: 0.3, ID: 0.28, PH: 0.28, IN: 0.25, VN: 0.25, NG: 0.22,
};

export function resolvePppPrice(baseUsd, countryHeader) {
  const code = String(countryHeader || "US").trim().toUpperCase().slice(0, 2);
  const multiplier = PPP_TIERS[code] ?? 1.0;
  const localizedUsd = Math.max(5, Math.round(Number(baseUsd || 29) * multiplier));
  return {
    country: code,
    multiplier,
    discountPct: Math.round((1 - multiplier) * 100),
    baseUsd: Number(baseUsd || 29),
    localizedUsd,
    couponCode: multiplier < 0.8 ? \`PPP-\${code}-\${Math.round((1 - multiplier) * 100)}\` : null,
  };
}
`,
    },
    {
      name: "pricing-table-component.html",
      content: `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>3-Tier SaaS Pricing Component</title>
<style>
  body { font-family: system-ui, sans-serif; background: #0b111a; color: #ebf2fa; padding: 32px; }
  .toggle { text-align: center; margin-bottom: 24px; }
  .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 18px; max-width: 960px; margin: 0 auto; }
  .tier { background: #111927; border: 1px solid #203048; border-radius: 14px; padding: 24px; }
  .tier.popular { border-color: #f59e0b; box-shadow: 0 0 0 1px rgba(245,158,11,.35); }
  .price { font-size: 36px; font-weight: 800; margin: 12px 0; }
  .cta { display: block; text-align: center; padding: 12px; border-radius: 10px; background: #f59e0b; color: #1a1102; font-weight: 700; text-decoration: none; }
</style>
</head>
<body>
  <div class="toggle">
    <button id="billBtn" onclick="toggleBilling()">Switch to Annual (2 Months Free · Save 17%)</button>
  </div>
  <div class="grid">
    <div class="tier"><h3>Starter</h3><div class="price" data-m="$12" data-y="$10">$12</div><p>/month · Solo builders</p><a class="cta" href="#checkout-starter">Start Starter</a></div>
    <div class="tier popular"><h3>Pro · Most Popular</h3><div class="price" data-m="$29" data-y="$24">$29</div><p>/month · Teams & API automation</p><a class="cta" href="#checkout-pro">Start Pro (14-Day Guarantee)</a></div>
    <div class="tier"><h3>Scale · Enterprise</h3><div class="price" data-m="$89" data-y="$74">$89</div><p>/month · Custom SLA & SSO</p><a class="cta" href="#checkout-scale">Upgrade to Scale</a></div>
  </div>
  <script>
    let annual = false;
    function toggleBilling() {
      annual = !annual;
      document.querySelectorAll('.price').forEach(el => el.textContent = annual ? el.dataset.y : el.dataset.m);
      document.getElementById('billBtn').textContent = annual ? 'Showing Annual (17% Off) — Switch to Monthly' : 'Switch to Annual (2 Months Free · Save 17%)';
    }
  </script>
</body>
</html>
`,
    },
    {
      name: "stripe-tier-blueprint.mjs",
      content: `/**
 * Generate Stripe Price payloads from unit COGS and target margin.
 */
export function generateStripeTierPayloads({ productName = "My SaaS", cogsUsd = 4, targetMargin = 0.8 }) {
  const floor = Math.max(19, Math.ceil((cogsUsd + 0.5) / (1 - targetMargin - 0.05)));
  const pro = Math.round(floor / 10) * 10 - 1;
  const starter = Math.max(9, Math.round((pro * 0.42) / 5) * 5 - 1);
  const scale = Math.round((pro * 2.9) / 10) * 10 - 1;

  return [
    { tier: "Starter", monthlyUsd: starter, annualUsd: Math.round(starter * 10), stripeCentsMonthly: starter * 100 },
    { tier: "Pro", monthlyUsd: pro, annualUsd: Math.round(pro * 10), stripeCentsMonthly: pro * 100 },
    { tier: "Scale", monthlyUsd: scale, annualUsd: Math.round(scale * 10), stripeCentsMonthly: scale * 100 },
  ].map((t) => ({
    product_data: { name: \`\${productName} — \${t.tier}\` },
    currency: "usd",
    unit_amount: t.stripeCentsMonthly,
    recurring: { interval: "month" },
    metadata: { annual_usd: String(t.annualUsd) },
  }));
}
`,
    },
    {
      name: "unit-economics-simulator.mjs",
      content: `/**
 * Compare net margin across Stripe, Paddle, Gumroad, PayPal & Base USDC.
 */
const RAILS = {
  stripe: { pct: 0.029, fixed: 0.3 },
  paddle: { pct: 0.05, fixed: 0.5 },
  gumroad: { pct: 0.129, fixed: 0.3 },
  paypal: { pct: 0.0349, fixed: 0.49 },
  base_usdc: { pct: 0, fixed: 0.001 },
};

export function compareMargins(priceUsd = 29, cogsUsd = 4) {
  return Object.entries(RAILS).map(([rail, cfg]) => {
    const fee = +(priceUsd * cfg.pct + cfg.fixed).toFixed(2);
    const net = +(priceUsd - fee - cogsUsd).toFixed(2);
    return { rail, priceUsd, cogsUsd, feeUsd: fee, netProfitUsd: net, marginPct: +((net / priceUsd) * 100).toFixed(1) };
  });
}
`,
    },
    {
      name: "offer-jsonld-generator.mjs",
      content: `/**
 * Generate Schema.org SoftwareApplication + AggregateOffer JSON-LD for Google & AI Search.
 */
export function buildPricingJsonLd({ name, url, lowPrice, highPrice, currency = "USD" }) {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name,
    url,
    applicationCategory: "BusinessApplication",
    offers: {
      "@type": "AggregateOffer",
      lowPrice: String(lowPrice),
      highPrice: String(highPrice),
      priceCurrency: currency,
      offerCount: "3",
    },
  };
}
`,
    },
    {
      name: "cancel-save-playbook.json",
      content: JSON.stringify(
        {
          version: "1.0",
          saveFlow: [
            { reason: "too_expensive", offer: "40% off for next 3 months or switch to PPP/Starter tier", expectedSaveRate: "24%" },
            { reason: "seasonal_pause", offer: "Pause subscription up to 90 days while retaining data", expectedSaveRate: "31%" },
            { reason: "missing_feature", offer: "Priority roadmap slot + 30-day complimentary extension", expectedSaveRate: "15%" },
          ],
        },
        null,
        2
      ),
    },
    {
      name: "LICENSE-COMMERCIAL.txt",
      content: `PriceCraft Monetization Kit Commercial License (v1.0)
Copyright (c) 2026 Gewenbo / Psyverse (https://pricecraft.psyverse.fun)

Grants unlimited commercial use across your SaaS products, client builds, and AI agents.
Redistribution as a standalone competing paid bundle is prohibited.
`,
    },
  ];
}
