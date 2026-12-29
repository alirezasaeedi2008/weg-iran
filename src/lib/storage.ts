const STORAGE_PREFIX = 'wegiran:';

export function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(STORAGE_PREFIX + key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
  } catch {
    // در صورت پر بودن حافظه یا حالت خصوصی مرورگر، برنامه بدون ذخیره‌سازی ادامه می‌دهد.
  }
}

export function removeStorage(key: string): void {
  try {
    window.localStorage.removeItem(STORAGE_PREFIX + key);
  } catch {
    // بی‌صدا نادیده گرفته می‌شود.
  }
}

export function readSession<T>(key: string, fallback: T): T {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_PREFIX + key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeSession<T>(key: string, value: T): void {
  try {
    window.sessionStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
  } catch {
    // نادیده گرفته می‌شود.
  }
}

export function removeSession(key: string): void {
  try {
    window.sessionStorage.removeItem(STORAGE_PREFIX + key);
  } catch {
    // نادیده گرفته می‌شود.
  }
}

/** شناسه یکتای ساده سازگار با UUID برای رکوردهای نمایشی. */
export function createId(prefix = ''): string {
  const uuid =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  return prefix ? `${prefix}-${uuid}` : uuid;
}
