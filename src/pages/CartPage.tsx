import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, FileText, Info, ShoppingCart, Trash2, Truck } from 'lucide-react';
import { useData } from '../context/DataContext';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';
import { buildCartSummary, cartLineStatusText } from '../lib/cart';
import { cn } from '../lib/cn';
import { formatNumber } from '../lib/format';
import { Breadcrumbs, EmptyState, QuantityStepper } from '../components/ui/Primitives';
import { Modal } from '../components/ui/Modal';
import { MotorVisual } from '../components/visuals/MotorVisual';

export default function CartPage() {
  const { db } = useData();
  const { cart, updateCartQty, removeFromCart, clearCart } = useStore();
  const toast = useToast();
  const [clearOpen, setClearOpen] = useState(false);

  const summary = buildCartSummary(db, cart);
  const hasItems = summary.lines.length > 0;

  const handleQtyChange = (productId: string, nextQty: number, maxStock: number) => {
    updateCartQty(productId, nextQty, maxStock);
    if (nextQty > maxStock) toast.warning(`تعداد به سقف موجودی نمایشی (${formatNumber(maxStock)} عدد) محدود شد.`);
  };

  const handleRemove = (productId: string, name?: string) => {
    removeFromCart(productId);
    toast.info(name ? `«${name}» از سبد خرید حذف شد.` : 'ردیف نامعتبر از سبد خرید حذف شد.');
  };

  return (
    <div className="container-page py-7 lg:py-9">
      <Breadcrumbs items={[{ label: 'سبد خرید' }]} />

      <div className="max-w-2xl">
        <span className="section-eyebrow">مرور انتخاب‌ها</span>
        <h1 className="page-title">سبد خرید</h1>
        <p className="page-lead mt-2.5">
          تعداد اقلام را بررسی کنید. قیمت‌ها و موجودی بر اساس داده‌های نمایشی کاتالوگ محاسبه می‌شود.
        </p>
      </div>

      {!hasItems ? (
        <div className="mt-7">
          <EmptyState
            icon={<ShoppingCart className="h-6 w-6" aria-hidden="true" />}
            title="سبد خرید شما خالی است"
            description="از کاتالوگ محصولات، الکتروموتور یا گیربکس موردنیاز خود را انتخاب کنید. برای محصولات استعلامی نیز می‌توانید درخواست قیمت ثبت کنید."
            action={
              <div className="flex flex-col gap-2 sm:flex-row">
                <Link to="/products" className="btn btn-accent">
                  مشاهده محصولات
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link to="/quote" className="btn btn-outline">
                  <FileText className="h-4 w-4" aria-hidden="true" />
                  درخواست استعلام قیمت
                </Link>
              </div>
            }
          />
        </div>
      ) : (
        <div className="mt-7 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_356px] xl:gap-8">
          <section aria-label="اقلام سبد خرید" className="space-y-4">
            <div className="glass overflow-hidden rounded-[30px] p-2 sm:p-3">
              <div className="flex items-center justify-between gap-2 px-3 pb-2 pt-3 sm:px-4">
                <h2 className="text-[14px] font-black text-navy">
                  اقلام سبد <span className="ms-1 text-[11.5px] font-normal text-muted">({formatNumber(summary.lines.length)} ردیف)</span>
                </h2>
                <button
                  type="button"
                  onClick={() => setClearOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[11px] font-medium text-danger-600 transition-colors hover:bg-danger-50"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  خالی کردن سبد
                </button>
              </div>

              <ul className="divide-y divide-navy/[0.05]">
                {summary.lines.map((line) => {
                  const product = line.product;
                  const isValid = line.status === 'ok' || line.status === 'over-stock';
                  return (
                    <li key={line.productId} className="flex gap-3 p-3 sm:gap-4 sm:p-4">
                      {product ? (
                        <Link
                          to={`/products/${product.slug}`}
                          className="glass-stage relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-[20px] p-2 sm:h-28 sm:w-32"
                          aria-label={`مشاهده ${product.name}`}
                        >
                          <MotorVisual
                            categorySlug={line.category?.slug}
                            brandSlug={line.brand?.slug}
                            model={product.model}
                            brandName={line.brand?.englishName}
                            className="h-full w-full"
                          />
                        </Link>
                      ) : (
                        <div className="glass-inset flex h-24 w-24 shrink-0 items-center justify-center rounded-[20px] text-muted sm:h-28 sm:w-32">
                          <ShoppingCart className="h-6 w-6" aria-hidden="true" />
                        </div>
                      )}

                      <div className="flex min-w-0 flex-1 flex-col">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            {product ? (
                              <>
                                <p className="text-[10.5px] text-muted">
                                  <span className="font-semibold text-navy/70">{line.brand?.name}</span>
                                  <span className="mx-1.5 text-navy/20" aria-hidden="true">·</span>
                                  {line.category?.name}
                                </p>
                                <h3 className="mt-1 line-clamp-2 text-[13.5px] font-bold leading-6 text-navy">
                                  <Link to={`/products/${product.slug}`} className="transition-colors hover:text-navy-700">
                                    {product.name}
                                  </Link>
                                </h3>
                                <p className="mt-1 text-[11px] text-muted">
                                  مدل: <span className="font-mono" dir="ltr">{product.model}</span>
                                  <span className="mx-1.5 text-navy/15" aria-hidden="true">|</span>
                                  قیمت واحد نمایشی: <strong className="font-semibold text-ink/80">{formatNumber(line.price)} تومان</strong>
                                </p>
                              </>
                            ) : (
                              <h3 className="text-[13.5px] font-bold text-navy">محصول حذف‌شده از کاتالوگ</h3>
                            )}
                          </div>

                          <div className="hidden shrink-0 text-left sm:block">
                            <p className="text-[10px] text-muted">جمع این ردیف</p>
                            <p className={cn('mt-1 text-[15px] font-black', isValid ? 'text-navy' : 'text-muted line-through')}>
                              {formatNumber(line.lineTotal)}{' '}
                              <span className="text-[10px] font-medium text-muted">تومان</span>
                            </p>
                          </div>
                        </div>

                        {line.status !== 'ok' ? (
                          <p
                            className={cn(
                              'mt-2.5 rounded-xl px-3 py-2 text-[10.5px] leading-5',
                              isValid ? 'bg-warning-50/85 text-warning-700' : 'bg-danger-50/85 text-danger-700',
                            )}
                          >
                            {cartLineStatusText[line.status]}
                          </p>
                        ) : null}

                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            {isValid && product ? (
                              <QuantityStepper
                                value={line.qty}
                                min={1}
                                max={product.stock}
                                size="sm"
                                onChange={(value) => handleQtyChange(product.id, value, product.stock)}
                                label={`تعداد ${product.name}`}
                              />
                            ) : null}
                            <button
                              type="button"
                              onClick={() => handleRemove(line.productId, product?.name)}
                              className="inline-flex h-9 items-center gap-1.5 rounded-full px-2.5 text-[11px] font-medium text-danger-600 transition-colors hover:bg-danger-50"
                              aria-label={product ? `حذف ${product.name} از سبد` : 'حذف ردیف از سبد'}
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              حذف
                            </button>
                          </div>
                          <div className="text-left sm:hidden">
                            <span className="text-[14px] font-black text-navy">{formatNumber(line.lineTotal)}</span>
                            <span className="ms-1 text-[10px] text-muted">تومان</span>
                          </div>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 px-1">
              <Link to="/products" className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-[12px] font-medium text-navy transition-colors hover:bg-white/55">
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
                ادامه خرید از کاتالوگ
              </Link>
              <Link to="/quote" className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-[12px] font-medium text-muted transition-colors hover:bg-white/55 hover:text-navy">
                <FileText className="h-4 w-4" aria-hidden="true" />
                نیاز به استعلام سازمانی دارید؟
              </Link>
            </div>
          </section>

          <aside aria-label="خلاصه سفارش">
            <div className="glass overflow-hidden rounded-[30px] p-5 sm:p-6 lg:sticky lg:top-[96px]">
              <h2 className="text-[17px] font-black text-navy">خلاصه سفارش</h2>
              <p className="mt-1 text-[10.5px] text-muted/80">مبالغ نمایشی — بدون پرداخت واقعی</p>

              <div className="mt-5 space-y-3.5">
                <div className="flex items-center justify-between gap-2 text-[12.5px]">
                  <span className="text-muted">تعداد کل اقلام</span>
                  <span className="font-semibold text-navy">{formatNumber(summary.totalQty)} عدد</span>
                </div>
                <div className="flex items-center justify-between gap-2 text-[12.5px]">
                  <span className="text-muted">جمع کالاها</span>
                  <span className="font-semibold text-navy">{formatNumber(summary.subtotal)} تومان</span>
                </div>
                <div className="flex items-center justify-between gap-2 text-[12.5px]">
                  <span className="flex items-center gap-1.5 text-muted">
                    <Truck className="h-3.5 w-3.5 text-navy/35" aria-hidden="true" />
                    هزینه ارسال
                  </span>
                  <span className="text-[11px] text-muted">در مرحله تسویه</span>
                </div>
                <div className="flex items-baseline justify-between gap-2 border-t border-navy/[0.06] pt-4">
                  <span className="text-[13px] font-semibold text-navy">جمع تقریبی</span>
                  <span className="text-left">
                    <span className="text-[22px] font-black text-navy">{formatNumber(summary.subtotal)}</span>
                    <span className="ms-1 text-[10.5px] font-medium text-muted">تومان</span>
                  </span>
                </div>

                {summary.blocked ? (
                  <p className="rounded-2xl bg-warning-50/85 px-3.5 py-2.5 text-[11px] leading-5 text-warning-700">
                    برای ادامه، ردیف‌های نامعتبر یا ناموجود را از سبد حذف کنید.
                  </p>
                ) : null}

                {summary.blocked ? (
                  <button type="button" disabled className="btn btn-accent btn-lg w-full">
                    ادامه فرایند خرید
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                ) : (
                  <Link to="/checkout" className="btn btn-accent btn-lg w-full">
                    ادامه فرایند خرید
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  </Link>
                )}

                <p className="flex items-start gap-2 rounded-[18px] border border-white/50 bg-white/30 px-3.5 py-3 text-[10.5px] leading-5 text-muted">
                  <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-navy/40" aria-hidden="true" />
                  این یک فرایند خرید نمایشی است؛ پرداخت آنلاین انجام نمی‌شود و سفارش پس از ثبت در حساب کاربری قابل پیگیری است.
                </p>
              </div>
            </div>
          </aside>
        </div>
      )}

      <Modal
        open={clearOpen}
        onClose={() => setClearOpen(false)}
        title="خالی کردن سبد خرید"
        size="sm"
        footer={
          <>
            <button type="button" onClick={() => setClearOpen(false)} className="btn btn-outline btn-sm">انصراف</button>
            <button
              type="button"
              onClick={() => {
                clearCart();
                setClearOpen(false);
                toast.info('سبد خرید خالی شد.');
              }}
              className="btn btn-danger btn-sm"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              خالی کردن سبد
            </button>
          </>
        }
      >
        <p className="text-[13px] leading-7 text-muted">
          تمام اقلام از سبد خرید حذف می‌شوند. این عملیات فقط روی همین مرورگر اعمال می‌شود و قابل بازگشت نیست.
        </p>
      </Modal>
    </div>
  );
}
