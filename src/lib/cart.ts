import type { Brand, CartLine, Category, Database, Product } from '../types';

export type CartLineStatus = 'ok' | 'over-stock' | 'out-of-stock' | 'unavailable' | 'missing';

export interface CartDetailLine {
  productId: string;
  product: Product | null;
  brand: Brand | null;
  category: Category | null;
  requestedQty: number;
  qty: number;
  price: number;
  lineTotal: number;
  status: CartLineStatus;
}

export interface CartSummary {
  lines: CartDetailLine[];
  validLines: CartDetailLine[];
  subtotal: number;
  totalQty: number;
  blocked: boolean;
}

/**
 * محاسبه یکپارچه سبد خرید؛ در صفحه سبد و تسویه استفاده می‌شود تا مبالغ و
 * تعدادها همیشه بر اساس قیمت و موجودی نمایشی فعلی کاتالوگ محاسبه شوند.
 */
export function buildCartSummary(db: Database, cart: CartLine[]): CartSummary {
  const lines: CartDetailLine[] = cart.map((line) => {
    const product = db.products.find((p) => p.id === line.productId) ?? null;
    if (!product) {
      return {
        productId: line.productId,
        product: null,
        brand: null,
        category: null,
        requestedQty: line.qty,
        qty: 0,
        price: 0,
        lineTotal: 0,
        status: 'missing',
      };
    }
    const brand = db.brands.find((b) => b.id === product.brandId) ?? null;
    const category = db.categories.find((c) => c.id === product.categoryId) ?? null;
    const purchasable = product.active && product.price !== null && product.salesMode !== 'quote';
    if (!purchasable) {
      return {
        productId: line.productId,
        product,
        brand,
        category,
        requestedQty: line.qty,
        qty: line.qty,
        price: 0,
        lineTotal: 0,
        status: 'unavailable',
      };
    }
    if (product.stock <= 0) {
      return {
        productId: line.productId,
        product,
        brand,
        category,
        requestedQty: line.qty,
        qty: 0,
        price: product.price as number,
        lineTotal: 0,
        status: 'out-of-stock',
      };
    }
    const qty = Math.min(line.qty, product.stock);
    const price = product.price as number;
    return {
      productId: line.productId,
      product,
      brand,
      category,
      requestedQty: line.qty,
      qty,
      price,
      lineTotal: price * qty,
      status: qty < line.qty ? 'over-stock' : 'ok',
    };
  });

  const validLines = lines.filter((line) => line.status === 'ok' || line.status === 'over-stock');
  const subtotal = validLines.reduce((sum, line) => sum + line.lineTotal, 0);
  const totalQty = validLines.reduce((sum, line) => sum + line.qty, 0);
  const blocked = validLines.length === 0 || lines.some((line) => !['ok', 'over-stock'].includes(line.status));

  return { lines, validLines, subtotal, totalQty, blocked };
}

export const cartLineStatusText: Record<CartLineStatus, string> = {
  ok: '',
  'over-stock': 'تعداد انتخابی بیشتر از موجودی نمایشی فعلی است؛ تعداد به سقف موجودی محدود شد.',
  'out-of-stock': 'این محصول در حال حاضر در انبار نمایشی ناموجود است و در جمع سفارش لحاظ نمی‌شود.',
  unavailable: 'این محصول در حال حاضر با قیمت ثابت قابل خرید نیست؛ آن را حذف کنید یا از طریق استعلام اقدام کنید.',
  missing: 'این محصول دیگر در کاتالوگ نمایشی وجود ندارد و باید از سبد حذف شود.',
};
