/**
 * Streamable HTTP & stdio MCP Server for PriceCraft x402.
 */

import { PRICING, SERVICE_ID, SERVICE_NAME, SERVICE_VERSION } from "./config.js";
import { PPP_COUNTRIES, architectPricing, auditPricingHtml, scanPricingUrl } from "./pricingEngine.js";
import { assertSafePublicUrl } from "./ssrf.js";
import { getKitManifest } from "./txVerifier.js";
import { buildPaymentRequiredBody, encodeBase64Json, extractPaymentHeader, verifyAndSettleX402 } from "./x402.js";

const TOOL_LIST = [
  {
    name: "architect_saas_tiers",
    description:
      "Design a 3-tier SaaS pricing matrix (Starter / Pro / Scale) with decoy spread ratios, annual billing math, net margin after Stripe/Paddle/Gumroad/USDC fees, and Stripe Price payloads.",
    annotations: {
      title: "Architect 3-Tier SaaS Pricing & Margin",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        cogsUsd: { type: "number", description: "Monthly COGS / LLM API cost per active user in USD" },
        targetMarginPct: { type: "number", description: "Target gross margin percentage (30-95)" },
        anchorArpaUsd: { type: "number", description: "Target Pro tier monthly price in USD" },
        rail: { type: "string", enum: ["stripe", "paddle", "lemonsqueezy", "gumroad", "paypal", "base_usdc"] },
        annualDiscountPct: { type: "number", description: "Annual discount percentage (10-40)" },
      },
    },
  },
  {
    name: "calculate_ppp_matrix",
    description:
      "Compute localized Purchasing Power Parity (PPP) pricing across 25 countries from a US baseline price.",
    annotations: {
      title: "Compute 25-Country PPP Pricing Table",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        baseUsd: { type: "number", description: "US baseline monthly price in USD (default 29)" },
      },
    },
  },
  {
    name: "inspect_monetization_kit",
    description:
      "Inspect the exact file manifest, line counts, and 5-chain USDC/USDT checkout details for the $19 PriceCraft Monetization Kit ZIP.",
    annotations: {
      title: "Inspect $19 Monetization Kit Manifest",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {},
    },
  },
  {
    name: "teardown_pricing_page",
    description:
      "Run an SSRF-safe 12-point SaaS pricing page conversion teardown (with decoy ratio, annual toggle, risk reversal & Offer JSON-LD audit) via Base USDC x402 ($0.01/call) or inline html.",
    annotations: {
      title: "Teardown SaaS Pricing Page (x402 Paid / Inline)",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        url: { type: "string", format: "uri", description: "Public SaaS pricing page URL (requires x402 $0.01 Base USDC)" },
        html: { type: "string", description: "Optional inline HTML snippet for free offline teardown" },
      },
    },
  },
];

function jsonRpcResult(id, result) {
  return { jsonrpc: "2.0", id: id ?? null, result };
}

function jsonRpcError(id, code, message, data = undefined) {
  const error = { code, message };
  if (data !== undefined) error.data = data;
  return { jsonrpc: "2.0", id: id ?? null, error };
}

export async function handleMcpRequest({ body, headers = {}, baseUrl }, deps = {}) {
  if (!body || typeof body !== "object") {
    return { status: 400, body: jsonRpcError(null, -32600, "Invalid JSON-RPC request") };
  }

  const { id, method, params = {} } = body;

  if (method === "notifications/initialized" || method === "notifications/cancelled") {
    return { status: 204, body: null };
  }

  if (method === "initialize") {
    return {
      status: 200,
      body: jsonRpcResult(id, {
        protocolVersion: "2024-11-05",
        capabilities: { tools: {} },
        serverInfo: { name: SERVICE_NAME, version: SERVICE_VERSION },
      }),
    };
  }

  if (method === "ping") {
    return { status: 200, body: jsonRpcResult(id, {}) };
  }

  if (method === "tools/list") {
    return { status: 200, body: jsonRpcResult(id, { tools: TOOL_LIST }) };
  }

  if (method !== "tools/call") {
    return { status: 404, body: jsonRpcError(id, -32601, `Unknown MCP method: ${method}`) };
  }

  const toolName = params?.name;
  const args = params?.arguments || {};

  try {
    if (toolName === "architect_saas_tiers") {
      const result = architectPricing(args);
      return {
        status: 200,
        body: jsonRpcResult(id, { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] }),
      };
    }

    if (toolName === "calculate_ppp_matrix") {
      const baseUsd = Math.max(1, Number(args.baseUsd || 29));
      const countries = PPP_COUNTRIES.map((c) => ({
        ...c,
        localizedUsd: Math.max(5, Math.round(baseUsd * c.multiplier)),
        discountPct: Math.round((1 - c.multiplier) * 100),
      }));
      return {
        status: 200,
        body: jsonRpcResult(id, { content: [{ type: "text", text: JSON.stringify({ baseUsd, countries }, null, 2) }] }),
      };
    }

    if (toolName === "inspect_monetization_kit") {
      return {
        status: 200,
        body: jsonRpcResult(id, { content: [{ type: "text", text: JSON.stringify(getKitManifest(), null, 2) }] }),
      };
    }

    if (toolName === "teardown_pricing_page") {
      if (args.html && !args.url) {
        const result = auditPricingHtml({ html: args.html, url: "inline://pricing-html" });
        return {
          status: 200,
          body: jsonRpcResult(id, { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] }),
        };
      }
      if (!args.url) {
        return { status: 400, body: jsonRpcError(id, -32602, "Provide either url (paid x402) or html (free inline).") };
      }

      const resourceUrl = `${baseUrl}/api/pricing-teardown`;
      const description = "SSRF-safe 12-point SaaS pricing page conversion teardown ($0.01 Base USDC)";
      const hasSig = Boolean(extractPaymentHeader(headers));
      if (!hasSig) {
        const payBody = buildPaymentRequiredBody({
          amountAtomic: PRICING.teardownAtomic,
          resourceUrl,
          description,
        });
        return {
          status: 402,
          headers: { "PAYMENT-REQUIRED": encodeBase64Json(payBody) },
          body: jsonRpcError(id, 402, "x402 payment required ($0.01 Base USDC)", payBody),
        };
      }

      const settled = await verifyAndSettleX402({
        headers,
        amountAtomic: PRICING.teardownAtomic,
        resourceUrl,
        description,
        preVerifyFn: () => assertSafePublicUrl(args.url, deps.lookupFn),
        fetchFn: deps.fetchFn,
      });

      if (!settled.ok) {
        const payBody = buildPaymentRequiredBody({
          amountAtomic: PRICING.teardownAtomic,
          resourceUrl,
          description,
        });
        return {
          status: 402,
          headers: { "PAYMENT-REQUIRED": encodeBase64Json(payBody) },
          body: jsonRpcError(id, 402, settled.reason, payBody),
        };
      }

      const report = await scanPricingUrl(args.url, deps);
      const settleB64 = encodeBase64Json(settled.settlement);
      return {
        status: 200,
        headers: { "PAYMENT-RESPONSE": settleB64, "X-PAYMENT-RESPONSE": settleB64 },
        body: jsonRpcResult(id, {
          content: [{ type: "text", text: JSON.stringify({ service: SERVICE_ID, settlement: settled.settlement, ...report }, null, 2) }],
        }),
      };
    }

    return { status: 404, body: jsonRpcError(id, -32601, `Unknown tool: ${toolName}`) };
  } catch (err) {
    return { status: 400, body: jsonRpcError(id, -32602, err.message) };
  }
}
