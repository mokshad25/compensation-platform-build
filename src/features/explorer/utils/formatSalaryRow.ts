import { formatCurrency } from '@/lib/data/dataUtils';

const FLAG_MAP: Record<string, string> = {
  India: '🇮🇳',
  'United States': '🇺🇸',
};

export function getCountryFlag(country: string): string {
  return FLAG_MAP[country] ?? '🌐';
}

export function formatRelativeTime(isoDate: string): string {
  const diff = Date.now() - new Date(isoDate).getTime();
  const days = Math.floor(diff / 86_400_000);
  if (days < 1)  return 'today';
  if (days < 7)  return `${days}d ago`;
  if (days < 30) return `${Math.floor(days / 7)}w ago`;
  if (days < 365) return `${Math.floor(days / 30)}mo ago`;
  return `${Math.floor(days / 365)}y ago`;
}

export function formatBonusPercent(bonus: number, base: number): string {
  if (base === 0) return '—';
  return `${Math.round((bonus / base) * 100)}%`;
}

export function formatComp(amount: number, currency: string): string {
  return formatCurrency(amount, currency as 'INR' | 'USD', true);
}

const COMPANY_INITIALS: Record<string, string> = {};

export function getLogoInitials(companyName: string, companyId: string): string {
  if (COMPANY_INITIALS[companyId]) return COMPANY_INITIALS[companyId]!;
  const initials = companyName
    .split(' ')
    .map((w) => w[0] ?? '')
    .join('')
    .slice(0, 2)
    .toUpperCase();
  COMPANY_INITIALS[companyId] = initials;
  return initials;
}

const LOGO_COLOR_CLASSES = [
  'bg-blue-100 text-blue-700',
  'bg-violet-100 text-violet-700',
  'bg-pink-100 text-pink-700',
  'bg-amber-100 text-amber-700',
  'bg-emerald-100 text-emerald-700',
  'bg-sky-100 text-sky-700',
  'bg-red-100 text-red-700',
  'bg-indigo-100 text-indigo-700',
  'bg-teal-100 text-teal-700',
  'bg-orange-100 text-orange-700',
  'bg-cyan-100 text-cyan-700',
  'bg-lime-100 text-lime-700',
  'bg-rose-100 text-rose-700',
];

export function getLogoColorClass(companyId: string): string {
  let hash = 0;
  for (let i = 0; i < companyId.length; i++) {
    hash = (hash * 31 + (companyId.charCodeAt(i) ?? 0)) & 0xfffffff;
  }
  return LOGO_COLOR_CLASSES[hash % LOGO_COLOR_CLASSES.length] ?? LOGO_COLOR_CLASSES[0]!;
}
