import type { Currency } from '@/types';

export function formatCurrency(amount: number, currency: Currency = 'UZS'): string {
  const locale = currency === 'UZS' ? 'uz-UZ' : currency === 'USD' ? 'en-US' : 'de-DE';
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    maximumFractionDigits: currency === 'UZS' ? 0 : 2,
  }).format(amount || 0);
}

export function formatNumber(n: number): string {
  return new Intl.NumberFormat('uz-UZ').format(n || 0);
}

export function formatDate(date: string, locale: string = 'uz'): string {
  if (!date) return '—';
  try {
    const d = new Date(date);
    return new Intl.DateTimeFormat(locale === 'uz' ? 'uz-UZ' : locale, {
      day: '2-digit', month: 'long', year: 'numeric',
    }).format(d);
  } catch {
    return date;
  }
}

export function daysUntil(date: string): number {
  const target = new Date(date).getTime();
  const now = Date.now();
  return Math.ceil((target - now) / (1000 * 60 * 60 * 24));
}
