import { toEnglishDigits } from './format';

export const MOBILE_PATTERN = /^09\d{9}$/;
export const LANDLINE_OR_MOBILE_PATTERN = /^0\d{9,10}$/;
export const POSTAL_CODE_PATTERN = /^\d{10}$/;
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export type FormErrors = Record<string, string>;

export function validateRequired(value: string, message = 'این فیلد الزامی است.'): string {
  return value.trim() ? '' : message;
}

export function validatePhone(value: string, allowLandline = false): string {
  const clean = toEnglishDigits(value).replace(/[\s-]/g, '');
  if (!clean) return 'شماره تماس الزامی است.';
  const pattern = allowLandline ? LANDLINE_OR_MOBILE_PATTERN : MOBILE_PATTERN;
  if (!pattern.test(clean)) {
    return allowLandline
      ? 'شماره تماس معتبر وارد کنید (مثال: ۰۹۱۲۱۲۳۴۵۶۷ یا ۰۲۱۱۲۳۴۵۶۷۸).'
      : 'شماره موبایل معتبر وارد کنید (مثال: ۰۹۱۲۱۲۳۴۵۶۷).';
  }
  return '';
}

export function validateEmail(value: string, required = true): string {
  const clean = value.trim();
  if (!clean) return required ? 'ایمیل الزامی است.' : '';
  if (!EMAIL_PATTERN.test(clean)) return 'فرمت ایمیل معتبر نیست.';
  return '';
}

export function validatePostalCode(value: string): string {
  const clean = toEnglishDigits(value).trim();
  if (!clean) return 'کد پستی الزامی است.';
  if (!POSTAL_CODE_PATTERN.test(clean)) return 'کد پستی باید ۱۰ رقم باشد.';
  return '';
}

export function normalizePhone(value: string): string {
  return toEnglishDigits(value).replace(/[\s-]/g, '');
}

export function hasErrors(errors: FormErrors): boolean {
  return Object.values(errors).some(Boolean);
}

export function cleanErrors(errors: FormErrors): FormErrors {
  const next: FormErrors = {};
  for (const [key, value] of Object.entries(errors)) {
    if (value) next[key] = value;
  }
  return next;
}
