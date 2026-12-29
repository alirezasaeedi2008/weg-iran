import { useMemo, useState } from 'react';
import { Eye, Search, ShoppingBag } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { ORDER_STATUS_LABELS } from '../../data/constants';
import { formatDate, formatNumber, formatPhone, normalizeSearch } from '../../lib/format';
import type { OrderStatus } from '../../types';
import { OrderDetailView } from '../../components/orders/OrderDetailView';
import { Modal } from '../../components/ui/Modal';
import { EmptyState, OrderStatusBadge } from '../../components/ui/Primitives';

const ORDER_STATUSES = Object.keys(ORDER_STATUS_LABELS) as OrderStatus[];

export default function AdminOrders() {
  const { db, updateOrderStatus } = useData();
  const toast = useToast();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [statusDraft, setStatusDraft] = useState<OrderStatus>('pending');

  const selected = db.orders.find((order) => order.id === selectedId) ?? null;

  const filtered = useMemo(() => {
    const q = normalizeSearch(query);
    return db.orders
      .slice()
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .filter((order) => {
        if (statusFilter !== 'all' && order.status !== statusFilter) return false;
        if (!q) return true;
        return normalizeSearch(`${order.code} ${order.customerName} ${order.phone} ${order.companyName} ${order.trackingCode}`).includes(q);
      });
  }, [db.orders, query, statusFilter]);

  const openOrder = (orderId: string) => {
    const order = db.orders.find((o) => o.id === orderId);
    if (!order) return;
    setSelectedId(order.id);
    setStatusDraft(order.status);
  };

  const handleSaveStatus = () => {
    if (!selected) return;
    if (statusDraft === selected.status) {
      toast.info('وضعیت سفارش تغییری نکرده است.');
      return;
    }
    updateOrderStatus(selected.id, statusDraft);
    toast.success(`وضعیت سفارش ${selected.code} به «${ORDER_STATUS_LABELS[statusDraft]}» تغییر کرد.`);
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-[20px] font-black leading-[1.7] text-navy sm:text-[23px]">مدیریت سفارش‌ها</h2>
        <p className="mt-1.5 text-[12.5px] leading-6 text-muted">
          سفارش‌های نمایشی ثبت‌شده را بررسی کنید، جزئیات اقلام و خریدار را ببینید و وضعیت هر سفارش را به‌روزرسانی کنید.
        </p>
      </div>

      <div className="card p-3.5">
        <div className="flex flex-col gap-2.5 sm:flex-row">
          <label className="relative flex-1">
            <span className="sr-only">جستجوی سفارش</span>
            <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="input h-11 pr-9 text-[12.5px]"
              placeholder="جستجو با کد سفارش، نام خریدار، شماره تماس یا شرکت…"
            />
          </label>
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value as 'all' | OrderStatus)}
            className="select h-11 text-[12.5px] sm:w-56"
            aria-label="فیلتر وضعیت سفارش"
          >
            <option value="all">همه وضعیت‌ها</option>
            {ORDER_STATUSES.map((status) => (
              <option key={status} value={status}>{ORDER_STATUS_LABELS[status]}</option>
            ))}
          </select>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-navy/[0.06] pt-3 text-[11.5px] text-muted">
          <span>
            نمایش <strong className="font-bold text-ink">{formatNumber(filtered.length)}</strong> از {formatNumber(db.orders.length)} سفارش نمایشی
          </span>
          {(query || statusFilter !== 'all') ? (
            <button type="button" onClick={() => { setQuery(''); setStatusFilter('all'); }} className="font-bold text-accent-700 hover:text-accent-800">
              حذف فیلترها
            </button>
          ) : null}
        </div>
      </div>

      {db.orders.length === 0 ? (
        <EmptyState
          icon={<ShoppingBag className="h-6 w-6" aria-hidden="true" />}
          title="هنوز سفارشی ثبت نشده است"
          description="سفارش‌های نمایشی ثبت‌شده از سوی کاربران در این بخش نمایش داده می‌شوند."
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Search className="h-6 w-6" aria-hidden="true" />}
          title="سفارشی با این مشخصات پیدا نشد"
          description="عبارت جستجو یا فیلتر وضعیت را تغییر دهید."
          action={<button type="button" onClick={() => { setQuery(''); setStatusFilter('all'); }} className="btn btn-navy">حذف فیلترها</button>}
        />
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table min-w-[960px]">
            <thead>
              <tr>
                <th>کد سفارش</th>
                <th>خریدار</th>
                <th>تاریخ ثبت</th>
                <th>اقلام</th>
                <th>مبلغ کل (نمایشی)</th>
                <th>وضعیت</th>
                <th>عملیات</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((order) => {
                const totalQty = order.items.reduce((sum, item) => sum + item.qty, 0);
                return (
                  <tr key={order.id}>
                    <td>
                      <span className="font-mono text-[12px] font-bold text-ink" dir="ltr">{order.code}</span>
                      <p className="mt-1 text-[10.5px] text-muted">پیگیری: <span className="font-mono" dir="ltr">{order.trackingCode}</span></p>
                    </td>
                    <td>
                      <p className="text-[12px] font-bold text-ink">{order.customerName}</p>
                      <p className="mt-0.5 text-[10.5px] text-muted">
                        {order.buyerType === 'business' ? order.companyName || 'خریدار سازمانی' : 'خریدار شخصی'} · {formatPhone(order.phone)}
                      </p>
                    </td>
                    <td className="whitespace-nowrap text-[11.5px] text-muted">{formatDate(order.createdAt)}</td>
                    <td className="text-[12px] text-ink">
                      {formatNumber(order.items.length)} ردیف
                      <p className="mt-0.5 text-[10.5px] text-muted">{formatNumber(totalQty)} عدد</p>
                    </td>
                    <td className="whitespace-nowrap text-[12px] font-bold text-navy">{formatNumber(order.total)} تومان</td>
                    <td><OrderStatusBadge status={order.status} /></td>
                    <td>
                      <button type="button" onClick={() => openOrder(order.id)} className="btn btn-outline btn-sm px-2.5">
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        مشاهده و تغییر وضعیت
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelectedId(null)}
        title={selected ? `جزئیات سفارش ${selected.code}` : 'جزئیات سفارش'}
        description="بررسی اقلام، اطلاعات خریدار و به‌روزرسانی وضعیت سفارش نمایشی"
        size="xl"
        footer={
          <button type="button" onClick={() => setSelectedId(null)} className="btn btn-navy">بستن</button>
        }
      >
        {selected ? (
          <div className="space-y-5">
            <section className="rounded-xl border border-navy-100 bg-navy-50/60 p-4" aria-labelledby="order-status-update-title">
              <h3 id="order-status-update-title" className="text-[13px] font-black text-navy">به‌روزرسانی وضعیت سفارش</h3>
              <div className="mt-3 flex flex-col gap-2.5 sm:flex-row sm:items-end">
                <div className="flex-1">
                  <label htmlFor="admin-order-status" className="label text-[12px]">وضعیت جدید</label>
                  <select
                    id="admin-order-status"
                    value={statusDraft}
                    onChange={(event) => setStatusDraft(event.target.value as OrderStatus)}
                    className="select"
                  >
                    {ORDER_STATUSES.map((status) => (
                      <option key={status} value={status}>{ORDER_STATUS_LABELS[status]}</option>
                    ))}
                  </select>
                </div>
                <button type="button" onClick={handleSaveStatus} className="btn btn-accent shrink-0">
                  ذخیره وضعیت
                </button>
              </div>
              <p className="mt-2.5 text-[11px] leading-5 text-muted">
                وضعیت فعلی: <OrderStatusBadge status={selected.status} /> — تغییر وضعیت بلافاصله در حساب کاربری نمایشی خریدار منعکس می‌شود.
              </p>
            </section>

            <OrderDetailView order={selected} />
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
