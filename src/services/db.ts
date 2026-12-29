import { createSeedDatabase, DB_VERSION } from '../data/seed';
import { readStorage, removeStorage, writeStorage } from '../lib/storage';
import type { Database } from '../types';

/**
 * لایه دسترسی به داده در نسخه نمایشی.
 *
 * ساختار جدول‌ها عمداً معادل جدول‌های پیشنهادی Supabase طراحی شده است:
 * products, categories, brands, articles, banners, orders (+ order_items),
 * quotations (+ quotation_items), customers, support_tickets, user_profiles,
 * companies, addresses, admin_users, admin_roles, admin_settings.
 *
 * برای اتصال آینده کافی است توابع همین فایل با کوئری‌های Supabase جایگزین شوند
 * و Context‌ها بدون تغییر باقی بمانند. احراز هویت، نقش‌ها و امنیت واقعی باید
 * در سمت سرور (Supabase Auth + RLS) اعمال شود.
 */
const DB_KEY = 'db:v1';

function isValidDatabase(value: unknown): value is Database {
  if (!value || typeof value !== 'object') return false;
  const db = value as Partial<Database>;
  return (
    db.version === DB_VERSION &&
    Array.isArray(db.products) &&
    Array.isArray(db.categories) &&
    Array.isArray(db.brands) &&
    Array.isArray(db.articles) &&
    Array.isArray(db.banners) &&
    Array.isArray(db.orders) &&
    Array.isArray(db.quotations) &&
    Array.isArray(db.customers) &&
    Array.isArray(db.tickets) &&
    Boolean(db.user && db.user.profile && db.user.company && Array.isArray(db.user.addresses))
  );
}

/**
 * پایگاه‌های ذخیره‌شده پیش از افزودن بخش مدیریت کاربران و تنظیمات، این جدول‌ها را
 * ندارند؛ در بارگذاری به‌صورت خودکار با داده‌های اولیه تکمیل می‌شوند تا اطلاعات
 * فعلی فروشگاه از بین نرود.
 */
function hydrateDatabase(stored: Database): Database {
  const seed = createSeedDatabase();
  const hasAdminUsers = Array.isArray(stored.adminUsers) && stored.adminUsers.length > 0;
  const hasAdminRoles = Array.isArray(stored.adminRoles) && stored.adminRoles.length > 0;
  const hasSettings = Boolean(stored.settings && typeof stored.settings.storeName === 'string');
  if (hasAdminUsers && hasAdminRoles && hasSettings) return stored;
  return {
    ...stored,
    adminRoles: hasAdminRoles ? stored.adminRoles : seed.adminRoles,
    adminUsers: hasAdminUsers ? stored.adminUsers : seed.adminUsers,
    settings: hasSettings ? stored.settings : seed.settings,
  };
}

export function loadDatabase(): Database {
  const stored = readStorage<unknown>(DB_KEY, null);
  if (isValidDatabase(stored)) {
    const hydrated = hydrateDatabase(stored);
    if (hydrated !== stored) writeStorage(DB_KEY, hydrated);
    return hydrated;
  }
  const seed = createSeedDatabase();
  writeStorage(DB_KEY, seed);
  return seed;
}

export function saveDatabase(db: Database): void {
  writeStorage(DB_KEY, db);
}

export function resetDatabase(): Database {
  removeStorage(DB_KEY);
  const seed = createSeedDatabase();
  writeStorage(DB_KEY, seed);
  return seed;
}
