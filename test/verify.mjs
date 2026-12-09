import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { architectPricing, auditPricingHtml } from "../src/pricingEngine.js";
import { routeRequest } from "../src/router.js";
import { assertSafePublicUrl } from "../src/ssrf.js";
import { buildZipBuffer, getKitManifest, issueOrderToken, verifyOnChainStablecoinOrder, verifyOrderToken } from "../src/txVerifier.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, "..");

async function runTests() {
  // 1. Pricing architect & 25-country PPP
  const arch = architectPricing({ cogsUsd: 5, targetMarginPct: 80, anchorArpaUsd: 29, rail: "stripe" });
  assert.equal(arch.tiers.length, 3);
  assert.ok(arch.tiers[1].monthlyUsd >= 29);
  assert.ok(arch.decoySpread.proOverStarter >= 1.8);
  assert.equal(arch.pppSample.length, 25);

  // 2. Pricing HTML teardown (12 checks)
  const strongHtml = `
    <html><head><script type="application/ld+json">{"@type":"SoftwareApplication","offers":{"@type":"AggregateOffer"}}</script></head>
    <body>
      <h1>Pricing</h1>
      <button>Annual billing — Save 20% (2 months free)</button>
      <div>Starter $12/mo — up to 100 API calls — Start Free</div>
      <div>Most Popular Pro $29/mo — 5,000 credits — Get Started</div>
      <div>Enterprise Custom Pricing — Contact Sales — SSO & SLA</div>
      <p>14-day money-back guarantee · Cancel anytime · PPP & USDC supported · Pricing FAQ</p>
    </body></html>`;
  const rep = auditPricingHtml({ html: strongHtml, url: "https://example.com/pricing" });
  assert.equal(rep.score, 100);
  assert.equal(rep.grade, "A");

  // 3. SSRF guard blocks private/loopback IPs
  await assert.rejects(() => assertSafePublicUrl("http://127.0.0.1/pricing"), /Blocked/);
  await assert.rejects(() => assertSafePublicUrl("http://169.254.169.254/latest/meta-data/"), /Blocked/);
  await assert.rejects(() => assertSafePublicUrl("http://localhost:3000/"), /Blocked/);

  // 4. ZIP builder & HMAC token + 5-chain tx verifier
  const manifest = getKitManifest();
  assert.equal(manifest.totalFiles, 8);
  const zip = buildZipBuffer();
  assert.equal(zip.slice(0, 2).toString("utf8"), "PK");

  const tok = issueOrderToken({ payer: "0xabc", chain: "arbitrum", txHash: "0x" + "1".repeat(64), amountUsd: 19 });
  assert.equal(verifyOrderToken(tok).valid, true);
  assert.equal(verifyOrderToken(tok + "tamper").valid, false);

  const mockFetch = async () => ({
    ok: true,
    json: async () => ({
      result: {
        status: "0x1",
        from: "0x1111111111111111111111111111111111111111",
        logs: [
          {
            address: "0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9",
            topics: [
              "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef",
              "0x0000000000000000000000001111111111111111111111111111111111111111",
              "0x000000000000000000000000240c74a953fc04fe8cd713c68b53e94d9b449f8c",
            ],
            data: "0x" + (19_000_000n).toString(16),
          },
        ],
      },
    }),
  });
  const verified = await verifyOnChainStablecoinOrder({
    txHash: "0x" + "a".repeat(64),
    chain: "arbitrum",
    fetchFn: mockFetch,
  });
  assert.equal(verified.verified, true);
  assert.equal(verified.token, "USDT");
  assert.equal(verified.amountUsd, 19);

  // 5. HTTP router & x402 402-first + MCP
  const server = http.createServer((req, res) => routeRequest(req, res));
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();
  const base = `http://127.0.0.1:${port}`;
  try {
    const rHome = await fetch(`${base}/`);
    assert.equal(rHome.status, 200);
    const homeHtml = await rHome.text();
    assert.ok(homeHtml.includes("tracker.js"));

    const rHead = await fetch(`${base}/`, { method: "HEAD" });
    assert.equal(rHead.status, 200);

    const r402 = await fetch(`${base}/api/pricing-teardown`);
    assert.equal(r402.status, 402);
    assert.ok(r402.headers.get("payment-required"));
    assert.ok(r402.headers.get("access-control-expose-headers")?.includes("PAYMENT-REQUIRED"));

    const rSpec = await fetch(`${base}/openapi.json`).then((r) => r.json());
    assert.equal(rSpec.info.contact.email, "gewenbo888@gmail.com");
    assert.equal(typeof rSpec.paths["/api/pricing-teardown"].get["x-payment-info"].price.amount, "string");

    const rMcp = await fetch(`${base}/mcp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list" }),
    }).then((r) => r.json());
    assert.equal(rMcp.result.tools.length, 4);
    assert.ok(rMcp.result.tools.every((t) => t.annotations?.readOnlyHint === true));
  } finally {
    server.close();
  }

  // 6. stdio MCP round-trip
  const cliPath = path.join(PROJECT_ROOT, "bin/cli.mjs");
  const stdioRes = spawnSync("node", [cliPath, "--stdio"], {
    input: JSON.stringify({ jsonrpc: "2.0", id: 9, method: "tools/call", params: { name: "calculate_ppp_matrix", arguments: { baseUsd: 29 } } }) + "\n",
    encoding: "utf8",
  });
  assert.equal(stdioRes.status, 0);
  const parsedStdio = JSON.parse(stdioRes.stdout.trim());
  assert.equal(parsedStdio.id, 9);
  assert.ok(parsedStdio.result.content[0].text.includes("Brazil"));

  console.log("ALL PRICECRAFT TESTS PASSED (6/6)");
}

runTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
