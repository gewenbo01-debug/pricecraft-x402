/**
 * Strict SSRF guard for public pricing page fetches.
 */

import dns from "node:dns/promises";
import net from "node:net";

const BLOCKED_HOSTS = new Set(["localhost", "localhost.localdomain", "metadata.google.internal", "metadata"]);

function isPrivateIpv4(ip) {
  const parts = ip.split(".").map(Number);
  if (parts.length !== 4 || parts.some((n) => Number.isNaN(n) || n < 0 || n > 255)) return true;
  const [a, b] = parts;
  if (a === 0 || a === 10 || a === 127) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 100 && b >= 64 && b <= 127) return true;
  if (a >= 224) return true;
  return false;
}

function isPrivateIp(ip) {
  const clean = String(ip || "").toLowerCase().replace(/^\[|\]$/g, "");
  const kind = net.isIP(clean);
  if (kind === 4) return isPrivateIpv4(clean);
  if (kind === 6) {
    if (clean === "::1" || clean === "::") return true;
    if (clean.startsWith("fe80:") || clean.startsWith("fc") || clean.startsWith("fd")) return true;
    if (clean.startsWith("::ffff:")) return isPrivateIpv4(clean.slice(7));
    return false;
  }
  return true;
}

export async function assertSafePublicUrl(rawUrl, lookupFn = dns.lookup) {
  let parsed;
  try {
    parsed = new URL(String(rawUrl || "").trim());
  } catch {
    throw new Error("Invalid URL format. Include https:// (e.g. https://stripe.com/pricing).");
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new Error("Only http:// and https:// URLs are allowed.");
  }
  if (parsed.username || parsed.password) {
    throw new Error("URLs with embedded credentials are blocked.");
  }

  const host = parsed.hostname.toLowerCase();
  if (!host || BLOCKED_HOSTS.has(host) || host.endsWith(".local") || host.endsWith(".internal")) {
    throw new Error(`Blocked internal or reserved hostname: ${host}`);
  }

  if (net.isIP(host)) {
    if (isPrivateIp(host)) throw new Error(`Blocked private or loopback IP: ${host}`);
    return parsed;
  }

  const records = await lookupFn(host, { all: true }).catch(() => []);
  if (!records || records.length === 0) {
    throw new Error(`DNS lookup failed for ${host}`);
  }
  for (const rec of records) {
    if (isPrivateIp(rec.address)) {
      throw new Error(`Hostname ${host} resolved to private/reserved IP ${rec.address}`);
    }
  }
  return parsed;
}

export async function safeFetchHtml(rawUrl, { fetchFn = fetch, lookupFn = dns.lookup, maxRedirects = 3, maxBytes = 524288 } = {}) {
  let currentUrl = (await assertSafePublicUrl(rawUrl, lookupFn)).toString();
  const startedAt = Date.now();

  for (let hop = 0; hop <= maxRedirects; hop++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);
    let res;
    try {
      res = await fetchFn(currentUrl, {
        method: "GET",
        redirect: "manual",
        signal: controller.signal,
        headers: {
          "User-Agent": "PriceCraft-x402/1.0 (+https://pricecraft.psyverse.fun)",
          Accept: "text/html,application/xhtml+xml",
        },
      });
    } finally {
      clearTimeout(timer);
    }

    if (res.status >= 300 && res.status < 400) {
      const loc = res.headers.get("location");
      if (!loc) throw new Error(`Redirect (${res.status}) missing Location header.`);
      const next = new URL(loc, currentUrl).toString();
      currentUrl = (await assertSafePublicUrl(next, lookupFn)).toString();
      continue;
    }

    if (!res.ok) {
      throw new Error(`Target returned HTTP ${res.status} for ${currentUrl}`);
    }

    const buf = Buffer.from(await res.arrayBuffer());
    const html = buf.slice(0, maxBytes).toString("utf8");
    return {
      finalUrl: currentUrl,
      status: res.status,
      elapsedMs: Date.now() - startedAt,
      html,
      bytesRead: Math.min(buf.length, maxBytes),
    };
  }

  throw new Error("Exceeded maximum safe redirect limit.");
}
