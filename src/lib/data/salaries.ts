/**
 * 220+ generated salary entries across 13 companies, 8 locations.
 *
 * INR amounts are in full rupees. 1 LPA = 100,000 INR.
 * USD amounts are in dollars.
 *
 * Ranges are calibrated to Indian tech market (2023–2025):
 *   SDE-1: 25–45 LPA, SDE-2: 45–85 LPA, SDE-3: 85–150 LPA, Senior+: 140–300 LPA
 * Premium companies (CRED, Zepto, Razorpay) pay ~20–30% above market.
 * US FAANG entries reflect TC in USD (levels.fyi medians ±15%).
 */
import { generateEntries } from './factory';
import type { SalaryEntry } from './schemas';

// Shorthand: L = lakh (100,000 INR)
const L = 100_000;

const ALL_INDIA_LOCS  = ['blr', 'mum', 'hyd', 'del', 'remote_in'];
const SOUTH_INDIA     = ['blr', 'hyd'];
const BLR_ONLY        = ['blr'];
const US_LOCS         = ['sfo', 'sea', 'nyc'];
const BLR_AND_HYD     = ['blr', 'hyd'];

/* ─────────────────────────────────────────────────────────────────────
   INDIAN COMPANIES
   ───────────────────────────────────────────────────────────────────── */

/* Flipkart ─────────────────────────────────────────────────────────── */
const flipkartEntries: SalaryEntry[] = [
  ...generateEntries({ companyId: 'flipkart', levelId: 'flipkart_sde1', locationIds: ALL_INDIA_LOCS,
    baseRange: [25*L, 40*L], bonusFrac: [0.10, 0.18], stockRange: [3*L, 8*L],
    currency: 'INR', yoeRange: [0, 3], count: 5 }, 1001),

  ...generateEntries({ companyId: 'flipkart', levelId: 'flipkart_sde2', locationIds: ALL_INDIA_LOCS,
    baseRange: [42*L, 72*L], bonusFrac: [0.12, 0.22], stockRange: [10*L, 22*L],
    currency: 'INR', yoeRange: [2, 6], count: 6 }, 1002),

  ...generateEntries({ companyId: 'flipkart', levelId: 'flipkart_sde3', locationIds: SOUTH_INDIA,
    baseRange: [75*L, 130*L], bonusFrac: [0.15, 0.28], stockRange: [25*L, 60*L],
    currency: 'INR', yoeRange: [5, 9], count: 5 }, 1003),

  ...generateEntries({ companyId: 'flipkart', levelId: 'flipkart_ssde', locationIds: BLR_ONLY,
    baseRange: [130*L, 210*L], bonusFrac: [0.20, 0.35], stockRange: [60*L, 130*L],
    currency: 'INR', yoeRange: [8, 14], count: 4 }, 1004),

  ...generateEntries({ companyId: 'flipkart', levelId: 'flipkart_staff', locationIds: BLR_ONLY,
    baseRange: [200*L, 320*L], bonusFrac: [0.25, 0.40], stockRange: [120*L, 280*L],
    currency: 'INR', yoeRange: [12, 20], count: 3 }, 1005),
];

/* Swiggy ────────────────────────────────────────────────────────────── */
const swiggyEntries: SalaryEntry[] = [
  ...generateEntries({ companyId: 'swiggy', levelId: 'swiggy_sde1', locationIds: ALL_INDIA_LOCS,
    baseRange: [22*L, 38*L], bonusFrac: [0.10, 0.18], stockRange: [2*L, 7*L],
    currency: 'INR', yoeRange: [0, 3], count: 5 }, 2001),

  ...generateEntries({ companyId: 'swiggy', levelId: 'swiggy_sde2', locationIds: ALL_INDIA_LOCS,
    baseRange: [40*L, 68*L], bonusFrac: [0.12, 0.20], stockRange: [8*L, 20*L],
    currency: 'INR', yoeRange: [2, 6], count: 5 }, 2002),

  ...generateEntries({ companyId: 'swiggy', levelId: 'swiggy_sde3', locationIds: SOUTH_INDIA,
    baseRange: [68*L, 120*L], bonusFrac: [0.15, 0.25], stockRange: [20*L, 55*L],
    currency: 'INR', yoeRange: [5, 9], count: 5 }, 2003),

  ...generateEntries({ companyId: 'swiggy', levelId: 'swiggy_ssde', locationIds: BLR_ONLY,
    baseRange: [120*L, 190*L], bonusFrac: [0.20, 0.32], stockRange: [55*L, 120*L],
    currency: 'INR', yoeRange: [8, 14], count: 3 }, 2004),
];

/* CRED — premium payer, ~25% above market ─────────────────────────── */
const credEntries: SalaryEntry[] = [
  ...generateEntries({ companyId: 'cred', levelId: 'cred_sde1', locationIds: BLR_ONLY,
    baseRange: [32*L, 52*L], bonusFrac: [0.12, 0.22], stockRange: [5*L, 12*L],
    currency: 'INR', yoeRange: [0, 3], count: 5 }, 3001),

  ...generateEntries({ companyId: 'cred', levelId: 'cred_sde2', locationIds: BLR_ONLY,
    baseRange: [55*L, 90*L], bonusFrac: [0.15, 0.25], stockRange: [15*L, 35*L],
    currency: 'INR', yoeRange: [2, 6], count: 5 }, 3002),

  ...generateEntries({ companyId: 'cred', levelId: 'cred_sde3', locationIds: BLR_ONLY,
    baseRange: [90*L, 160*L], bonusFrac: [0.18, 0.30], stockRange: [35*L, 85*L],
    currency: 'INR', yoeRange: [5, 9], count: 5 }, 3003),

  ...generateEntries({ companyId: 'cred', levelId: 'cred_ssde', locationIds: BLR_ONLY,
    baseRange: [155*L, 260*L], bonusFrac: [0.22, 0.38], stockRange: [80*L, 180*L],
    currency: 'INR', yoeRange: [8, 14], count: 4 }, 3004),
];

/* Zepto — high-growth, competitive pay ─────────────────────────────── */
const zeptoEntries: SalaryEntry[] = [
  ...generateEntries({ companyId: 'zepto', levelId: 'zepto_sde1', locationIds: ['mum', 'blr'],
    baseRange: [30*L, 50*L], bonusFrac: [0.10, 0.20], stockRange: [4*L, 10*L],
    currency: 'INR', yoeRange: [0, 3], count: 5 }, 4001),

  ...generateEntries({ companyId: 'zepto', levelId: 'zepto_sde2', locationIds: ['mum', 'blr'],
    baseRange: [50*L, 85*L], bonusFrac: [0.12, 0.22], stockRange: [12*L, 28*L],
    currency: 'INR', yoeRange: [2, 6], count: 5 }, 4002),

  ...generateEntries({ companyId: 'zepto', levelId: 'zepto_sde3', locationIds: ['mum', 'blr'],
    baseRange: [85*L, 145*L], bonusFrac: [0.15, 0.28], stockRange: [30*L, 75*L],
    currency: 'INR', yoeRange: [5, 9], count: 5 }, 4003),

  ...generateEntries({ companyId: 'zepto', levelId: 'zepto_lead', locationIds: ['mum', 'blr'],
    baseRange: [140*L, 230*L], bonusFrac: [0.20, 0.35], stockRange: [70*L, 170*L],
    currency: 'INR', yoeRange: [7, 13], count: 4 }, 4004),
];

/* Razorpay ──────────────────────────────────────────────────────────── */
const razorpayEntries: SalaryEntry[] = [
  ...generateEntries({ companyId: 'razorpay', levelId: 'razorpay_sde1', locationIds: BLR_ONLY,
    baseRange: [24*L, 42*L], bonusFrac: [0.10, 0.18], stockRange: [3*L, 8*L],
    currency: 'INR', yoeRange: [0, 3], count: 4 }, 5001),

  ...generateEntries({ companyId: 'razorpay', levelId: 'razorpay_sde2', locationIds: BLR_ONLY,
    baseRange: [42*L, 75*L], bonusFrac: [0.12, 0.22], stockRange: [10*L, 25*L],
    currency: 'INR', yoeRange: [2, 6], count: 5 }, 5002),

  ...generateEntries({ companyId: 'razorpay', levelId: 'razorpay_ssde', locationIds: BLR_ONLY,
    baseRange: [75*L, 135*L], bonusFrac: [0.15, 0.28], stockRange: [25*L, 65*L],
    currency: 'INR', yoeRange: [5, 10], count: 5 }, 5003),

  ...generateEntries({ companyId: 'razorpay', levelId: 'razorpay_staff', locationIds: BLR_ONLY,
    baseRange: [130*L, 220*L], bonusFrac: [0.20, 0.35], stockRange: [65*L, 150*L],
    currency: 'INR', yoeRange: [8, 16], count: 3 }, 5004),
];

/* PhonePe ───────────────────────────────────────────────────────────── */
const phonepeEntries: SalaryEntry[] = [
  ...generateEntries({ companyId: 'phonepe', levelId: 'phonepe_sde1', locationIds: BLR_ONLY,
    baseRange: [22*L, 40*L], bonusFrac: [0.10, 0.18], stockRange: [2*L, 7*L],
    currency: 'INR', yoeRange: [0, 3], count: 4 }, 6001),

  ...generateEntries({ companyId: 'phonepe', levelId: 'phonepe_sde2', locationIds: BLR_ONLY,
    baseRange: [40*L, 70*L], bonusFrac: [0.12, 0.20], stockRange: [8*L, 20*L],
    currency: 'INR', yoeRange: [2, 6], count: 5 }, 6002),

  ...generateEntries({ companyId: 'phonepe', levelId: 'phonepe_sde3', locationIds: BLR_ONLY,
    baseRange: [70*L, 125*L], bonusFrac: [0.15, 0.26], stockRange: [20*L, 55*L],
    currency: 'INR', yoeRange: [5, 9], count: 4 }, 6003),

  ...generateEntries({ companyId: 'phonepe', levelId: 'phonepe_ssde', locationIds: BLR_ONLY,
    baseRange: [120*L, 200*L], bonusFrac: [0.20, 0.32], stockRange: [55*L, 120*L],
    currency: 'INR', yoeRange: [8, 14], count: 4 }, 6004),
];

/* Meesho ────────────────────────────────────────────────────────────── */
const meeshoEntries: SalaryEntry[] = [
  ...generateEntries({ companyId: 'meesho', levelId: 'meesho_sde1', locationIds: BLR_ONLY,
    baseRange: [18*L, 35*L], bonusFrac: [0.08, 0.15], stockRange: [2*L, 6*L],
    currency: 'INR', yoeRange: [0, 3], count: 4 }, 7001),

  ...generateEntries({ companyId: 'meesho', levelId: 'meesho_sde2', locationIds: BLR_ONLY,
    baseRange: [35*L, 62*L], bonusFrac: [0.10, 0.18], stockRange: [7*L, 18*L],
    currency: 'INR', yoeRange: [2, 6], count: 5 }, 7002),

  ...generateEntries({ companyId: 'meesho', levelId: 'meesho_sde3', locationIds: BLR_ONLY,
    baseRange: [62*L, 110*L], bonusFrac: [0.12, 0.22], stockRange: [18*L, 45*L],
    currency: 'INR', yoeRange: [5, 9], count: 4 }, 7003),

  ...generateEntries({ companyId: 'meesho', levelId: 'meesho_ssde', locationIds: BLR_ONLY,
    baseRange: [110*L, 180*L], bonusFrac: [0.18, 0.30], stockRange: [45*L, 100*L],
    currency: 'INR', yoeRange: [8, 14], count: 3 }, 7004),
];

/* Groww ─────────────────────────────────────────────────────────────── */
const growwEntries: SalaryEntry[] = [
  ...generateEntries({ companyId: 'groww', levelId: 'groww_sde1', locationIds: BLR_ONLY,
    baseRange: [20*L, 38*L], bonusFrac: [0.08, 0.15], stockRange: [2*L, 7*L],
    currency: 'INR', yoeRange: [0, 3], count: 4 }, 8001),

  ...generateEntries({ companyId: 'groww', levelId: 'groww_sde2', locationIds: BLR_ONLY,
    baseRange: [38*L, 68*L], bonusFrac: [0.10, 0.18], stockRange: [8*L, 20*L],
    currency: 'INR', yoeRange: [2, 6], count: 5 }, 8002),

  ...generateEntries({ companyId: 'groww', levelId: 'groww_sse', locationIds: BLR_ONLY,
    baseRange: [68*L, 120*L], bonusFrac: [0.12, 0.22], stockRange: [20*L, 52*L],
    currency: 'INR', yoeRange: [5, 9], count: 4 }, 8003),

  ...generateEntries({ companyId: 'groww', levelId: 'groww_lead', locationIds: BLR_ONLY,
    baseRange: [115*L, 195*L], bonusFrac: [0.18, 0.30], stockRange: [50*L, 115*L],
    currency: 'INR', yoeRange: [8, 14], count: 3 }, 8004),
];

/* ─────────────────────────────────────────────────────────────────────
   GLOBAL COMPANIES — India offices (INR) + US offices (USD)
   ───────────────────────────────────────────────────────────────────── */

/* Google India (INR) + US (USD) ────────────────────────────────────── */
const googleEntries: SalaryEntry[] = [
  // India Bangalore office
  ...generateEntries({ companyId: 'google', levelId: 'google_l3', locationIds: BLR_AND_HYD,
    baseRange: [35*L, 58*L], bonusFrac: [0.15, 0.20], stockRange: [8*L, 20*L],
    currency: 'INR', yoeRange: [0, 3], count: 4 }, 9001),

  ...generateEntries({ companyId: 'google', levelId: 'google_l4', locationIds: BLR_AND_HYD,
    baseRange: [58*L, 105*L], bonusFrac: [0.15, 0.22], stockRange: [25*L, 60*L],
    currency: 'INR', yoeRange: [3, 7], count: 4 }, 9002),

  ...generateEntries({ companyId: 'google', levelId: 'google_l5', locationIds: BLR_ONLY,
    baseRange: [105*L, 185*L], bonusFrac: [0.18, 0.28], stockRange: [60*L, 150*L],
    currency: 'INR', yoeRange: [6, 11], count: 3 }, 9003),

  // US offices
  ...generateEntries({ companyId: 'google', levelId: 'google_l3', locationIds: US_LOCS,
    baseRange: [155_000, 185_000], bonusFrac: [0.15, 0.20], stockRange: [45_000, 80_000],
    currency: 'USD', yoeRange: [0, 3], count: 4 }, 9011),

  ...generateEntries({ companyId: 'google', levelId: 'google_l4', locationIds: US_LOCS,
    baseRange: [185_000, 230_000], bonusFrac: [0.15, 0.22], stockRange: [90_000, 160_000],
    currency: 'USD', yoeRange: [3, 7], count: 4 }, 9012),

  ...generateEntries({ companyId: 'google', levelId: 'google_l5', locationIds: US_LOCS,
    baseRange: [230_000, 285_000], bonusFrac: [0.18, 0.26], stockRange: [160_000, 290_000],
    currency: 'USD', yoeRange: [6, 11], count: 4 }, 9013),

  ...generateEntries({ companyId: 'google', levelId: 'google_l6', locationIds: ['sfo', 'sea'],
    baseRange: [285_000, 360_000], bonusFrac: [0.20, 0.30], stockRange: [280_000, 520_000],
    currency: 'USD', yoeRange: [10, 18], count: 3 }, 9014),
];

/* Meta India (INR) + US (USD) ──────────────────────────────────────── */
const metaEntries: SalaryEntry[] = [
  // India Hyderabad office
  ...generateEntries({ companyId: 'meta', levelId: 'meta_e3', locationIds: ['hyd', 'blr'],
    baseRange: [38*L, 62*L], bonusFrac: [0.15, 0.22], stockRange: [10*L, 22*L],
    currency: 'INR', yoeRange: [0, 3], count: 4 }, 10001),

  ...generateEntries({ companyId: 'meta', levelId: 'meta_e4', locationIds: ['hyd'],
    baseRange: [62*L, 110*L], bonusFrac: [0.15, 0.25], stockRange: [28*L, 65*L],
    currency: 'INR', yoeRange: [3, 7], count: 3 }, 10002),

  ...generateEntries({ companyId: 'meta', levelId: 'meta_e5', locationIds: ['hyd'],
    baseRange: [110*L, 200*L], bonusFrac: [0.20, 0.30], stockRange: [65*L, 160*L],
    currency: 'INR', yoeRange: [6, 11], count: 3 }, 10003),

  // US offices
  ...generateEntries({ companyId: 'meta', levelId: 'meta_e3', locationIds: US_LOCS,
    baseRange: [160_000, 200_000], bonusFrac: [0.15, 0.22], stockRange: [50_000, 90_000],
    currency: 'USD', yoeRange: [0, 3], count: 4 }, 10011),

  ...generateEntries({ companyId: 'meta', levelId: 'meta_e4', locationIds: US_LOCS,
    baseRange: [200_000, 250_000], bonusFrac: [0.18, 0.25], stockRange: [100_000, 190_000],
    currency: 'USD', yoeRange: [3, 7], count: 4 }, 10012),

  ...generateEntries({ companyId: 'meta', levelId: 'meta_e5', locationIds: US_LOCS,
    baseRange: [250_000, 310_000], bonusFrac: [0.20, 0.30], stockRange: [190_000, 340_000],
    currency: 'USD', yoeRange: [6, 11], count: 4 }, 10013),

  ...generateEntries({ companyId: 'meta', levelId: 'meta_e6', locationIds: ['sfo'],
    baseRange: [310_000, 380_000], bonusFrac: [0.22, 0.35], stockRange: [340_000, 600_000],
    currency: 'USD', yoeRange: [10, 18], count: 3 }, 10014),
];

/* Microsoft India (INR) + US (USD) ─────────────────────────────────── */
const microsoftEntries: SalaryEntry[] = [
  // India Hyderabad office
  ...generateEntries({ companyId: 'microsoft', levelId: 'msft_sde1', locationIds: ['hyd', 'blr'],
    baseRange: [28*L, 48*L], bonusFrac: [0.12, 0.20], stockRange: [5*L, 12*L],
    currency: 'INR', yoeRange: [0, 3], count: 4 }, 11001),

  ...generateEntries({ companyId: 'microsoft', levelId: 'msft_sde2', locationIds: ['hyd'],
    baseRange: [48*L, 85*L], bonusFrac: [0.14, 0.22], stockRange: [15*L, 35*L],
    currency: 'INR', yoeRange: [2, 7], count: 4 }, 11002),

  ...generateEntries({ companyId: 'microsoft', levelId: 'msft_senior', locationIds: ['hyd'],
    baseRange: [85*L, 150*L], bonusFrac: [0.16, 0.26], stockRange: [35*L, 80*L],
    currency: 'INR', yoeRange: [5, 11], count: 3 }, 11003),

  // US offices
  ...generateEntries({ companyId: 'microsoft', levelId: 'msft_sde1', locationIds: ['sea', 'sfo'],
    baseRange: [145_000, 175_000], bonusFrac: [0.15, 0.20], stockRange: [30_000, 60_000],
    currency: 'USD', yoeRange: [0, 3], count: 4 }, 11011),

  ...generateEntries({ companyId: 'microsoft', levelId: 'msft_sde2', locationIds: ['sea', 'sfo'],
    baseRange: [170_000, 215_000], bonusFrac: [0.16, 0.22], stockRange: [60_000, 120_000],
    currency: 'USD', yoeRange: [2, 7], count: 4 }, 11012),

  ...generateEntries({ companyId: 'microsoft', levelId: 'msft_senior', locationIds: ['sea', 'sfo'],
    baseRange: [210_000, 265_000], bonusFrac: [0.18, 0.26], stockRange: [120_000, 220_000],
    currency: 'USD', yoeRange: [5, 11], count: 4 }, 11013),

  ...generateEntries({ companyId: 'microsoft', levelId: 'msft_principal', locationIds: ['sea'],
    baseRange: [260_000, 320_000], bonusFrac: [0.20, 0.30], stockRange: [220_000, 420_000],
    currency: 'USD', yoeRange: [9, 18], count: 3 }, 11014),
];

/* Amazon India (INR) + US (USD) ────────────────────────────────────── */
const amazonEntries: SalaryEntry[] = [
  // India Hyderabad/Bangalore
  ...generateEntries({ companyId: 'amazon', levelId: 'amazon_sde1', locationIds: ['hyd', 'blr'],
    baseRange: [22*L, 42*L], bonusFrac: [0.10, 0.18], stockRange: [4*L, 10*L],
    currency: 'INR', yoeRange: [0, 3], count: 4 }, 12001),

  ...generateEntries({ companyId: 'amazon', levelId: 'amazon_sde2', locationIds: ['hyd', 'blr'],
    baseRange: [42*L, 80*L], bonusFrac: [0.12, 0.20], stockRange: [12*L, 32*L],
    currency: 'INR', yoeRange: [2, 7], count: 4 }, 12002),

  ...generateEntries({ companyId: 'amazon', levelId: 'amazon_sde3', locationIds: ['hyd'],
    baseRange: [80*L, 145*L], bonusFrac: [0.15, 0.25], stockRange: [32*L, 80*L],
    currency: 'INR', yoeRange: [5, 12], count: 3 }, 12003),

  // US Seattle office
  ...generateEntries({ companyId: 'amazon', levelId: 'amazon_sde1', locationIds: ['sea'],
    baseRange: [140_000, 170_000], bonusFrac: [0.12, 0.18], stockRange: [40_000, 80_000],
    currency: 'USD', yoeRange: [0, 3], count: 4 }, 12011),

  ...generateEntries({ companyId: 'amazon', levelId: 'amazon_sde2', locationIds: ['sea', 'sfo'],
    baseRange: [165_000, 210_000], bonusFrac: [0.14, 0.20], stockRange: [80_000, 160_000],
    currency: 'USD', yoeRange: [2, 7], count: 4 }, 12012),

  ...generateEntries({ companyId: 'amazon', levelId: 'amazon_sde3', locationIds: ['sea'],
    baseRange: [200_000, 250_000], bonusFrac: [0.16, 0.25], stockRange: [160_000, 300_000],
    currency: 'USD', yoeRange: [5, 12], count: 3 }, 12013),
];

/* Stripe — US only ─────────────────────────────────────────────────── */
const stripeEntries: SalaryEntry[] = [
  ...generateEntries({ companyId: 'stripe', levelId: 'stripe_l2', locationIds: ['sfo', 'nyc'],
    baseRange: [155_000, 195_000], bonusFrac: [0.10, 0.18], stockRange: [35_000, 70_000],
    currency: 'USD', yoeRange: [0, 3], count: 4 }, 13001),

  ...generateEntries({ companyId: 'stripe', levelId: 'stripe_l3', locationIds: ['sfo', 'nyc', 'sea'],
    baseRange: [190_000, 240_000], bonusFrac: [0.12, 0.20], stockRange: [70_000, 140_000],
    currency: 'USD', yoeRange: [2, 6], count: 5 }, 13002),

  ...generateEntries({ companyId: 'stripe', levelId: 'stripe_l4', locationIds: ['sfo', 'nyc'],
    baseRange: [235_000, 295_000], bonusFrac: [0.15, 0.24], stockRange: [140_000, 260_000],
    currency: 'USD', yoeRange: [5, 10], count: 4 }, 13003),

  ...generateEntries({ companyId: 'stripe', levelId: 'stripe_l5', locationIds: ['sfo'],
    baseRange: [290_000, 360_000], bonusFrac: [0.18, 0.30], stockRange: [260_000, 480_000],
    currency: 'USD', yoeRange: [9, 18], count: 3 }, 13004),
];

/* ── Combine all ────────────────────────────────────────────────────── */

export const SALARY_ENTRIES: SalaryEntry[] = [
  ...flipkartEntries,
  ...swiggyEntries,
  ...credEntries,
  ...zeptoEntries,
  ...razorpayEntries,
  ...phonepeEntries,
  ...meeshoEntries,
  ...growwEntries,
  ...googleEntries,
  ...metaEntries,
  ...microsoftEntries,
  ...amazonEntries,
  ...stripeEntries,
];
