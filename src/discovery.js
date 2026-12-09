/**
 * Machine-readable discovery documents & XML sitemap for PriceCraft x402.
 */

import { GUIDE_SLUGS, PAY_TO_ADDRESS, PRICING, SERVICE_ID, SERVICE_NAME, SERVICE_VERSION } from "./config.js";

export function buildX402Discovery(baseUrl) {
  return {
    version: 2,
    service: SERVICE_ID,
    name: SERVICE_NAME,
    network: "eip155:8453",
    payTo: PAY_TO_ADDRESS,
    resources: [`${baseUrl}/api/pricing-teardown`],
    endpoints: [
      {
        path: "/api/pricing-teardown",
        method: "GET",
        priceUsd: PRICING.teardownUsd,
        amountAtomic: PRICING.teardownAtomic,
        description:
          "SSRF-safe 12-point SaaS pricing page conversion teardown + decoy spread audit + 3-tier & 25-country PPP recommendation ($0.01 Base USDC).",
      },
    ],
    freeEndpoints: ["/api/health", "/api/scan", "/api/architect", "/api/ppp", "/api/kit-manifest", "/mcp"],
  };
}

export function buildOpenApiSpec(baseUrl) {
  return {
    openapi: "3.1.0",
    info: {
      title: SERVICE_NAME,
      version: SERVICE_VERSION,
      description:
        "SSRF-safe SaaS Pricing Page Teardown (12 conversion & decoy checks), 3-Tier & 25-Country PPP Pricing Architect, Stripe/USDC Margin Simulator, and $19 Monetization Kit.",
      "x-guidance":
        "Use FREE GET /api/architect or GET /api/ppp for 3-tier + PPP calculations, or GET /api/scan?url=... for quick pricing audits. Use PAID GET/POST /api/pricing-teardown ($0.01 Base USDC via x402) for machine-verified deep pricing teardowns with Stripe payloads.",
      contact: {
        name: "GeWenbo (gewenbo.eth)",
        email: "gewenbo888@gmail.com",
        url: "https://psyverse.fun/payment",
      },
    },
    servers: [{ url: baseUrl }],
    paths: {
      "/api/health": {
        get: { operationId: "healthCheck", summary: "Service health", security: [], responses: { 200: { description: "OK" } } },
      },
      "/api/architect": {
        get: {
          operationId: "architectPricingTiers",
          summary: "Generate 3-tier Starter/Pro/Scale pricing matrix, 25-country PPP table & Stripe payloads",
          security: [],
          parameters: [
            { name: "cogsUsd", in: "query", required: false, schema: { type: "number" } },
            { name: "targetMarginPct", in: "query", required: false, schema: { type: "number" } },
            { name: "anchorArpaUsd", in: "query", required: false, schema: { type: "number" } },
            { name: "rail", in: "query", required: false, schema: { type: "string" } },
          ],
          responses: { 200: { description: "3-tier matrix + PPP table" } },
        },
      },
      "/api/scan": {
        get: {
          operationId: "scanPricingQuick",
          summary: "Free 12-point SaaS pricing page conversion teardown",
          security: [],
          parameters: [{ name: "url", in: "query", required: true, schema: { type: "string", format: "uri" } }],
          responses: { 200: { description: "Pricing teardown report" } },
        },
      },
      "/api/pricing-teardown": {
        get: {
          operationId: "pricingTeardownPaid",
          summary: "Full SaaS pricing page teardown + decoy spread & PPP architect ($0.01 Base USDC via x402)",
          "x-payment-info": {
            protocols: [{ x402: { network: "eip155:8453", asset: "USDC" } }],
            price: { mode: "fixed", amount: String(PRICING.teardownUsd), currency: "USD" },
          },
          parameters: [{ name: "url", in: "query", required: true, schema: { type: "string", format: "uri" } }],
          responses: {
            200: { description: "Full pricing teardown report + Stripe & PPP matrix" },
            402: { description: "x402 Payment Required" },
          },
        },
      },
      "/api/verify-tx": {
        post: {
          operationId: "verifyKitOrder",
          summary: "Verify 5-chain USDC/USDT txHash ($19 Kit) and issue download token",
          security: [],
          responses: { 200: { description: "Order verified and download token issued" } },
        },
      },
    },
  };
}

export function buildMcpDiscovery(baseUrl) {
  return {
    mcpVersion: "2024-11-05",
    name: SERVICE_NAME,
    serverId: SERVICE_ID,
    version: SERVICE_VERSION,
    transport: "streamable-http",
    endpoint: `${baseUrl}/mcp`,
    openapi: `${baseUrl}/openapi.json`,
    x402: `${baseUrl}/.well-known/x402.json`,
    tools: [
      "teardown_pricing_page",
      "architect_saas_tiers",
      "calculate_ppp_matrix",
      "inspect_monetization_kit",
    ],
  };
}

export function buildLlmsTxt(baseUrl) {
  const guideLines = GUIDE_SLUGS.map((g) => `- ${g.title}: ${baseUrl}/guides/${g.slug}`);
  return `# ${SERVICE_NAME}

> SSRF-safe SaaS pricing page teardown (12 conversion & decoy checks), 3-tier + 25-country Purchasing Power Parity (PPP) architect, and Stripe vs Base USDC margin simulator.

## Free Endpoints & Tools
- 3-Tier & PPP Architect: ${baseUrl}/api/architect?cogsUsd=4&targetMarginPct=80&anchorArpaUsd=29
- Free Pricing Page Audit: ${baseUrl}/api/scan?url=https://sovereign-ai.psyverse.fun
- Remote MCP Endpoint (Streamable HTTP): ${baseUrl}/mcp
- Shareable Teardown Report: ${baseUrl}/report?url=https://sovereign-ai.psyverse.fun
- README SVG Badge: ${baseUrl}/badge.svg?url=https://sovereign-ai.psyverse.fun

## Paid Endpoints (x402 Base USDC)
- Full Pricing Teardown + Stripe/PPP Matrix ($0.01 USDC): ${baseUrl}/api/pricing-teardown?url=https://sovereign-ai.psyverse.fun
- OpenAPI Spec: ${baseUrl}/openapi.json
- x402 Discovery: ${baseUrl}/.well-known/x402.json

## PriceCraft Monetization Kit ($19 Digital Product)
- Instant 5-chain USDC/USDT Checkout: ${baseUrl}/#checkout
- Sovereign AI Builder Bundle ($59): https://sovereign-ai.psyverse.fun

## Programmatic SaaS Pricing Guides
${guideLines.join("\n")}
`;
}

export function buildRobotsTxt(baseUrl) {
  return `User-agent: *
Allow: /

User-agent: GPTBot
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: PerplexityBot
Allow: /

Sitemap: ${baseUrl}/sitemap.xml
`;
}

export function buildSitemapXml(baseUrl) {
  const urls = ["/", ...GUIDE_SLUGS.map((g) => `/guides/${g.slug}`)];
  const entries = urls
    .map(
      (u) => `  <url>
    <loc>${baseUrl}${u}</loc>
    <changefreq>weekly</changefreq>
    <priority>${u === "/" ? "1.0" : "0.8"}</priority>
  </url>`
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</urlset>
`;
}
