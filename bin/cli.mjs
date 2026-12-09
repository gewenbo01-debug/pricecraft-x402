#!/usr/bin/env node
/**
 * PriceCraft x402 CLI & local stdio MCP server.
 */

import readline from "node:readline";
import { CANONICAL_URL } from "../src/config.js";
import { handleMcpRequest } from "../src/mcp.js";
import { architectPricing, scanPricingUrl } from "../src/pricingEngine.js";

const argv = process.argv.slice(2);

if (argv.includes("--stdio")) {
  const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
  rl.on("line", async (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    try {
      const msg = JSON.parse(trimmed);
      const out = await handleMcpRequest({ body: msg, baseUrl: CANONICAL_URL });
      if (out.status !== 204 && out.body) {
        process.stdout.write(JSON.stringify(out.body) + "\n");
      }
    } catch (err) {
      process.stdout.write(JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32700, message: err.message } }) + "\n");
    }
  });
} else if (argv.includes("--scan")) {
  const idx = argv.indexOf("--scan");
  const url = argv[idx + 1] || "https://sovereign-ai.psyverse.fun";
  scanPricingUrl(url)
    .then((rep) => console.log(JSON.stringify(rep, null, 2)))
    .catch((err) => {
      console.error(JSON.stringify({ error: err.message }));
      process.exit(1);
    });
} else if (argv.includes("--architect")) {
  const idx = argv.indexOf("--architect");
  const cogsUsd = Number(argv[idx + 1] || 4);
  const targetMarginPct = Number(argv[idx + 2] || 80);
  const anchorArpaUsd = Number(argv[idx + 3] || 29);
  console.log(JSON.stringify(architectPricing({ cogsUsd, targetMarginPct, anchorArpaUsd }), null, 2));
} else {
  const sample = architectPricing({ cogsUsd: 4, targetMarginPct: 80, anchorArpaUsd: 29 });
  console.log(JSON.stringify({
    service: "pricecraft-x402",
    url: CANONICAL_URL,
    decoySpread: sample.decoySpread,
    tiers: sample.tiers.map((t) => ({ tier: t.tier, monthlyUsd: t.monthlyUsd, annualTotalUsd: t.annualTotalUsd, netMarginPct: t.economics.netMarginPct })),
  }, null, 2));
}
