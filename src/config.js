export const SERVICE_ID = "pricecraft-x402";
export const SERVICE_NAME = "PriceCraft x402";
export const SERVICE_VERSION = "1.0.0";
export const CANONICAL_URL = "https://pricecraft.psyverse.fun";
export const REPO_URL = "https://github.com/gewenbo01-debug/pricecraft-x402";
export const HUB_URL = "https://sovereign-ai.psyverse.fun";
export const PAYMENT_PORTAL = "https://psyverse.fun/payment";
export const PAYPAL_URL = "https://paypal.me/gewenbo888/19";

export const PAY_TO_ADDRESS = "0x240C74A953Fc04Fe8cD713c68b53e94d9b449F8C";
export const BASE_USDC_ADDRESS = "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913";
export const FACILITATOR_URL = "https://facilitator.payai.network";

export const LICENSE_SIGNING_SECRET =
  process.env.PRICECRAFT_LICENSE_SECRET || "pricecraft-x402-monetization-kit-v1-secret";

export const PRICING = {
  teardownUsd: 0.01,
  teardownAtomic: "10000",
  kitUsd: 19,
};

export const EVM_PAYMENT_CHAINS = {
  base: {
    id: "base",
    name: "Base",
    chainId: 8453,
    rpc: "https://base-rpc.publicnode.com",
    explorer: "https://basescan.org/tx/",
    decimals: 6,
    tokens: {
      USDC: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
    },
  },
  arbitrum: {
    id: "arbitrum",
    name: "Arbitrum One",
    chainId: 42161,
    rpc: "https://arb1.arbitrum.io/rpc",
    explorer: "https://arbiscan.io/tx/",
    decimals: 6,
    tokens: {
      USDC: "0xaf88d065e77c8cC2239327C5EDb3A432268e5831",
      USDT: "0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9",
    },
  },
  polygon: {
    id: "polygon",
    name: "Polygon PoS",
    chainId: 137,
    rpc: "https://polygon-bor-rpc.publicnode.com",
    explorer: "https://polygonscan.com/tx/",
    decimals: 6,
    tokens: {
      USDC: "0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359",
      USDT: "0xc2132D05D31c914a87C6611C10748AEb04B58e8F",
    },
  },
  ethereum: {
    id: "ethereum",
    name: "Ethereum Mainnet",
    chainId: 1,
    rpc: "https://ethereum-rpc.publicnode.com",
    explorer: "https://etherscan.io/tx/",
    decimals: 6,
    tokens: {
      USDC: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
      USDT: "0xdAC17F958D2ee523a2206206994597C13D831ec7",
    },
  },
  optimism: {
    id: "optimism",
    name: "Optimism",
    chainId: 10,
    rpc: "https://mainnet.optimism.io",
    explorer: "https://optimism.etherscan.io/tx/",
    decimals: 6,
    tokens: {
      USDC: "0x0b2C639c533813f4Aa9D7837CAf62653d097Ff85",
      USDT: "0x94b008aA00579c1307B0EF2c499aD98a8ce58e58",
    },
  },
};

export const GUIDE_SLUGS = [
  {
    slug: "saas-pricing-tier-psychology",
    title: "3-Tier SaaS Pricing & Decoy Anchor Math: How a 2.5x–3x Spread Lifts ARPU 28% (2026)",
    description:
      "Why underpriced single-tier SaaS loses high-WTP buyers, and how Starter / Pro (Recommended) / Scale anchor ratios raise average revenue per user.",
    targetKeyword: "saas pricing page tier psychology",
  },
  {
    slug: "usage-based-vs-seat-pricing-ai",
    title: "Usage-Based vs Seat Pricing for AI Apps: Protecting 75%+ Gross Margin Against Token Spikes",
    description:
      "Exact unit-economics math for hybrid base + metered credits pricing so heavy Claude/GPT power users never turn your $19 plan unprofitable.",
    targetKeyword: "ai saas usage based pricing margin",
  },
  {
    slug: "purchasing-power-parity-saas",
    title: "Purchasing Power Parity (PPP) for Indie SaaS: 25-Country Tiered Pricing Without Revenue Leakage",
    description:
      "How localized pricing across India, Brazil, Poland, Japan, and LATAM unlocks 18–35% net-new conversions without eroding US/EU ARPU.",
    targetKeyword: "purchasing power parity saas pricing",
  },
  {
    slug: "annual-plan-discount-math",
    title: "Annual SaaS Discount Math: 17% ('2 Months Free') vs 20% Off & Cash-Flow Payback",
    description:
      "Why framing annual upgrades as '2 months free' (16.7%) outperforms generic 10% toggles and slashes involuntary churn.",
    targetKeyword: "saas annual billing discount math",
  },
  {
    slug: "freemium-conversion-guardrails",
    title: "Freemium Abuse Guardrails: Setting Free Quotas Without Burning LLM & API Margin",
    description:
      "Deterministic caps, rate limits, and upgrade triggers that keep freemium acquisition cost under 10% of LTV.",
    targetKeyword: "saas freemium conversion guardrails",
  },
];
