import type { Currency } from '@/types/compensation';

const LOCALE_MAP: Record<Currency, string> = {
  USD: 'en-US',
  INR: 'en-IN',
};

export function formatMoney(
  amount: number,
  currency: Currency = 'USD',
  options: { compact?: boolean; decimals?: number } = {},
): string {
  const { compact = false, decimals = 0 } = options;

  if (compact) {
    // e.g. ₹9.4M, $284K
    const abs = Math.abs(amount);
    if (abs >= 1_000_000) {
      return formatMoney(amount / 1_000_000, currency, { decimals: 1 }) + 'M';
    }
    if (abs >= 1_000) {
      return formatMoney(amount / 1_000, currency, { decimals: 0 }) + 'K';
    }
  }

  return new Intl.NumberFormat(LOCALE_MAP[currency], {
    style: 'currency',
    currency,
    maximumFractionDigits: decimals,
    minimumFractionDigits: decimals,
  }).format(amount);
}
