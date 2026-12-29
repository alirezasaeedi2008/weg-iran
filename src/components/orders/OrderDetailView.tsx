import { Link } from 'react-router-dom';
import { CreditCard, MapPin, Package, ReceiptText, Truck, UserRound } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { formatNumber, formatDateTime, formatPhone } from '../../lib/format';
import type { Order } from '../../types';
import { MotorVisual } from '../visuals/MotorVisual';
import { OrderStatusBadge } from '../ui/Primitives';

export function OrderDetailView({ order }: { order: Order }) {
  const { db } = useData();
  const totalQty = order.items.reduce((sum, item) => sum + item.qty, 0);

  return (
    <div className="space-y-5">
      <div className="grid gap-4 md:grid-cols-3">
        <section className="glass-soft rounded-[26px] p-5" aria-labelledby="order-buyer">
          <h2 id="order-buyer" className="flex items-center gap-2.5 text-[12.5px] font-semibold text-navy">
            <span className="glass-inset flex h-8 w-8 items-center justify-center rounded-full text-navy">
              <UserRound className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            اطلاعات خریدار
          </h2>
          <dl className="mt-4 space-y-2.5 text-[12px] leading-6">
            <div className="flex justify-between gap-3">
              <dt className="text-muted">نام</dt>
              <dd className="font-semibold text-navy">{order.customerName}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted">نوع خریدار</dt>
              <dd className="font-medium text-ink/85">{order.buyerType === 'business' ? 'سازمانی' : 'شخصی'}</dd>
            </div>
            {order.companyName ? (
              <div className="flex justify-between gap-3">
                <dt className="shrink-0 text-muted">شرکت</dt>
                <dd className="text-left font-medium text-ink/85">{order.companyName}</dd>
              </div>
            ) : null}
            <div className="flex justify-between gap-3">
              <dt className="text-muted">تلفن</dt>
              <dd className="font-medium text-ink/85">{formatPhone(order.phone)}</dd>
            </div>
            {order.email ? (
              <div className="flex justify-between gap-3">
                <dt className="shrink-0 text-muted">ایمیل</dt>
                <dd className="truncate text-left font-medium text-ink/85" dir="ltr">{order.email}</dd>
              </div>
            ) : null}
          </dl>
        </section>

        <section className="glass-soft rounded-[26px] p-5" aria-labelledby="order-shipping">
          <h2 id="order-shipping" className="flex items-center gap-2.5 text-[12.5px] font-semibold text-navy">
            <span className="glass-inset flex h-8 w-8 items-center justify-center rounded-full text-navy">
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            نشانی و روش ارسال
          </h2>
          <p className="mt-4 text-[12px] leading-7 text-ink/80">
            {order.province}، {order.city}
            <br />
            {order.address}
            <br />
            کد پستی: <span className="font-mono text-[11px]" dir="ltr">{order.postalCode}</span>
          </p>
          <p className="mt-3.5 flex items-start gap-2.5 rounded-[18px] border border-white/50 bg-white/30 px-3.5 py-3 text-[11px] leading-5 text-muted">
            <Truck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-navy/45" aria-hidden="true" />
            <span>
              {order.shippingTitle} —{' '}
              {order.shippingCost === 0 ? 'رایگان (نمایشی)' : `${formatNumber(order.shippingCost)} تومان (نمایشی)`}
            </span>
          </p>
        </section>

        <section className="glass-soft rounded-[26px] p-5" aria-labelledby="order-meta">
          <h2 id="order-meta" className="flex items-center gap-2.5 text-[12.5px] font-semibold text-navy">
            <span className="glass-inset flex h-8 w-8 items-center justify-center rounded-full text-navy">
              <ReceiptText className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            اطلاعات سفارش
          </h2>
          <dl className="mt-4 space-y-2.5 text-[12px] leading-6">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted">کد سفارش</dt>
              <dd className="font-mono text-[11px] font-bold text-navy" dir="ltr">{order.code}</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted">کد پیگیری نمایشی</dt>
              <dd className="font-mono text-[11px] font-semibold text-navy" dir="ltr">{order.trackingCode}</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted">تاریخ ثبت</dt>
              <dd className="font-medium text-ink/85">{formatDateTime(order.createdAt)}</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted">وضعیت</dt>
              <dd><OrderStatusBadge status={order.status} /></dd>
            </div>
            <div className="flex items-start gap-2 border-t border-navy/[0.06] pt-3 text-[10.5px] leading-5 text-muted">
              <CreditCard className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              پرداخت آنلاین انجام نشده است؛ هماهنگی پرداخت در مرحله بعد و به‌صورت نمایشی انجام می‌شود.
            </div>
          </dl>
        </section>
      </div>

      <section className="glass overflow-hidden rounded-[28px] p-2 sm:p-3" aria-labelledby="order-items">
        <div className="flex flex-wrap items-center justify-between gap-2 px-3 pb-2 pt-3 sm:px-4">
          <h2 id="order-items" className="flex items-center gap-2 text-[13.5px] font-black text-navy">
            <Package className="h-4 w-4 text-navy/50" aria-hidden="true" />
            اقلام سفارش
          </h2>
          <span className="text-[10.5px] text-muted">
            {formatNumber(order.items.length)} ردیف · {formatNumber(totalQty)} عدد
          </span>
        </div>
        <ul className="divide-y divide-navy/[0.05]">
          {order.items.map((item) => {
            const product = db.products.find((p) => p.id === item.productId);
            const brand = product ? db.brands.find((b) => b.id === product.brandId) : undefined;
            return (
              <li key={`${item.productId}-${item.model}`} className="flex items-center gap-3 px-3 py-4 sm:px-4">
                <span className="glass-stage flex h-16 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl p-1.5">
                  <MotorVisual
                    categorySlug={item.categorySlug}
                    brandSlug={brand?.slug}
                    model={item.model}
                    brandName={item.brandName}
                    className="h-full w-full"
                  />
                </span>
                <div className="min-w-0 flex-1">
                  {product ? (
                    <Link to={`/products/${product.slug}`} className="line-clamp-2 text-[12.5px] font-semibold leading-6 text-navy transition-colors hover:text-navy-700">
                      {item.name}
                    </Link>
                  ) : (
                    <p className="line-clamp-2 text-[12.5px] font-semibold leading-6 text-navy">{item.name}</p>
                  )}
                  <p className="mt-0.5 text-[10.5px] text-muted">
                    {item.brandName} · <span className="font-mono" dir="ltr">{item.model}</span>
                  </p>
                  <p className="mt-1 text-[10.5px] text-muted">
                    {formatNumber(item.qty)} عدد × {formatNumber(item.unitPrice)} تومان
                  </p>
                </div>
                <div className="shrink-0 text-left">
                  <p className="text-[13px] font-black text-navy">{formatNumber(item.lineTotal)}</p>
                  <p className="text-[9.5px] text-muted">تومان (نمایشی)</p>
                </div>
              </li>
            );
          })}
        </ul>
        <div className="mx-2 mt-1 space-y-3 border-t border-navy/[0.06] px-2 py-4 sm:mx-3 sm:px-4">
          <div className="flex items-center justify-between gap-2 text-[12px]">
            <span className="text-muted">جمع کالاها</span>
            <span className="font-semibold text-navy">{formatNumber(order.subtotal)} تومان</span>
          </div>
          <div className="flex items-center justify-between gap-2 text-[12px]">
            <span className="text-muted">هزینه ارسال</span>
            <span className="font-semibold text-navy">
              {order.shippingCost === 0 ? 'رایگان (نمایشی)' : `${formatNumber(order.shippingCost)} تومان`}
            </span>
          </div>
          <div className="flex items-baseline justify-between gap-2 border-t border-navy/[0.06] pt-3.5">
            <span className="text-[12.5px] font-semibold text-navy">مبلغ کل سفارش (نمایشی)</span>
            <span className="text-left">
              <span className="text-[22px] font-black text-navy">{formatNumber(order.total)}</span>
              <span className="ms-1 text-[10.5px] font-medium text-muted">تومان</span>
            </span>
          </div>
        </div>
      </section>

      {order.note ? (
        <section className="rounded-[22px] border border-white/55 bg-white/35 px-4 py-3.5 text-[12px] leading-7 text-muted backdrop-blur-xl">
          <strong className="font-semibold text-navy">توضیحات سفارش: </strong>
          {order.note}
        </section>
      ) : null}

      <p className="rounded-[20px] border border-warning-100/80 bg-warning-50/75 px-4 py-3 text-[10.5px] leading-6 text-warning-700">
        این سفارش و همه مبالغ آن نمایشی است. داده‌ها در حافظه همین مرورگر ذخیره شده‌اند و سفارش واقعی محسوب نمی‌شوند.
      </p>
    </div>
  );
}
