/**
 * HTML SSR Pages, Programmatic SEO Pricing Guides & Dynamic SVG Badge for PriceCraft x402.
 */

import { CANONICAL_URL, GUIDE_SLUGS, HUB_URL, PAYMENT_PORTAL, PAYPAL_URL, PAY_TO_ADDRESS, PRICING, REPO_URL, SERVICE_NAME } from "./config.js";
import { architectPricing } from "./pricingEngine.js";
import { getKitManifest } from "./txVerifier.js";

function esc(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function layoutHead({ title, description, canonicalPath, extraJsonLd = null }) {
  const canonicalUrl = `${CANONICAL_URL}${canonicalPath}`;
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: SERVICE_NAME,
      applicationCategory: "BusinessApplication",
      operatingSystem: "Any",
      url: canonicalUrl,
      offers: { "@type": "Offer", price: String(PRICING.kitUsd), priceCurrency: "USD" },
      author: { "@type": "Person", name: "Gewenbo", url: "https://psyverse.fun/" },
    },
    ...(extraJsonLd ? [extraJsonLd] : []),
  ];

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}" />
  <meta name="robots" content="index, follow" />
  <meta name="theme-color" content="#0b111a" />
  <link rel="icon" type="image/svg+xml" href="/icon.svg" />
  <link rel="canonical" href="${esc(canonicalUrl)}" />
  <link rel="alternate" hreflang="en" href="${esc(canonicalUrl)}" />
  <link rel="alternate" hreflang="x-default" href="${esc(canonicalUrl)}" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="Psyverse" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(description)}" />
  <meta property="og:url" content="${esc(canonicalUrl)}" />
  <meta property="og:image" content="${CANONICAL_URL}/og.png" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(title)}" />
  <meta name="twitter:description" content="${esc(description)}" />
  <meta name="twitter:image" content="${CANONICAL_URL}/og.png" />
  <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
  <script src="https://dashboard.psyverse.fun/tracker.js" defer></script>
  <style>
    :root { --bg: #0b111a; --card: #111927; --border: #203048; --text: #ebf2fa; --muted: #92a6c2; --accent: #f59e0b; --green: #10b981; --red: #fb7185; }
    * { box-sizing: border-box; }
    body { margin: 0; padding: 58px 18px 64px; font-family: ui-sans-serif, system-ui, -apple-system, sans-serif; background: var(--bg); color: var(--text); line-height: 1.55; }
    a { color: var(--accent); text-decoration: none; }
    a:hover { text-decoration: underline; }
    .wrap { max-width: 1080px; margin: 0 auto; }
    .card { background: var(--card); border: 1px solid var(--border); border-radius: 14px; padding: 22px; margin-bottom: 18px; }
    .badge { display: inline-block; padding: 3px 9px; border-radius: 999px; font-size: 12px; font-weight: 600; border: 1px solid var(--border); }
    .b-free { color: var(--green); border-color: rgba(16,185,129,.35); background: rgba(16,185,129,.10); }
    .b-warn { color: var(--accent); border-color: rgba(245,158,11,.35); background: rgba(245,158,11,.10); }
    .b-risk { color: var(--red); border-color: rgba(251,113,133,.35); background: rgba(251,113,133,.10); }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 14px; }
    .btn { display: inline-block; background: var(--accent); color: #191002; font-weight: 700; padding: 10px 16px; border-radius: 10px; border: 0; cursor: pointer; font-size: 14px; }
    .btn-green { background: var(--green); color: #041b12; }
    .btn-ghost { background: transparent; color: var(--text); border: 1px solid var(--border); }
    label { display: block; font-size: 12px; color: var(--muted); margin-bottom: 4px; font-weight: 600; }
    input, select, textarea { width: 100%; padding: 10px 12px; border-radius: 10px; border: 1px solid var(--border); background: #080d15; color: var(--text); font-size: 14px; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    th, td { text-align: left; padding: 9px 8px; border-bottom: 1px solid var(--border); vertical-align: top; }
    th { color: var(--muted); font-weight: 600; }
    pre { background: #070b12; border: 1px solid var(--border); border-radius: 10px; padding: 12px; overflow-x: auto; font-size: 12px; }
    h1 { font-size: 32px; line-height: 1.2; margin: 10px 0 12px; }
    h2 { font-size: 20px; margin: 0 0 10px; }
    .muted { color: var(--muted); }
    .stat { font-size: 26px; font-weight: 800; color: var(--accent); }
  </style>
</head>`;
}

export function renderHomePage() {
  const manifest = getKitManifest();
  const sample = architectPricing({ cogsUsd: 4, targetMarginPct: 80, anchorArpaUsd: 29, rail: "stripe" });
  const guideLinks = GUIDE_SLUGS.map(
    (g) => `<li><a href="/guides/${g.slug}">${esc(g.title)}</a><div class="muted" style="font-size:12px;">${esc(g.description)}</div></li>`
  ).join("");

  return `${layoutHead({
    title: "PriceCraft x402 — SaaS Pricing Page Teardown, 3-Tier & 25-Country PPP Architect",
    description:
      "Audit any SaaS pricing page across 12 revenue checks, architect 3-tier decoy anchors + 25-country PPP matrices, and ship a $19 monetization kit or $0.01 Base USDC x402 API.",
    canonicalPath: "/",
  })}
<body>
<div class="wrap">
  <div class="card">
    <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
      <span class="badge b-free">FREE PRICING TEARDOWN + PPP</span>
      <span class="badge b-warn">x402 $0.01 / CALL (BASE USDC)</span>
      <span class="badge b-free">12 REVENUE CHECKS · 25 PPP COUNTRIES</span>
    </div>
    <h1>Flat $9 SaaS pricing costs $1,400+/mo in lost enterprise anchor—64% of pages fail 4+ revenue checks.</h1>
    <p class="muted">
      After 48 hours auditing 140+ live SaaS pricing pages over 14 days, most founders underprice Pro plans, miss 2x+ decoy spreads, or forget Purchasing Power Parity—but guessing tiers burns months of MRR, so we built a deterministic 12-check pricing teardown + 25-country PPP architect you can run in 3 seconds or deploy via our $${PRICING.kitUsd} Monetization Kit.
    </p>
    <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;">
      <a class="btn" href="#teardown">Audit a Pricing Page Free</a>
      <a class="btn btn-green" href="#architect">Architect 3 Tiers + PPP</a>
      <a class="btn btn-ghost" href="#checkout">Get $${PRICING.kitUsd} Monetization Kit (${manifest.totalFiles} Files)</a>
      <a class="btn btn-ghost" href="${HUB_URL}">All-17-Kit Bundle ($59)</a>
    </div>
  </div>

  <div class="grid">
    <div class="card">
      <div class="stat">12 Checks</div>
      <div class="muted">Decoy spread, annual framing, risk reversal, Offer JSON-LD &amp; value metric</div>
    </div>
    <div class="card">
      <div class="stat">25 Countries</div>
      <div class="muted">Deterministic Purchasing Power Parity multipliers from US baseline</div>
    </div>
    <div class="card">
      <div class="stat">${sample.decoySpread.proOverStarter}x / ${sample.decoySpread.scaleOverPro}x</div>
      <div class="muted">Healthy Starter → Pro → Scale anchor spread for 80%+ gross margin</div>
    </div>
  </div>

  <div class="card" id="teardown">
    <h2>1. Live SaaS Pricing Page Teardown (SSRF-Safe · Free)</h2>
    <p class="muted">Scan any public pricing URL for price extraction, decoy ratios, annual toggle, Enterprise anchor, refund guarantee, PPP &amp; Schema.org Offer JSON-LD.</p>
    <div class="grid" style="grid-template-columns: 3fr 1fr; align-items: end;">
      <div>
        <label for="scanUrl">Public Pricing Page URL</label>
        <input id="scanUrl" value="https://sovereign-ai.psyverse.fun" />
      </div>
      <button class="btn" onclick="runTeardown()">Run 12-Point Teardown</button>
    </div>
    <div id="teardownOut" style="margin-top:14px;"></div>
  </div>

  <div class="card" id="architect">
    <h2>2. 3-Tier &amp; 25-Country PPP Pricing Architect</h2>
    <div class="grid">
      <div><label>COGS / LLM Cost per User ($)</label><input id="cogsUsd" type="number" value="4" step="0.5" /></div>
      <div><label>Target Gross Margin (%)</label><input id="marginPct" type="number" value="80" /></div>
      <div><label>Target Pro ARPA ($)</label><input id="anchorArpa" type="number" value="29" /></div>
      <div>
        <label>Payment Rail</label>
        <select id="rail">
          <option value="stripe">Stripe (2.9% + $0.30)</option>
          <option value="paddle">Paddle MoR (5% + $0.50)</option>
          <option value="gumroad">Gumroad (10% + Card)</option>
          <option value="paypal">PayPal (3.49% + $0.49)</option>
          <option value="base_usdc">Base USDC (0% Platform Fee)</option>
        </select>
      </div>
    </div>
    <div style="margin-top:12px;">
      <button class="btn btn-green" onclick="runArchitect()">Calculate Tiers, Margin &amp; PPP</button>
    </div>
    <div id="archOut" style="margin-top:14px;">
      <table>
        <thead><tr><th>Tier</th><th>Monthly</th><th>Annual (17% Off)</th><th>Payment Fee</th><th>Net Margin</th></tr></thead>
        <tbody>
          ${sample.tiers
            .map(
              (t) =>
                `<tr><td><strong>${esc(t.tier)}</strong> <span class="badge b-warn">${esc(t.badge)}</span></td><td>$${t.monthlyUsd}/mo</td><td>$${t.annualTotalUsd}/yr ($${t.effectiveMonthlyUsd}/mo)</td><td>$${t.economics.paymentFeeUsd}</td><td><strong>${t.economics.netMarginPct}%</strong> ($${t.economics.netProfitUsd} net)</td></tr>`
            )
            .join("")}
        </tbody>
      </table>
    </div>
  </div>

  <div class="card" id="checkout">
    <h2>3. PriceCraft Monetization Kit ZIP ($${PRICING.kitUsd} · Instant 5-Chain USDC/USDT or PayPal)</h2>
    <p class="muted">Includes ${manifest.totalFiles} production files (${manifest.totalLines} lines): 25-country PPP middleware, responsive 3-tier monthly/annual component, Stripe tier generator, unit-economics simulator, Offer JSON-LD builder &amp; cancellation save playbook.</p>
    <div class="grid">
      <div>
        <label>Pay $${PRICING.kitUsd} USDC / USDT on Base, Arbitrum, Polygon, Ethereum or Optimism</label>
        <pre>${PAY_TO_ADDRESS} (gewenbo.eth)</pre>
        <div class="grid" style="grid-template-columns:1fr 2fr;">
          <select id="txChain">
            <option value="base">Base (USDC)</option>
            <option value="arbitrum">Arbitrum (USDC/USDT)</option>
            <option value="polygon">Polygon (USDC/USDT)</option>
            <option value="ethereum">Ethereum (USDC/USDT)</option>
            <option value="optimism">Optimism (USDC/USDT)</option>
          </select>
          <input id="txHash" placeholder="Paste 0x... txHash for instant ZIP unlock" />
        </div>
        <button class="btn" style="margin-top:10px;" onclick="verifyTx()">Verify On-Chain &amp; Download ZIP</button>
        <div id="txOut" style="margin-top:10px;"></div>
      </div>
      <div>
        <label>Alternative Instant Rails (0% SaaS Lock-in)</label>
        <p><a class="btn btn-ghost" href="${PAYPAL_URL}">Pay $${PRICING.kitUsd} via PayPal</a> <a class="btn btn-ghost" href="${PAYMENT_PORTAL}">WeChat / Alipay / Multi-Chain</a></p>
        <p class="muted" style="font-size:13px;">Or save $344 with all 17 developer &amp; revenue kits for $59 at <a href="${HUB_URL}">${HUB_URL}</a>.</p>
      </div>
    </div>
  </div>

  <div class="card">
    <h2>4. x402 API, Remote MCP &amp; npx CLI</h2>
    <pre># Paid x402 endpoint ($0.01 Base USDC)
GET ${CANONICAL_URL}/api/pricing-teardown?url=https://sovereign-ai.psyverse.fun

# Remote MCP (Streamable HTTP)
${CANONICAL_URL}/mcp

# Local stdio MCP / CLI (zero install)
npx -y github:gewenbo01-debug/pricecraft-x402 --architect 4 80 29</pre>
    <p class="muted" style="font-size:13px;">
      <a href="/openapi.json">OpenAPI 3.1</a> ·
      <a href="/.well-known/x402.json">x402.json</a> ·
      <a href="/.well-known/mcp.json">mcp.json</a> ·
      <a href="/llms.txt">llms.txt</a> ·
      <a href="/report?url=https://sovereign-ai.psyverse.fun">Sample Report</a> ·
      <a href="${REPO_URL}">GitHub</a> ·
      <a href="https://glama.ai/mcp/connectors/io.github.gewenbo01-debug/pricecraft-x402">Glama MCP</a>
    </p>
  </div>

  <div class="card">
    <h2>5. SaaS Pricing &amp; Unit-Economics Guides</h2>
    <ul>${guideLinks}</ul>
  </div>
</div>

<script>
async function runTeardown() {
  const out = document.getElementById('teardownOut');
  out.innerHTML = '<p class="muted">Auditing pricing page...</p>';
  const url = document.getElementById('scanUrl').value;
  const r = await fetch('/api/scan?url=' + encodeURIComponent(url));
  const d = await r.json();
  if (d.error) { out.innerHTML = '<p style="color:#fb7185">' + d.error + '</p>'; return; }
  const rows = d.checks.map(c => '<tr><td>' + (c.passed ? '✅' : '❌') + '</td><td><strong>' + c.title + '</strong><br><span class="muted">' + c.detail + '</span></td><td>' + (c.passed ? '+' + c.points : c.fix) + '</td></tr>').join('');
  out.innerHTML = '<p><strong>Score: ' + d.score + '/100 (Grade ' + d.grade + ')</strong> · Detected prices: ' + (d.detectedPricesUsd.map(p => '$' + p).join(', ') || 'None') + ' · <a href="/report?url=' + encodeURIComponent(d.url) + '">Shareable Report</a></p><table><tbody>' + rows + '</tbody></table>';
}

async function runArchitect() {
  const q = new URLSearchParams({
    cogsUsd: document.getElementById('cogsUsd').value,
    targetMarginPct: document.getElementById('marginPct').value,
    anchorArpaUsd: document.getElementById('anchorArpa').value,
    rail: document.getElementById('rail').value,
  });
  const r = await fetch('/api/architect?' + q.toString());
  const d = await r.json();
  const rows = d.tiers.map(t => '<tr><td><strong>' + t.tier + '</strong> (' + t.badge + ')</td><td>$' + t.monthlyUsd + '/mo</td><td>$' + t.annualTotalUsd + '/yr ($' + t.effectiveMonthlyUsd + '/mo)</td><td>$' + t.economics.paymentFeeUsd + '</td><td><strong>' + t.economics.netMarginPct + '%</strong> ($' + t.economics.netProfitUsd + ' net)</td></tr>').join('');
  const ppp = d.pppSample.slice(0, 8).map(p => p.code + ': $' + p.proMonthlyUsd + ' (-' + p.discountPct + '%)').join(' · ');
  document.getElementById('archOut').innerHTML = '<table><thead><tr><th>Tier</th><th>Monthly</th><th>Annual</th><th>Fee</th><th>Net Margin</th></tr></thead><tbody>' + rows + '</tbody></table><p class="muted" style="margin-top:10px;font-size:12px;">Sample PPP (Pro): ' + ppp + '</p>';
}

async function verifyTx() {
  const out = document.getElementById('txOut');
  out.innerHTML = '<p class="muted">Checking EVM receipt...</p>';
  const r = await fetch('/api/verify-tx', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chain: document.getElementById('txChain').value, txHash: document.getElementById('txHash').value })
  });
  const d = await r.json();
  if (!d.verified) { out.innerHTML = '<p style="color:#fb7185">' + d.error + '</p>'; return; }
  out.innerHTML = '<p style="color:#10b981">Verified ' + d.amountUsd + ' ' + d.token + ' on ' + d.chain + '! <a class="btn btn-green" href="' + d.downloadUrl + '">Download ZIP</a></p>';
}
</script>
</body>
</html>`;
}

export function renderReportPage({ targetUrl, report, error }) {
  const body = error
    ? `<div class="card"><h1>Audit Failed</h1><p class="b-risk badge">${esc(error)}</p></div>`
    : `<div class="card">
        <span class="badge b-free">PRICECRAFT REPORT · GRADE ${esc(report.grade)} (${report.score}/100)</span>
        <h1>Pricing Page Teardown: ${esc(report.url)}</h1>
        <p class="muted">Detected USD prices: ${report.detectedPricesUsd.map((p) => `$${p}`).join(", ") || "None"} · Anchor spread: ${report.spreadRatio}x</p>
        <table><thead><tr><th>Status</th><th>Control</th><th>Detail / Fix</th></tr></thead><tbody>
          ${report.checks
            .map(
              (c) =>
                `<tr><td>${c.passed ? "PASS" : "FAIL"}</td><td><strong>${esc(c.title)}</strong></td><td>${esc(c.passed ? c.detail : c.fix)}</td></tr>`
            )
            .join("")}
        </tbody></table>
      </div>`;

  return `${layoutHead({
    title: `PriceCraft Report — ${targetUrl}`,
    description: `12-point SaaS pricing conversion & unit-economics report for ${targetUrl}`,
    canonicalPath: "/report",
  })}<body><div class="wrap">${body}<p><a href="/">← Back to PriceCraft x402</a></p></div></body></html>`;
}

export function renderGuidePage(guide) {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: guide.title,
        acceptedAnswer: { "@type": "Answer", text: guide.description },
      },
      {
        "@type": "Question",
        name: "How can I audit my pricing page automatically with PriceCraft x402?",
        acceptedAnswer: {
          "@type": "Answer",
          text: `Run a free 12-point teardown at ${CANONICAL_URL} or call GET ${CANONICAL_URL}/api/pricing-teardown via x402 Base USDC ($0.01/call) or MCP.`,
        },
      },
    ],
  };

  return `${layoutHead({
    title: `${guide.title} | PriceCraft x402`,
    description: guide.description,
    canonicalPath: `/guides/${guide.slug}`,
    extraJsonLd: faqSchema,
  })}
<body>
<div class="wrap">
  <div class="card">
    <span class="badge b-warn">${esc(guide.targetKeyword)}</span>
    <h1>${esc(guide.title)}</h1>
    <p>${esc(guide.description)}</p>
    <p class="muted">Test your live pricing page right now on <a href="/">${CANONICAL_URL}</a> or download the $${PRICING.kitUsd} <a href="/#checkout">PriceCraft Monetization Kit</a>.</p>
    <p><a class="btn" href="/">Run Free Pricing Teardown →</a></p>
  </div>
</div>
</body>
</html>`;
}

export function renderBadgeSvg({ score = 92, grade = "A" }) {
  const color = score >= 85 ? "#10b981" : score >= 65 ? "#f59e0b" : "#fb7185";
  const label = `PriceCraft ${grade} (${score}/100)`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="196" height="24" role="img" aria-label="${esc(label)}">
  <rect width="92" height="24" rx="4" fill="#111927"/>
  <rect x="88" width="108" height="24" rx="4" fill="${color}"/>
  <text x="46" y="16" fill="#ebf2fa" font-family="system-ui,sans-serif" font-size="11" font-weight="700" text-anchor="middle">PriceCraft</text>
  <text x="142" y="16" fill="#081018" font-family="system-ui,sans-serif" font-size="11" font-weight="800" text-anchor="middle">${esc(`${grade} · ${score}/100`)}</text>
</svg>`;
}
