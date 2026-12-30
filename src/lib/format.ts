import type { SalesMode } from '../types';

const faNumberFormatter = new Intl.NumberFormat('fa-IR');
const faPriceFormatter = new Intl.NumberFormat('fa-IR');

const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

export function formatNumber(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  return faNumberFormatter.format(value).replace('٫', '.');
}

/** تومان را با جداکننده فارسی برمی‌گرداند. */
export function formatPrice(value: number | null | undefined): string {
  if (value === null || value === undefined) return 'استعلامی';
  return `${faPriceFormatter.format(value)} تومان`;
}

export function formatToman(value: number): string {
  return `${faPriceFormatter.format(value)} تومان`;
}

export function formatPower(kw: number, hp?: number): string {
  const base = `${formatNumber(kw)} کیلووات`;
  return hp ? `${base} (${formatNumber(hp)} اسب بخار)` : base;
}

export function formatRpm(rpm: number): string {
  return `${formatNumber(rpm)} دور بر دقیقه`;
}

export function formatVoltage(voltage: number): string {
  return `${formatNumber(voltage)} ولت`;
}

/** نمایش شماره تماس با ارقام فارسی و گروه‌بندی خوانا (موبایل ۴-۳-۴ و تلفن ثابت ۳-۴-۴). */
export function formatPhone(value: string): string {
  const digits = toEnglishDigits(value).replace(/\D/g, '');
  if (/^09\d{9}$/.test(digits)) {
    return `${toPersianDigits(digits.slice(0, 4))} ${toPersianDigits(digits.slice(4, 7))} ${toPersianDigits(digits.slice(7))}`;
  }
  if (/^0\d{10}$/.test(digits)) {
    return `${toPersianDigits(digits.slice(0, 3))} ${toPersianDigits(digits.slice(3, 7))} ${toPersianDigits(digits.slice(7))}`;
  }
  return toPersianDigits(value);
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${formatNumber(bytes)} بایت`;
  if (bytes < 1024 * 1024) return `${formatNumber(Math.round(bytes / 1024))} کیلوبایت`;
  return `${formatNumber(Math.round((bytes / 1024 / 1024) * 10) / 10)} مگابایت`;
}

export function toEnglishDigits(input: string): string {
  return input
    .replace(/[۰-۹]/g, (d) => String(PERSIAN_DIGITS.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String(ARABIC_DIGITS.indexOf(d)));
}

export function toPersianDigits(input: string | number): string {
  return String(input).replace(/\d/g, (d) => PERSIAN_DIGITS[Number(d)]);
}

/** نرمال‌سازی متن برای جست‌وجوی فارسی (ي/ك عربی، فاصله‌های اضافه و نیم‌فاصله). */
export function normalizeSearch(input: string): string {
  return input
    .toLowerCase()
    .replace(/[يى]/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/[أإآ]/g, 'ا')
    .replace(/[ۀة]/g, 'ه')
    .replace(/[\u200c\u200f\u200e]/g, ' ')
    .replace(/[ًٌٍَُِّْ]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('fa-IR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(new Date(iso));
  } catch {
    return '—';
  }
}

export function formatDateShort(iso: string): string {
  try {
    return new Intl.DateTimeFormat('fa-IR', {
      year: '2-digit',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date(iso));
  } catch {
    return '—';
  }
}

export function formatDateTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat('fa-IR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return '—';
  }
}

export function formatPercent(value: number): string {
  return `${formatNumber(Math.round(value))}٪`;
}

export const salesModeLabels: Record<SalesMode, string> = {
  fixed: 'قیمت ثابت',
  quote: 'فروش استعلامی',
  both: 'قیمت ثابت + استعلام',
};

export function salesModeDescription(mode: SalesMode): string {
  switch (mode) {
    case 'fixed':
      return 'این محصول با قیمت نمایشی مشخص ارائه شده است؛ برای ثبت سفارش، درخواست استعلام قیمت ثبت کنید.';
    case 'quote':
      return 'قیمت این محصول به‌صورت استعلامی اعلام می‌شود؛ درخواست خود را ثبت کنید.';
    case 'both':
      return 'قیمت نمایشی دارد و امکان ثبت درخواست استعلام سازمانی نیز برای آن فراهم است.';
  }
}

export const phaseLabels = {
  single: 'تک فاز',
  three: 'سه فاز',
} as const;

export function relativeTime(iso: string): string {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return '—';
  const diff = Date.now() - then;
  const days = Math.floor(diff / 86400000);
  if (days <= 0) return 'امروز';
  if (days === 1) return 'دیروز';
  if (days < 30) return `${formatNumber(days)} روز پیش`;
  return formatDate(iso);
}
