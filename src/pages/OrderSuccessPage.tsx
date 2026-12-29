import { Link, useParams } from 'react-router-dom';
import { ArrowRight, Check, CheckCircle2, FileText, Package, ShoppingBag } from 'lucide-react';
import { useData } from '../context/DataContext';
import { cn } from '../lib/cn';
import { formatNumber } from '../lib/format';
import type { OrderStatus } from '../types';
import { OrderDetailView } from '../components/orders/OrderDetailView';
import { Breadcrumbs, EmptyState, OrderStatusBadge } from '../components/ui/Primitives';

const progressSteps = ['ثبت سفارش', 'بررسی و تأیید', 'آماده‌سازی و ارسال', 'تحویل به خریدار'];

function progressIndex(status: OrderStatus): number {
  switch (status) {
    case 'pending':
      return 0;
    case 'confirmed':
    case 'processing':
      return 1;
    case 'shipped':
      return 2;
    case 'delivered':
      return 3;
    case 'cancelled':
      return -1;
  }
}

export default function OrderSuccessPage() {
  const { orderId } = useParams<{ orderId: string }>();
  const { db } = useData();
  const order = db.orders.find((o) => o.id === orderId || o.code === orderId);

  if (!order) {
    return (
      <div className="container-page py-10">
        <Breadcrumbs items={[{ label: 'سبد خرید', to: '/cart' }, { label: 'تأیید سفارش' }]} />
        <EmptyState
          icon={<ShoppingBag className="h-6 w-6" aria-hidden="true" />}
          title="سفارش موردنظر پیدا نشد"
          description="ممکن است سفارش حذف شده باشد یا داده‌های مرورگر پاک شده باشند."
          action={<Link to="/account/orders" className="btn btn-accent">مشاهده سفارش‌های من</Link>}
        />
      </div>
    );
  }

  const currentStep = progressIndex(order.status);
  const isCancelled = order.status === 'cancelled';

  return (
    <div className="container-page py-7 lg:py-9">
      <Breadcrumbs items={[{ label: 'سبد خرید', to: '/cart' }, { label: 'تأیید سفارش' }]} />

      <section className="glass relative overflow-hidden rounded-[32px] p-6 sm:p-8">
        <div className="absolute -right-20 -top-24 h-64 w-64 rounded-full bg-[#BFEBD5]/55 blur-[80px]" aria-hidden="true" />
        <div className="relative flex flex-col gap-7 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-success-50 text-success-600 shadow-card ring-1 ring-white/70">
              <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
            </span>
            <div>
              <span className="inline-flex items-center gap-2 text-[11.5px] font-medium text-muted">
                <span className="h-1.5 w-1.5 rounded-full bg-success-500" aria-hidden="true" />
                فرایند تسویه نمایشی
              </span>
              <h1 className="mt-2.5 text-balance text-[25px] font-black leading-[1.55] text-navy sm:text-[32px] sm:leading-[1.5]">
                سفارش نمایشی شما با موفقیت ثبت شد
              </h1>
              <p className="mt-3 max-w-2xl text-[13px] leading-8 text-muted">
                جزئیات سفارش در همین مرورگر ذخیره شد. هیچ پرداخت آنلاینی انجام نشده و هماهنگی بعدی به‌صورت نمایشی است. وضعیت سفارش را می‌توانید از حساب کاربری پیگیری کنید.
              </p>
            </div>
          </div>
          <div className="glass-inset flex shrink-0 flex-col gap-3.5 rounded-[24px] p-5 sm:min-w-[250px]">
            <div>
              <p className="text-[10px] text-muted">کد سفارش</p>
              <p className="mt-1 font-mono text-[19px] font-black text-navy" dir="ltr">{order.code}</p>
            </div>
            <div className="border-t border-white/55 pt-3">
              <p className="text-[10px] text-muted">کد پیگیری نمایشی</p>
              <p className="mt-1 font-mono text-[13px] font-bold text-accent-700" dir="ltr">{order.trackingCode}</p>
            </div>
            <div className="flex items-center justify-between gap-2 border-t border-white/55 pt-3">
              <span className="text-[10.5px] text-muted">وضعیت فعلی</span>
              <OrderStatusBadge status={order.status} />
            </div>
          </div>
        </div>
      </section>

      <section className="glass-soft mt-5 rounded-[28px] p-5 sm:p-6" aria-label="مراحل انجام سفارش">
        {isCancelled ? (
          <p className="rounded-[18px] bg-danger-50/85 px-4 py-3 text-[12px] leading-6 text-danger-700">
            این سفارش نمایشی لغو شده است. برای ثبت سفارش جدید می‌توانید از کاتالوگ محصولات اقدام کنید.
          </p>
        ) : (
          <ol className="grid gap-4 sm:grid-cols-4">
            {progressSteps.map((label, index) => {
              const done = index <= currentStep;
              const current = index === currentStep;
              return (
                <li key={label} className="flex items-center gap-3 sm:flex-col sm:items-start sm:gap-2.5">
                  <div className="flex w-full items-center gap-3">
                    <span
                      className={cn(
                        'flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold transition-colors',
                        done ? 'bg-success-50 text-success-700 ring-1 ring-success-500/25' : 'glass-inset text-muted',
                        current && 'bg-accent text-navy ring-2 ring-accent/30 ring-offset-2 ring-offset-white/40',
                      )}
                    >
                      {done && !current ? <Check className="h-4 w-4" aria-hidden="true" /> : formatNumber(index + 1)}
                    </span>
                    {index < progressSteps.length - 1 ? (
                      <span className={cn('hidden h-px flex-1 sm:block', index < currentStep ? 'bg-success-500/40' : 'bg-navy/[0.07]')} aria-hidden="true" />
                    ) : null}
                  </div>
                  <span className={cn('text-[11.5px] font-semibold sm:mt-0.5', done ? 'text-navy' : 'text-muted')}>{label}</span>
                </li>
              );
            })}
          </ol>
        )}
      </section>

      <div className="mt-5">
        <OrderDetailView order={order} />
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <Link to={`/account/orders/${order.id}`} className="btn btn-navy">
            <Package className="h-4 w-4" aria-hidden="true" />
            پیگیری در حساب کاربری
          </Link>
          <Link to="/products" className="btn btn-outline">
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
            ادامه خرید
          </Link>
          <Link to="/quote" className="btn btn-ghost text-[12px]">
            <FileText className="h-4 w-4" aria-hidden="true" />
            ثبت استعلام قیمت
          </Link>
        </div>
        <p className="text-[10.5px] text-muted/75">شناسه داخلی سفارش: <span className="font-mono" dir="ltr">{order.id}</span></p>
      </div>
    </div>
  );
}
