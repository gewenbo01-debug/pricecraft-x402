# PriceCraft x402
[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-gewenbo01-debug-pricecraft-x402-d0f7df1f/badge.svg)](https://www.tensorblock.co/mcp/servers/github-gewenbo01-debug-pricecraft-x402-d0f7df1f)


Zero-dependency SSRF-safe **SaaS Pricing Page Teardown** (12 conversion & decoy checks), **3-Tier & 25-Country PPP Pricing Architect**, **Stripe/Paddle/Gumroad/Base-USDC Margin Simulator**, **$19 Monetization Kit ZIP**, **local stdio / Streamable HTTP MCP**, and **$0.01 Base USDC x402 API**.

- **Live Site:** https://pricecraft.psyverse.fun
- **Remote MCP:** `https://pricecraft.psyverse.fun/mcp`
- **Glama Connector:** https://glama.ai/mcp/connectors/io.github.gewenbo01-debug/pricecraft-x402
- **x402 Paid Endpoint:** `GET https://pricecraft.psyverse.fun/api/pricing-teardown?url=https://sovereign-ai.psyverse.fun` (`$0.01` Base USDC)
- **All-17-Kit Bundle:** https://sovereign-ai.psyverse.fun

## Quick CLI / MCP Usage

```bash
# Run as local stdio MCP server (Claude Desktop / Cursor / Codex)
npx -y github:gewenbo01-debug/pricecraft-x402 --stdio

# Architect 3 pricing tiers + 25-country PPP matrix from COGS & target margin
npx -y github:gewenbo01-debug/pricecraft-x402 --architect 4 80 29

# Audit any live public pricing page
npx -y github:gewenbo01-debug/pricecraft-x402 --scan https://sovereign-ai.psyverse.fun
```
