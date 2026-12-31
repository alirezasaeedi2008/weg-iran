import { Link, useParams } from 'react-router-dom';
import { ArrowRight, Package } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { formatDate, formatNumber } from '../../lib/format';
import { normalizePhone } from '../../lib/validation';
import { OrderDetailView } from '../../components/orders/OrderDetailView';
import { Breadcrumbs, EmptyState, OrderStatusBadge } from '../../components/ui/Primitives';

export function AccountOrders() {
  const { db } = useData();
  const { phone } = useAuth();
  const currentPhone = normalizePhone(phone ?? '');
  const orders = db.orders
    .filter((o) => normalizePhone(o.phone) === currentPhone)
    .slice()
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-[21px] font-black text-navy sm:text-[24px]">سفارش‌های من</h2>
          <p className="mt-1.5 text-[12px] leading-6 text-muted">سفارش‌های نمایشی ثبت‌شده و جزئیات هر سفارش.</p>
        </div>
        {orders.length > 0 ? (
          <Link to="/products" className="inline-flex items-center gap-1.5 self-start rounded-full px-3 py-2 text-[12px] font-semibold text-navy transition-colors hover:bg-white/55 sm:self-auto">
            مشاهده کاتالوگ
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        ) : null}
      </div>

      {orders.length === 0 ? (
        <div className="mt-5">
          <EmptyState
            icon={<Package className="h-6 w-6" aria-hidden="true" />}
            title="هنوز سفارشی ثبت نکرده‌اید"
            description="سفارش‌های ثبت‌شده با شماره موبایل شما در این بخش نمایش داده می‌شوند."
            action={<Link to="/products" className="btn btn-accent">مشاهده محصولات</Link>}
          />
        </div>
      ) : (
        <div className="glass mt-5 overflow-hidden rounded-[28px] p-2 sm:p-3">
          <div className="flex items-center justify-between gap-2 px-3 pb-1 pt-3 sm:px-4">
            <h3 className="text-[13px] font-bold text-navy">فهرست سفارش‌ها</h3>
            <span className="text-[10.5px] text-muted">{formatNumber(orders.length)} سفارش نمایشی</span>
          </div>
          <ul className="divide-y divide-navy/[0.05]">
            {orders.map((order) => {
              const first = order.items[0];
              const rest = order.items.length - 1;
              return (
                <li key={order.id} className="flex flex-col gap-3 px-3 py-4 sm:px-4 lg:flex-row lg:items-center lg:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[12.5px] font-bold text-navy" dir="ltr">{order.code}</span>
                      <OrderStatusBadge status={order.status} />
                    </div>
                    <p className="mt-2 line-clamp-1 text-[12.5px] font-medium text-ink/80">
                      {first ? first.name : 'سفارش بدون قلم'}{rest > 0 ? ` و ${formatNumber(rest)} قلم دیگر` : ''}
                    </p>
                    <p className="mt-1 text-[10.5px] text-muted">
                      ثبت: {formatDate(order.createdAt)} · کد پیگیری: <span className="font-mono" dir="ltr">{order.trackingCode}</span>
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 sm:justify-start lg:justify-end">
                    <div className="text-left">
                      <p className="text-[10px] text-muted">مبلغ کل (نمایشی)</p>
                      <p className="mt-0.5 text-[14px] font-black text-navy">{formatNumber(order.total)} تومان</p>
                    </div>
                    <Link to={`/account/orders/${order.id}`} className="btn btn-outline btn-sm h-9 px-3 text-[11px]">جزئیات سفارش</Link>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}

export function AccountOrderDetail() {
  const { orderId } = useParams<{ orderId: string }>();
  const { db } = useData();
  const { phone } = useAuth();
  const currentPhone = normalizePhone(phone ?? '');
  const order = db.orders.find((o) => (o.id === orderId || o.code === orderId) && normalizePhone(o.phone) === currentPhone);

  if (!order) {
    return (
      <div>
        <h2 className="text-[21px] font-black text-navy sm:text-[24px]">جزئیات سفارش</h2>
        <div className="mt-5">
          <EmptyState
            icon={<Package className="h-6 w-6" aria-hidden="true" />}
            title="سفارش موردنظر پیدا نشد"
            description="ممکن است این سفارش حذف شده باشد یا داده‌های مرورگر پاک شده باشند."
            action={<Link to="/account/orders" className="btn btn-accent">بازگشت به سفارش‌های من</Link>}
          />
        </div>
      </div>
    );
  }

  return (
    <div>
      <Breadcrumbs
        items={[
          { label: 'حساب کاربری', to: '/account' },
          { label: 'سفارش‌های من', to: '/account/orders' },
          { label: order.code },
        ]}
      />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-[21px] font-black text-navy sm:text-[24px]">جزئیات سفارش</h2>
          <p className="mt-1.5 text-[12px] text-muted">
            کد سفارش: <span className="font-mono font-bold text-navy" dir="ltr">{order.code}</span>
          </p>
        </div>
        <Link to="/account/orders" className="inline-flex items-center gap-1.5 self-start rounded-full px-3 py-2 text-[12px] font-semibold text-navy transition-colors hover:bg-white/55 sm:self-auto">
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
          بازگشت به فهرست سفارش‌ها
        </Link>
      </div>
      <div className="mt-5">
        <OrderDetailView order={order} />
      </div>
    </div>
  );
}
