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
 * پایگاه‌های ذخیره‌شده پیش از افزودن بخش مدیریت کاربران و تنظیمات یا ساختار درختی
 * دسته‌بندی‌ها، این فیلدها را ندارند؛ در بارگذاری به‌صورت خودکار تکمیل می‌شوند تا
 * اطلاعات فعلی فروشگاه از بین نرود.
 */
function hydrateDatabase(stored: Database): Database {
  const seed = createSeedDatabase();
  let changed = false;

  const hasAdminUsers = Array.isArray(stored.adminUsers) && stored.adminUsers.length > 0;
  const hasAdminRoles = Array.isArray(stored.adminRoles) && stored.adminRoles.length > 0;
  const hasSettings = Boolean(stored.settings && typeof stored.settings.storeName === 'string');
  if (!hasAdminUsers || !hasAdminRoles || !hasSettings) changed = true;

  // افزودن parentId به دسته‌بندی‌های قدیمی (سطح اول)
  const categories = stored.categories.map((category) => {
    if (category.parentId === undefined) {
      changed = true;
      return { ...category, parentId: null };
    }
    return category;
  });

  // یکتا کردن ترتیب نمایش برندها در داده‌های قدیمی (ترتیب تکراری به عدد آزاد بعدی منتقل می‌شود)
  let brands = stored.brands;
  const seenOrders = new Set<number>();
  const duplicateBrandIds = new Set<string>();
  for (const brand of stored.brands) {
    const order = Number.isFinite(brand.order) ? Math.floor(brand.order) : 0;
    if (seenOrders.has(order)) duplicateBrandIds.add(brand.id);
    else seenOrders.add(order);
  }
  if (duplicateBrandIds.size > 0) {
    let nextOrder = Math.max(0, ...stored.brands.map((brand) => (Number.isFinite(brand.order) ? Math.floor(brand.order) : 0))) + 1;
    brands = stored.brands.map((brand) => {
      if (!duplicateBrandIds.has(brand.id)) return brand;
      const order = nextOrder;
      nextOrder += 1;
      changed = true;
      return { ...brand, order };
    });
  }

  if (!changed) return stored;
  return {
    ...stored,
    categories,
    brands,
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
