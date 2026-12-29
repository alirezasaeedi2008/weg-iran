import type { Database, Order, OrderStatus } from '../types';
import { ORDER_STATUS_LABELS } from '../data/constants';
import { toEnglishDigits } from './format';

const PERSIAN_MONTHS = [
  'فروردین',
  'اردیبهشت',
  'خرداد',
  'تیر',
  'مرداد',
  'شهریور',
  'مهر',
  'آبان',
  'آذر',
  'دی',
  'بهمن',
  'اسفند',
];

function persianYearMonth(date: Date): { year: number; month: number } | null {
  if (Number.isNaN(date.getTime())) return null;
  const parts = new Intl.DateTimeFormat('fa-IR', { year: 'numeric', month: 'numeric' }).formatToParts(date);
  const year = Number(toEnglishDigits(parts.find((part) => part.type === 'year')?.value ?? ''));
  const month = Number(toEnglishDigits(parts.find((part) => part.type === 'month')?.value ?? ''));
  if (!Number.isFinite(year) || !Number.isFinite(month) || month < 1 || month > 12) return null;
  return { year, month };
}

export interface MonthlySales {
  key: string;
  label: string;
  total: number;
  count: number;
}

export interface CategorySales {
  slug: string;
  name: string;
  total: number;
  qty: number;
}

export interface ProductSales {
  productId: string;
  name: string;
  qty: number;
  total: number;
}

export interface StatusBreakdown {
  status: OrderStatus;
  label: string;
  count: number;
}

/** فروش نمایشی ۶ ماه شمسی اخیر (شامل ماه جاری) بر اساس سفارش‌های غیرلغوشده. */
export function getMonthlySales(orders: Order[], monthCount = 6): MonthlySales[] {
  const current = persianYearMonth(new Date());
  if (!current) return [];
  const currentIndex = current.year * 12 + (current.month - 1);
  const months: MonthlySales[] = [];
  for (let i = monthCount - 1; i >= 0; i -= 1) {
    const index = currentIndex - i;
    const year = Math.floor(index / 12);
    const month = (index % 12) + 1;
    months.push({ key: `${year}-${month}`, label: PERSIAN_MONTHS[month - 1], total: 0, count: 0 });
  }
  const byKey = new Map(months.map((month) => [month.key, month]));
  orders
    .filter((order) => order.status !== 'cancelled')
    .forEach((order) => {
      const ym = persianYearMonth(new Date(order.createdAt));
      if (!ym) return;
      const target = byKey.get(`${ym.year}-${ym.month}`);
      if (!target) return;
      target.total += order.total;
      target.count += 1;
    });
  return months;
}

export function getCategorySales(db: Database, orders: Order[]): CategorySales[] {
  const map = new Map<string, CategorySales>();
  orders
    .filter((order) => order.status !== 'cancelled')
    .forEach((order) => {
      order.items.forEach((item) => {
        const category = db.categories.find((c) => c.slug === item.categorySlug);
        const existing = map.get(item.categorySlug) ?? {
          slug: item.categorySlug,
          name: category?.name ?? 'بدون دسته‌بندی',
          total: 0,
          qty: 0,
        };
        existing.total += item.lineTotal;
        existing.qty += item.qty;
        map.set(item.categorySlug, existing);
      });
    });
  return Array.from(map.values()).sort((a, b) => b.total - a.total);
}

export function getTopProducts(orders: Order[], limit = 5): ProductSales[] {
  const map = new Map<string, ProductSales>();
  orders
    .filter((order) => order.status !== 'cancelled')
    .forEach((order) => {
      order.items.forEach((item) => {
        const existing = map.get(item.productId) ?? {
          productId: item.productId,
          name: item.name,
          qty: 0,
          total: 0,
        };
        existing.qty += item.qty;
        existing.total += item.lineTotal;
        map.set(item.productId, existing);
      });
    });
  return Array.from(map.values())
    .sort((a, b) => b.total - a.total)
    .slice(0, limit);
}

export function getOrderStatusBreakdown(orders: Order[]): StatusBreakdown[] {
  return (Object.keys(ORDER_STATUS_LABELS) as OrderStatus[]).map((status) => ({
    status,
    label: ORDER_STATUS_LABELS[status],
    count: orders.filter((order) => order.status === status).length,
  }));
}

/** نمایش خلاصه مبلغ به میلیون تومان برای کارت‌های گزارش. */
export function formatMillions(value: number): string {
  return new Intl.NumberFormat('fa-IR', { maximumFractionDigits: 1 })
    .format(Math.round(value / 1_000_000))
    .replace('٫', '.');
}
