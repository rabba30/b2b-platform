import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: Date | string, locale: string = 'fa-IR'): string {
  const d = new Date(date);
  return d.toLocaleDateString(locale);
}

export function formatDateTime(date: Date | string, locale: string = 'fa-IR'): string {
  const d = new Date(date);
  return d.toLocaleString(locale);
}

export function formatCurrency(amount: number, currency: string = 'IRR'): string {
  return new Intl.NumberFormat('fa-IR', {
    style: 'currency',
    currency,
  }).format(amount);
}

export function truncate(str: string, length: number): string {
  if (str.length <= length) return str;
  return str.slice(0, length) + '...';
}

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
