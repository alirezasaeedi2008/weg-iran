import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, GitCompareArrows, Info, Plus, Trash2, X } from 'lucide-react';
import { useData } from '../context/DataContext';
import { MAX_COMPARE, useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';
import { cn } from '../lib/cn';
import { formatNumber, formatPower, phaseLabels, salesModeLabels } from '../lib/format';
import type { Product } from '../types';
import { canBuyProduct, canQuoteProduct, ProductCard, salesModeBadge } from '../components/products/ProductCard';
import { Breadcrumbs, EmptyState, StockBadge } from '../components/ui/Primitives';
import { MotorVisual } from '../components/visuals/MotorVisual';

interface CompareRow {
  label: string;
  value: (product: Product, brandName: string, categoryName: string) => string;
  mono?: boolean;
  tone?: 'normal' | 'price' | 'accent';
}

const compareRows: CompareRow[] = [
  { label: 'قیمت نمایشی', value: (p) => (p.price !== null && p.salesMode !== 'quote' ? `${formatNumber(p.price)} تومان` : 'استعلامی'), tone: 'price' },
  { label: 'وضعیت موجودی', value: (p) => (p.stock > 0 ? `موجود (نمایشی)${p.stock <= 3 ? ` — ${formatNumber(p.stock)} عدد` : ''}` : p.salesMode === 'quote' ? 'استعلامی' : 'ناموجود') },
  { label: 'حالت فروش', value: (p) => salesModeLabels[p.salesMode], tone: 'accent' },
  { label: 'برند', value: (_p, brandName) => brandName },
  { label: 'مدل', value: (p) => p.model, mono: true },
  { label: 'کد کالا (SKU)', value: (p) => p.sku, mono: true },
  { label: 'دسته‌بندی', value: (_p, _b, categoryName) => categoryName },
  { label: 'توان', value: (p) => formatPower(p.powerKw, p.powerHp) },
  { label: 'دور نامی', value: (p) => `${formatNumber(p.rpm)} دور بر دقیقه` },
  { label: 'ولتاژ', value: (p) => `${formatNumber(p.voltage)} ولت` },
  { label: 'نوع فاز', value: (p) => phaseLabels[p.phase] },
  { label: 'سطح حفاظت IP', value: (p) => p.ipRating, mono: true },
  { label: 'کلاس راندمان', value: (p) => p.efficiencyClass, mono: true },
  { label: 'نوع نصب', value: (p) => p.mounting, mono: true },
  { label: 'گارانتی نمایشی', value: (p) => `${formatNumber(p.warrantyMonths)} ماه` },
];

export default function ComparePage() {
  const { db } = useData();
  const { compare, toggleCompare, removeFromCompare, clearCompare } = useStore();
  const toast = useToast();

  const products = useMemo(
    () =>
      compare
        .map((id) => db.products.find((p) => p.id === id && p.active))
        .filter((p): p is Product => Boolean(p)),
    [compare, db.products],
  );

  const comparedIds = new Set(products.map((p) => p.id));
  const candidates = db.products
    .filter((p) => p.active && !comparedIds.has(p.id))
    .sort((a, b) => b.popularity - a.popularity);
  const atLimit = products.length >= MAX_COMPARE;

  const suggested = db.products
    .filter((p) => p.active && p.featured)
    .sort((a, b) => b.popularity - a.popularity)
    .slice(0, 4);

  const handleAdd = (productId: string) => {
    if (!productId) return;
    const result = toggleCompare(productId);
    if (result === 'added') toast.success('محصول به جدول مقایسه اضافه شد.');
    else if (result === 'limit') toast.warning('حداکثر ۴ محصول را می‌توانید هم‌زمان مقایسه کنید.');
  };

  return (
    <div className="container-page py-7 lg:py-9">
      <Breadcrumbs items={[{ label: 'مقایسه محصولات' }]} />

      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <span className="section-eyebrow">مقایسه فنی</span>
          <h1 className="page-title">مقایسه محصولات</h1>
          <p className="page-lead mt-2.5">
            حداکثر {formatNumber(MAX_COMPARE)} محصول را از نظر مشخصات فنی، قیمت نمایشی و موجودی کنار هم بررسی کنید.
          </p>
        </div>
        {products.length > 0 ? (
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <label htmlFor="compare-add" className="sr-only">افزودن محصول به مقایسه</label>
            <select
              id="compare-add"
              value=""
              disabled={atLimit || candidates.length === 0}
              onChange={(event) => handleAdd(event.target.value)}
              className="select h-11 text-[12px] sm:w-64"
            >
              <option value="">{atLimit ? 'حداکثر ۴ محصول انتخاب شده است' : 'افزودن محصول به مقایسه…'}</option>
              {candidates.map((product) => (
                <option key={product.id} value={product.id}>{product.name}</option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => {
                clearCompare();
                toast.info('جدول مقایسه پاک شد.');
              }}
              className="btn btn-ghost h-11 px-4 text-[12px] text-danger-600 hover:bg-danger-50"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              پاک کردن مقایسه
            </button>
          </div>
        ) : null}
      </div>

      {products.length === 0 ? (
        <>
          <div className="mt-7">
            <EmptyState
              icon={<GitCompareArrows className="h-6 w-6" aria-hidden="true" />}
              title="هنوز محصولی برای مقایسه انتخاب نکرده‌اید"
              description="از کارت هر محصول دکمه مقایسه را بزنید یا یکی از محصولات پیشنهادی زیر را اضافه کنید. حداکثر ۴ محصول قابل مقایسه است."
              action={
                <Link to="/products" className="btn btn-accent">
                  مرور کاتالوگ محصولات
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              }
            />
          </div>

          {suggested.length > 0 ? (
            <section className="mt-10" aria-labelledby="compare-suggested">
              <div className="mb-5">
                <span className="section-eyebrow">شروع سریع</span>
                <h2 id="compare-suggested" className="text-[20px] font-black text-navy sm:text-[24px]">محصولات پیشنهادی برای مقایسه</h2>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:gap-5">
                {suggested.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </section>
          ) : null}
        </>
      ) : (
        <>
          <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p className="inline-flex items-start gap-2 text-[11.5px] leading-6 text-muted/85">
              <Info className="mt-1 h-3.5 w-3.5 shrink-0 text-accent-600" aria-hidden="true" />
              قیمت‌ها، موجودی و مشخصات فنی نمایشی است؛ ردیف‌های متفاوت با نقطه نارنجی مشخص شده‌اند.
            </p>
            <span className="badge shrink-0 self-start bg-white/55 px-3 py-1.5 text-[11px] text-navy backdrop-blur-xl sm:self-auto">
              {formatNumber(products.length)} از {formatNumber(MAX_COMPARE)} محصول
            </span>
          </div>

          <p className="mt-3 text-[11px] text-muted lg:hidden">برای مشاهده کامل جدول، آن را افقی بکشید؛ ستون ویژگی‌ها ثابت می‌ماند.</p>

          <div className="glass mt-3 overflow-hidden rounded-[28px]">
            <div className="table-wrap">
              <table className="w-full min-w-[800px] border-collapse text-right text-sm">
                <caption className="sr-only">جدول مقایسه محصولات انتخاب‌شده (داده نمایشی)</caption>
                <thead>
                  <tr>
                    <th scope="col" className="sticky right-0 z-20 w-[128px] min-w-[128px] border-b border-navy/[0.06] bg-white/85 px-4 py-4 align-bottom text-[11.5px] font-semibold text-muted backdrop-blur-xl">
                      ویژگی‌ها
                    </th>
                    {products.map((product) => {
                      const brand = db.brands.find((b) => b.id === product.brandId);
                      const category = db.categories.find((c) => c.id === product.categoryId);
                      const modeBadge = salesModeBadge(product.salesMode);
                      return (
                        <th key={product.id} scope="col" className="min-w-[205px] border-b border-navy/[0.06] border-s border-navy/[0.05] bg-white/20 p-3.5 align-top font-normal">
                          <div className="relative">
                            <button
                              type="button"
                              onClick={() => {
                                removeFromCompare(product.id);
                                toast.info('محصول از جدول مقایسه حذف شد.');
                              }}
                              className="absolute left-0 top-0 z-10 inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/65 bg-white/60 text-navy/60 backdrop-blur-xl transition-colors hover:bg-white hover:text-danger-600"
                              aria-label={`حذف ${product.name} از مقایسه`}
                            >
                              <X className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            <Link
                              to={`/products/${product.slug}`}
                              className="glass-stage mx-auto block h-28 w-full max-w-[170px] rounded-[20px] p-3"
                              aria-label={`مشاهده ${product.name}`}
                            >
                              <MotorVisual
                                categorySlug={category?.slug}
                                brandSlug={brand?.slug}
                                model={product.model}
                                brandName={brand?.englishName}
                                className="h-full w-full"
                              />
                            </Link>
                            <div className="mt-3 flex justify-center">
                              <span className={cn('badge', modeBadge.className)}>{modeBadge.label}</span>
                            </div>
                            <Link
                              to={`/products/${product.slug}`}
                              className="mt-2 line-clamp-2 block min-h-[2.7rem] text-center text-[12.5px] font-bold leading-6 text-navy transition-colors hover:text-navy-700"
                            >
                              {product.name}
                            </Link>
                            <p className="mt-1 text-center text-[10.5px] text-muted">{brand?.name}</p>
                          </div>
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody>
                  {compareRows.map((row) => {
                    const values = products.map((product) => {
                      const brandName = db.brands.find((b) => b.id === product.brandId)?.name ?? '—';
                      const categoryName = db.categories.find((c) => c.id === product.categoryId)?.name ?? '—';
                      return row.value(product, brandName, categoryName);
                    });
                    const differs = new Set(values).size > 1;
                    return (
                      <tr key={row.label}>
                        <th scope="row" className="sticky right-0 z-10 border-b border-navy/[0.05] bg-white/85 px-4 py-3.5 text-[11.5px] font-medium text-muted backdrop-blur-xl">
                          <span className="flex items-center gap-1.5">
                            {row.label}
                            {differs ? <span className="h-1.5 w-1.5 rounded-full bg-accent" title="این ویژگی بین محصولات متفاوت است" aria-hidden="true" /> : null}
                          </span>
                        </th>
                        {products.map((product, index) => {
                          const value = values[index];
                          return (
                            <td
                              key={`${row.label}-${product.id}`}
                              className={cn(
                                'border-b border-navy/[0.05] border-s border-navy/[0.04] px-4 py-3.5 align-middle text-[12px]',
                                differs ? 'bg-accent/[0.035]' : 'bg-white/15',
                                row.tone === 'price' && 'font-bold text-navy',
                                row.tone === 'accent' && 'font-semibold text-accent-700',
                                !row.tone && 'font-medium text-ink/85',
                                row.mono && 'font-mono text-[11px]',
                              )}
                              dir={row.mono ? 'ltr' : undefined}
                            >
                              {row.label === 'وضعیت موجودی' ? (
                                <StockBadge stock={product.stock} showCount={false} />
                              ) : row.label === 'قیمت نمایشی' && value === 'استعلامی' ? (
                                <span className="font-semibold text-accent-700">استعلامی</span>
                              ) : row.label === 'قیمت نمایشی' ? (
                                <>
                                  {value.replace(' تومان', '')}
                                  <span className="ms-1 text-[10px] font-medium text-muted">تومان</span>
                                </>
                              ) : (
                                value
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}

                  <tr>
                    <th scope="row" className="sticky right-0 z-10 bg-white/85 px-4 py-4 text-[11.5px] font-medium text-muted backdrop-blur-xl">
                      اقدام‌ها
                    </th>
                    {products.map((product) => (
                      <td key={`actions-${product.id}`} className="border-s border-navy/[0.04] bg-white/15 px-4 py-4 align-middle">
                        <div className="flex flex-col gap-2">
                          <Link to={`/products/${product.slug}`} className="btn btn-navy btn-sm w-full">
                            مشاهده جزئیات
                          </Link>
                          {canBuyProduct(product) ? (
                            <span className="text-center text-[10px] leading-5 text-muted">
                              {product.stock > 0 ? 'قابل افزودن به سبد خرید (نمایشی)' : 'ناموجود در انبار نمایشی'}
                            </span>
                          ) : canQuoteProduct(product) ? (
                            <span className="text-center text-[10px] leading-5 text-muted">ثبت درخواست استعلام قیمت</span>
                          ) : null}
                        </div>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {products.length < MAX_COMPARE ? (
            <div className="glass-soft mt-4 flex flex-col items-start justify-between gap-3 rounded-[24px] px-5 py-4 sm:flex-row sm:items-center">
              <p className="flex items-center gap-2 text-[12px] text-muted">
                <Plus className="h-4 w-4 text-accent-600" aria-hidden="true" />
                می‌توانید {formatNumber(MAX_COMPARE - products.length)} محصول دیگر به این جدول اضافه کنید.
              </p>
              <Link to="/products" className="btn btn-outline btn-sm">
                انتخاب از کاتالوگ
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
