/**
 * HTTP Router for PriceCraft x402 (Vercel Serverless + Node HTTP).
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { CANONICAL_URL, GUIDE_SLUGS, PRICING, SERVICE_ID, SERVICE_VERSION } from "./config.js";
import {
  buildLlmsTxt,
  buildMcpDiscovery,
  buildOpenApiSpec,
  buildRobotsTxt,
  buildSitemapXml,
  buildX402Discovery,
} from "./discovery.js";
import { handleMcpRequest } from "./mcp.js";
import { renderBadgeSvg, renderGuidePage, renderHomePage, renderReportPage } from "./pages.js";
import { PPP_COUNTRIES, architectPricing, auditPricingHtml, scanPricingUrl } from "./pricingEngine.js";
import { assertSafePublicUrl } from "./ssrf.js";
import {
  buildZipBuffer,
  getKitManifest,
  verifyOnChainStablecoinOrder,
  verifyOrderToken,
} from "./txVerifier.js";
import {
  buildPaymentRequiredBody,
  encodeBase64Json,
  extractPaymentHeader,
  verifyAndSettleX402,
} from "./x402.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ICON_PATH = path.resolve(__dirname, "../public/icon.svg");
const OG_IMAGE_PATH = path.resolve(__dirname, "../public/og.png");

function getBaseUrl(req) {
  const host = req.headers["x-forwarded-host"] || req.headers.host;
  if (!host) return CANONICAL_URL;
  const proto =
    req.headers["x-forwarded-proto"] ||
    (String(host).startsWith("127.0.0.1") || String(host).startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

function corsHeaders(extra = {}) {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS, HEAD",
    "Access-Control-Allow-Headers": "Content-Type, PAYMENT-SIGNATURE, X-PAYMENT, Mcp-Session-Id",
    "Access-Control-Expose-Headers": "PAYMENT-REQUIRED, PAYMENT-RESPONSE, X-PAYMENT-RESPONSE",
    ...extra,
  };
}

function send(res, status, contentType, body, extraHeaders = {}, isHead = false) {
  res.writeHead(status, corsHeaders({ "Content-Type": contentType, ...extraHeaders }));
  res.end(isHead ? undefined : body);
}

function sendJson(res, status, data, extraHeaders = {}, isHead = false) {
  send(res, status, "application/json; charset=utf-8", JSON.stringify(data, null, 2), extraHeaders, isHead);
}

function sendHtml(res, status, html, isHead = false) {
  send(res, status, "text/html; charset=utf-8", html, {}, isHead);
}

function sendText(res, status, text, contentType = "text/plain; charset=utf-8", isHead = false) {
  send(res, status, contentType, text, {}, isHead);
}

async function readJsonBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  const chunks = [];
  for await (const c of req) chunks.push(c);
  const raw = Buffer.concat(chunks).toString("utf8").trim();
  if (!raw) return {};
  return JSON.parse(raw);
}

export async function routeRequest(req, res, deps = {}) {
  const rawMethod = (req.method || "GET").toUpperCase();
  const isHead = rawMethod === "HEAD";
  const method = isHead ? "GET" : rawMethod;

  if (rawMethod === "OPTIONS") {
    return send(res, 204, "text/plain; charset=utf-8", "");
  }

  const baseUrl = getBaseUrl(req);
  const urlObj = new URL(req.url || "/", baseUrl);
  const pathname = urlObj.pathname;
  const query = Object.fromEntries(urlObj.searchParams.entries());

  if (pathname === "/icon.svg" && method === "GET") {
    return sendText(res, 200, fs.readFileSync(ICON_PATH, "utf8"), "image/svg+xml; charset=utf-8", isHead);
  }

  if (pathname === "/og.png" && method === "GET" && fs.existsSync(OG_IMAGE_PATH)) {
    return send(res, 200, "image/png", fs.readFileSync(OG_IMAGE_PATH), {}, isHead);
  }

  if (pathname === "/api/health" && method === "GET") {
    return sendJson(res, 200, { ok: true, service: SERVICE_ID, version: SERVICE_VERSION, canonicalUrl: CANONICAL_URL }, {}, isHead);
  }

  if (pathname === "/api/architect" && (method === "GET" || method === "POST")) {
    const body = method === "POST" ? await readJsonBody(req).catch(() => ({})) : {};
    const params = { ...query, ...body };
    const result = architectPricing(params);
    return sendJson(res, 200, result, {}, isHead);
  }

  if (pathname === "/api/ppp" && method === "GET") {
    const baseUsd = Math.max(1, Number(query.baseUsd || 29));
    return sendJson(
      res,
      200,
      {
        baseUsd,
        countries: PPP_COUNTRIES.map((c) => ({
          ...c,
          localizedUsd: Math.max(5, Math.round(baseUsd * c.multiplier)),
          discountPct: Math.round((1 - c.multiplier) * 100),
        })),
      },
      {},
      isHead
    );
  }

  if (pathname === "/api/kit-manifest" && method === "GET") {
    return sendJson(res, 200, getKitManifest(), {}, isHead);
  }

  if (pathname === "/api/scan" && (method === "GET" || method === "POST")) {
    const body = method === "POST" ? await readJsonBody(req).catch(() => ({})) : {};
    const targetUrl = body.url || query.url;
    const inlineHtml = body.html;

    if (inlineHtml && !targetUrl) {
      return sendJson(res, 200, auditPricingHtml({ html: inlineHtml, url: "inline://pricing-html" }), {}, isHead);
    }
    if (!targetUrl) {
      return sendJson(res, 400, { error: "Missing required ?url= parameter (or POST body { url } / { html })." }, {}, isHead);
    }
    try {
      const report = await scanPricingUrl(targetUrl, deps);
      return sendJson(res, 200, report, {}, isHead);
    } catch (err) {
      return sendJson(res, 400, { error: err.message }, {}, isHead);
    }
  }

  if (pathname === "/api/pricing-teardown" && (method === "GET" || method === "POST")) {
    const body = method === "POST" ? await readJsonBody(req).catch(() => ({})) : {};
    const targetUrl = body.url || query.url || "https://sovereign-ai.psyverse.fun";
    const resourceUrl = `${baseUrl}/api/pricing-teardown`;
    const description = "SSRF-safe 12-point SaaS pricing page conversion teardown + 3-tier & 25-country PPP architect ($0.01 Base USDC)";
    const hasSig = Boolean(extractPaymentHeader(req.headers));

    if (!hasSig) {
      const payBody = buildPaymentRequiredBody({
        amountAtomic: PRICING.teardownAtomic,
        resourceUrl,
        description,
      });
      return sendJson(res, 402, payBody, { "PAYMENT-REQUIRED": encodeBase64Json(payBody) }, isHead);
    }

    try {
      const settled = await verifyAndSettleX402({
        headers: req.headers,
        amountAtomic: PRICING.teardownAtomic,
        resourceUrl,
        description,
        preVerifyFn: () => assertSafePublicUrl(targetUrl, deps.lookupFn),
        fetchFn: deps.fetchFn,
      });

      if (!settled.ok) {
        const payBody = buildPaymentRequiredBody({
          amountAtomic: PRICING.teardownAtomic,
          resourceUrl,
          description,
        });
        return sendJson(res, 402, { ...payBody, reason: settled.reason }, { "PAYMENT-REQUIRED": encodeBase64Json(payBody) }, isHead);
      }

      const report = await scanPricingUrl(targetUrl, deps);
      const settleB64 = encodeBase64Json(settled.settlement);
      return sendJson(
        res,
        200,
        { service: SERVICE_ID, settlement: settled.settlement, ...report },
        { "PAYMENT-RESPONSE": settleB64, "X-PAYMENT-RESPONSE": settleB64 },
        isHead
      );
    } catch (err) {
      return sendJson(res, 400, { error: err.message }, {}, isHead);
    }
  }

  if (pathname === "/api/verify-tx" && method === "POST") {
    const body = await readJsonBody(req).catch(() => ({}));
    const result = await verifyOnChainStablecoinOrder({
      txHash: body.txHash,
      chain: body.chain || "base",
      fetchFn: deps.fetchFn,
    });
    return sendJson(res, result.verified ? 200 : 400, result, {}, isHead);
  }

  if (pathname === "/api/download-kit" && method === "GET") {
    const check = verifyOrderToken(query.token);
    if (!check.valid) {
      return sendJson(res, 403, { error: `Invalid or missing order token (${check.reason}).` }, {}, isHead);
    }
    const zip = buildZipBuffer();
    return send(
      res,
      200,
      "application/zip",
      zip,
      {
        "Content-Disposition": 'attachment; filename="pricecraft-monetization-kit-v1.0.zip"',
        "Content-Length": String(zip.length),
      },
      isHead
    );
  }

  if (pathname === "/mcp" && (method === "POST" || method === "GET")) {
    if (method === "GET") {
      return sendJson(res, 200, buildMcpDiscovery(baseUrl), {}, isHead);
    }
    const body = await readJsonBody(req).catch(() => null);
    const out = await handleMcpRequest({ body, headers: req.headers, baseUrl }, deps);
    if (out.status === 204) {
      return send(res, 204, "text/plain; charset=utf-8", "", out.headers || {}, isHead);
    }
    return sendJson(res, out.status, out.body, out.headers || {}, isHead);
  }

  if (pathname === "/.well-known/x402.json" || pathname === "/.well-known/x402") {
    return sendJson(res, 200, buildX402Discovery(baseUrl), {}, isHead);
  }
  if (pathname === "/.well-known/mcp.json") {
    return sendJson(res, 200, buildMcpDiscovery(baseUrl), {}, isHead);
  }
  if (pathname === "/openapi.json") {
    return sendJson(res, 200, buildOpenApiSpec(baseUrl), {}, isHead);
  }
  if (pathname === "/llms.txt") {
    return sendText(res, 200, buildLlmsTxt(baseUrl), "text/plain; charset=utf-8", isHead);
  }
  if (pathname === "/robots.txt") {
    return sendText(res, 200, buildRobotsTxt(baseUrl), "text/plain; charset=utf-8", isHead);
  }
  if (pathname === "/sitemap.xml") {
    return sendText(res, 200, buildSitemapXml(baseUrl), "application/xml; charset=utf-8", isHead);
  }

  if (pathname === "/badge.svg" && method === "GET") {
    const scoreParam = Number(query.score);
    let score = Number.isFinite(scoreParam) ? scoreParam : 92;
    let grade = score >= 90 ? "A" : score >= 75 ? "B" : score >= 60 ? "C" : "D";
    if (query.url) {
      try {
        const rep = await scanPricingUrl(query.url, deps);
        score = rep.score;
        grade = rep.grade;
      } catch {
        score = 0;
        grade = "ERR";
      }
    }
    return sendText(res, 200, renderBadgeSvg({ score, grade }), "image/svg+xml; charset=utf-8", isHead);
  }

  if (pathname === "/report" && method === "GET") {
    const targetUrl = query.url || "https://sovereign-ai.psyverse.fun";
    let report = null;
    let error = null;
    try {
      report = await scanPricingUrl(targetUrl, deps);
    } catch (err) {
      error = err.message;
    }
    return sendHtml(res, 200, renderReportPage({ targetUrl, report, error }), isHead);
  }

  if (pathname.startsWith("/guides/") && method === "GET") {
    const slug = pathname.slice("/guides/".length).replace(/\/+$/, "");
    const guide = GUIDE_SLUGS.find((g) => g.slug === slug);
    if (!guide) {
      return sendJson(res, 404, { error: "Guide not found" }, {}, isHead);
    }
    return sendHtml(res, 200, renderGuidePage(guide), isHead);
  }

  if (pathname === "/" && method === "GET") {
    return sendHtml(res, 200, renderHomePage(), isHead);
  }

  return sendJson(res, 404, { error: "Not found", path: pathname }, {}, isHead);
}
