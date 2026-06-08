import type { Level } from './schemas';

/**
 * Level definitions per company.
 * IDs follow: `{company_id}_{short_title_slug}` pattern.
 * order: 1 = most junior, ascending.
 */
export const LEVELS: Level[] = [
  /* ── Flipkart ──────────────────────────────────────────────────────── */
  { id: 'flipkart_sde1',   company_id: 'flipkart', title: 'Software Development Engineer I',   short_title: 'SDE-1',   order: 1, normalised_level: 'L3', yoe_min: 0, yoe_max: 3 },
  { id: 'flipkart_sde2',   company_id: 'flipkart', title: 'Software Development Engineer II',  short_title: 'SDE-2',   order: 2, normalised_level: 'L4', yoe_min: 2, yoe_max: 6 },
  { id: 'flipkart_sde3',   company_id: 'flipkart', title: 'Software Development Engineer III', short_title: 'SDE-3',   order: 3, normalised_level: 'L5', yoe_min: 5, yoe_max: 10 },
  { id: 'flipkart_ssde',   company_id: 'flipkart', title: 'Senior Software Development Engineer', short_title: 'SSDE', order: 4, normalised_level: 'L6', yoe_min: 8, yoe_max: 15 },
  { id: 'flipkart_staff',  company_id: 'flipkart', title: 'Staff Engineer',                    short_title: 'Staff',   order: 5, normalised_level: 'L7', yoe_min: 12, yoe_max: 25 },

  /* ── Swiggy ────────────────────────────────────────────────────────── */
  { id: 'swiggy_sde1',  company_id: 'swiggy', title: 'Software Development Engineer I',   short_title: 'SDE-1', order: 1, normalised_level: 'L3', yoe_min: 0, yoe_max: 3 },
  { id: 'swiggy_sde2',  company_id: 'swiggy', title: 'Software Development Engineer II',  short_title: 'SDE-2', order: 2, normalised_level: 'L4', yoe_min: 2, yoe_max: 6 },
  { id: 'swiggy_sde3',  company_id: 'swiggy', title: 'Software Development Engineer III', short_title: 'SDE-3', order: 3, normalised_level: 'L5', yoe_min: 5, yoe_max: 10 },
  { id: 'swiggy_ssde',  company_id: 'swiggy', title: 'Senior SDE',                        short_title: 'SSDE',  order: 4, normalised_level: 'L6', yoe_min: 8, yoe_max: 16 },

  /* ── CRED ──────────────────────────────────────────────────────────── */
  { id: 'cred_sde1',  company_id: 'cred', title: 'Software Development Engineer I',   short_title: 'SDE-1', order: 1, normalised_level: 'L3', yoe_min: 0, yoe_max: 3 },
  { id: 'cred_sde2',  company_id: 'cred', title: 'Software Development Engineer II',  short_title: 'SDE-2', order: 2, normalised_level: 'L4', yoe_min: 2, yoe_max: 6 },
  { id: 'cred_sde3',  company_id: 'cred', title: 'Software Development Engineer III', short_title: 'SDE-3', order: 3, normalised_level: 'L5', yoe_min: 5, yoe_max: 10 },
  { id: 'cred_ssde',  company_id: 'cred', title: 'Senior SDE',                        short_title: 'SSDE',  order: 4, normalised_level: 'L6', yoe_min: 8, yoe_max: 15 },

  /* ── Zepto ─────────────────────────────────────────────────────────── */
  { id: 'zepto_sde1', company_id: 'zepto', title: 'Software Engineer I',   short_title: 'SE-1',  order: 1, normalised_level: 'L3', yoe_min: 0, yoe_max: 3 },
  { id: 'zepto_sde2', company_id: 'zepto', title: 'Software Engineer II',  short_title: 'SE-2',  order: 2, normalised_level: 'L4', yoe_min: 2, yoe_max: 6 },
  { id: 'zepto_sde3', company_id: 'zepto', title: 'Senior Software Engineer', short_title: 'SSE', order: 3, normalised_level: 'L5', yoe_min: 5, yoe_max: 10 },
  { id: 'zepto_lead', company_id: 'zepto', title: 'Engineering Lead',      short_title: 'Lead',  order: 4, normalised_level: 'L6', yoe_min: 7, yoe_max: 15 },

  /* ── Razorpay ──────────────────────────────────────────────────────── */
  { id: 'razorpay_sde1',  company_id: 'razorpay', title: 'Software Development Engineer I',  short_title: 'SDE-1', order: 1, normalised_level: 'L3', yoe_min: 0, yoe_max: 3 },
  { id: 'razorpay_sde2',  company_id: 'razorpay', title: 'Software Development Engineer II', short_title: 'SDE-2', order: 2, normalised_level: 'L4', yoe_min: 2, yoe_max: 6 },
  { id: 'razorpay_ssde',  company_id: 'razorpay', title: 'Senior SDE',                       short_title: 'SSDE',  order: 3, normalised_level: 'L5', yoe_min: 5, yoe_max: 10 },
  { id: 'razorpay_staff', company_id: 'razorpay', title: 'Staff Engineer',                   short_title: 'Staff', order: 4, normalised_level: 'L6', yoe_min: 8, yoe_max: 18 },

  /* ── PhonePe ───────────────────────────────────────────────────────── */
  { id: 'phonepe_sde1', company_id: 'phonepe', title: 'Software Development Engineer I',   short_title: 'SDE-1', order: 1, normalised_level: 'L3', yoe_min: 0, yoe_max: 3 },
  { id: 'phonepe_sde2', company_id: 'phonepe', title: 'Software Development Engineer II',  short_title: 'SDE-2', order: 2, normalised_level: 'L4', yoe_min: 2, yoe_max: 6 },
  { id: 'phonepe_sde3', company_id: 'phonepe', title: 'Software Development Engineer III', short_title: 'SDE-3', order: 3, normalised_level: 'L5', yoe_min: 5, yoe_max: 10 },
  { id: 'phonepe_ssde', company_id: 'phonepe', title: 'Senior SDE',                        short_title: 'SSDE',  order: 4, normalised_level: 'L6', yoe_min: 8, yoe_max: 15 },

  /* ── Meesho ────────────────────────────────────────────────────────── */
  { id: 'meesho_sde1', company_id: 'meesho', title: 'Software Development Engineer I',   short_title: 'SDE-1', order: 1, normalised_level: 'L3', yoe_min: 0, yoe_max: 3 },
  { id: 'meesho_sde2', company_id: 'meesho', title: 'Software Development Engineer II',  short_title: 'SDE-2', order: 2, normalised_level: 'L4', yoe_min: 2, yoe_max: 6 },
  { id: 'meesho_sde3', company_id: 'meesho', title: 'Software Development Engineer III', short_title: 'SDE-3', order: 3, normalised_level: 'L5', yoe_min: 5, yoe_max: 10 },
  { id: 'meesho_ssde', company_id: 'meesho', title: 'Senior SDE',                        short_title: 'SSDE',  order: 4, normalised_level: 'L6', yoe_min: 8, yoe_max: 15 },

  /* ── Groww ─────────────────────────────────────────────────────────── */
  { id: 'groww_sde1', company_id: 'groww', title: 'Software Engineer I',   short_title: 'SE-1',  order: 1, normalised_level: 'L3', yoe_min: 0, yoe_max: 3 },
  { id: 'groww_sde2', company_id: 'groww', title: 'Software Engineer II',  short_title: 'SE-2',  order: 2, normalised_level: 'L4', yoe_min: 2, yoe_max: 6 },
  { id: 'groww_sse',  company_id: 'groww', title: 'Senior Software Engineer', short_title: 'SSE', order: 3, normalised_level: 'L5', yoe_min: 5, yoe_max: 10 },
  { id: 'groww_lead', company_id: 'groww', title: 'Engineering Lead',      short_title: 'Lead',  order: 4, normalised_level: 'L6', yoe_min: 8, yoe_max: 15 },

  /* ── Google ────────────────────────────────────────────────────────── */
  { id: 'google_l3', company_id: 'google', title: 'Software Engineer L3', short_title: 'L3', order: 1, normalised_level: 'L3', yoe_min: 0,  yoe_max: 3  },
  { id: 'google_l4', company_id: 'google', title: 'Software Engineer L4', short_title: 'L4', order: 2, normalised_level: 'L4', yoe_min: 2,  yoe_max: 6  },
  { id: 'google_l5', company_id: 'google', title: 'Software Engineer L5', short_title: 'L5', order: 3, normalised_level: 'L5', yoe_min: 5,  yoe_max: 10 },
  { id: 'google_l6', company_id: 'google', title: 'Staff Software Engineer L6', short_title: 'L6', order: 4, normalised_level: 'L6', yoe_min: 9, yoe_max: 18 },
  { id: 'google_l7', company_id: 'google', title: 'Senior Staff Software Engineer L7', short_title: 'L7', order: 5, normalised_level: 'L7', yoe_min: 14, yoe_max: 30 },

  /* ── Meta ──────────────────────────────────────────────────────────── */
  { id: 'meta_e3', company_id: 'meta', title: 'Software Engineer E3', short_title: 'E3', order: 1, normalised_level: 'L3', yoe_min: 0, yoe_max: 3  },
  { id: 'meta_e4', company_id: 'meta', title: 'Software Engineer E4', short_title: 'E4', order: 2, normalised_level: 'L4', yoe_min: 2, yoe_max: 6  },
  { id: 'meta_e5', company_id: 'meta', title: 'Software Engineer E5', short_title: 'E5', order: 3, normalised_level: 'L5', yoe_min: 5, yoe_max: 11 },
  { id: 'meta_e6', company_id: 'meta', title: 'Staff Engineer E6',    short_title: 'E6', order: 4, normalised_level: 'L6', yoe_min: 9, yoe_max: 20 },

  /* ── Microsoft ─────────────────────────────────────────────────────── */
  { id: 'msft_sde1',      company_id: 'microsoft', title: 'Software Engineer I',   short_title: 'SDE-I',  order: 1, normalised_level: 'L3', yoe_min: 0,  yoe_max: 3  },
  { id: 'msft_sde2',      company_id: 'microsoft', title: 'Software Engineer II',  short_title: 'SDE-II', order: 2, normalised_level: 'L4', yoe_min: 2,  yoe_max: 7  },
  { id: 'msft_senior',    company_id: 'microsoft', title: 'Senior Software Engineer', short_title: 'Senior', order: 3, normalised_level: 'L5', yoe_min: 5, yoe_max: 12 },
  { id: 'msft_principal', company_id: 'microsoft', title: 'Principal Software Engineer', short_title: 'Principal', order: 4, normalised_level: 'L6', yoe_min: 9, yoe_max: 20 },

  /* ── Amazon ────────────────────────────────────────────────────────── */
  { id: 'amazon_sde1', company_id: 'amazon', title: 'Software Development Engineer I',   short_title: 'SDE-1', order: 1, normalised_level: 'L4', yoe_min: 0,  yoe_max: 3  },
  { id: 'amazon_sde2', company_id: 'amazon', title: 'Software Development Engineer II',  short_title: 'SDE-2', order: 2, normalised_level: 'L5', yoe_min: 2,  yoe_max: 7  },
  { id: 'amazon_sde3', company_id: 'amazon', title: 'Software Development Engineer III', short_title: 'SDE-3', order: 3, normalised_level: 'L6', yoe_min: 6,  yoe_max: 14 },

  /* ── Stripe ────────────────────────────────────────────────────────── */
  { id: 'stripe_l2', company_id: 'stripe', title: 'Software Engineer L2', short_title: 'L2', order: 1, normalised_level: 'L3', yoe_min: 0,  yoe_max: 3  },
  { id: 'stripe_l3', company_id: 'stripe', title: 'Software Engineer L3', short_title: 'L3', order: 2, normalised_level: 'L4', yoe_min: 2,  yoe_max: 6  },
  { id: 'stripe_l4', company_id: 'stripe', title: 'Software Engineer L4', short_title: 'L4', order: 3, normalised_level: 'L5', yoe_min: 5,  yoe_max: 11 },
  { id: 'stripe_l5', company_id: 'stripe', title: 'Staff Engineer L5',    short_title: 'L5', order: 4, normalised_level: 'L6', yoe_min: 9,  yoe_max: 20 },
];

export const LEVEL_BY_ID = Object.fromEntries(LEVELS.map((l) => [l.id, l])) as Record<string, Level>;

/** All levels for a given company */
export function levelsByCompany(companyId: string): Level[] {
  return LEVELS.filter((l) => l.company_id === companyId).sort((a, b) => a.order - b.order);
}
