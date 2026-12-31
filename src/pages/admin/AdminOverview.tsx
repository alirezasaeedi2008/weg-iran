import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ChartColumn,
  ClipboardList,
  Package,
  Plus,
  ShoppingBag,
  Warehouse,
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { ORDER_STATUS_COLORS } from '../../data/constants';
import { formatDate, formatNumber, formatPercent } from '../../lib/format';
import { formatMillions, getMonthlySales, getOrderStatusBreakdown } from '../../lib/reports';
import { AreaChart, DonutChart } from '../../components/admin/Charts';
import { AdminPageHeader, MetricCard } from '../../components/admin/AdminUI';
import { OrderStatusBadge, QuoteStatusBadge } from '../../components/ui/Primitives';
import { MotorVisual } from '../../components/visuals/MotorVisual';

export default function AdminOverview() {
  const { db } = useData();
  const threshold = db.settings.lowStockThreshold;

  const orders = useMemo(
    () => db.orders.slice().sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [db.orders],
  );
  const quotes = useMemo(
    () => db.quotations.slice().sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [db.quotations],
  );

  const activeProducts = db.products.filter((product) => product.active);
  const revenueOrders = orders.filter((order) => order.status !== 'cancelled');
  const revenue = revenueOrders.reduce((sum, order) => sum + order.total, 0);
  const averageOrder = revenueOrders.length > 0 ? revenue / revenueOrders.length : 0;
  const openOrders = orders.filter((order) => ['pending', 'confirmed', 'processing'].includes(order.status)).length;
  const openQuotes = quotes.filter((quote) => ['pending', 'reviewing'].includes(quote.status)).length;
  const acceptedQuotes = quotes.filter((quote) => quote.status === 'accepted').length;
  const quoteConversion = quotes.length > 0 ? (acceptedQuotes / quotes.length) * 100 : 0;
  const lowStock = activeProducts
    .filter((product) => product.stock <= threshold)
    .slice()
    .sort((a, b) => a.stock - b.stock);

  const monthly = getMonthlySales(db.orders, 6);
  const chartData = monthly.map((month) => ({
    label: month.label,
    value: month.total,
    meta: `${formatNumber(month.count)} سفارش`,
  }));
  const statusBreakdown = getOrderStatusBreakdown(db.orders);
  const statusSegments = statusBreakdown.map((item) => ({
    label: item.label,
    value: item.count,
    color: ORDER_STATUS_COLORS[item.status],
  }));

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="نمای کلی فروشگاه"
        description="خلاصه وضعیت کاتالوگ، سفارش‌ها، استعلام‌ها و فروش نمایشی. همه اعداد از داده‌های محلی همین مرورگر محاسبه می‌شود."
        actions={
          <>
            <Link to="/admin/reports" className="btn btn-outline btn-sm">
              <ChartColumn className="h-4 w-4" aria-hidden="true" />
              گزارش کامل
            </Link>
            <Link to="/admin/products/new" className="btn btn-accent btn-sm">
              <Plus className="h-4 w-4" aria-hidden="true" />
              افزودن محصول جدید
            </Link>
          </>
        }
      />

      <section className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4" aria-label="شاخص‌های کلیدی">
        <Link to="/admin/reports" className="block rounded-[24px] transition-transform duration-300 ease-apple hover:-translate-y-0.5">
          <MetricCard
            label="فروش نمایشی"
            value={`${formatMillions(revenue)} م.ت`}
            hint={`${formatNumber(revenueOrders.length)} سفارش مؤثر · بدون لغوشده`}
            icon={ChartColumn}
            tone="accent"
            badge={<span className="badge bg-warning-50 text-warning-700">نمایشی</span>}
          />
        </Link>
        <Link to="/admin/orders" className="block rounded-[24px] transition-transform duration-300 ease-apple hover:-translate-y-0.5">
          <MetricCard
            label="سفارش‌ها"
            value={formatNumber(orders.length)}
            hint={`${formatNumber(openOrders)} سفارش در حال پیگیری`}
            icon={ShoppingBag}
            tone="info"
          />
        </Link>
        <Link to="/admin/quotes" className="block rounded-[24px] transition-transform duration-300 ease-apple hover:-translate-y-0.5">
          <MetricCard
            label="استعلام‌های باز"
            value={formatNumber(openQuotes)}
            hint={`از ${formatNumber(quotes.length)} درخواست ثبت‌شده`}
            icon={ClipboardList}
            tone="navy"
          />
        </Link>
        <Link to="/admin/inventory" className="block rounded-[24px] transition-transform duration-300 ease-apple hover:-translate-y-0.5">
          <MetricCard
            label="هشدار موجودی"
            value={formatNumber(lowStock.length)}
            hint={`موجودی ≤ ${formatNumber(threshold)} عدد · حد هشدار از تنظیمات`}
            icon={Warehouse}
            tone={lowStock.length > 0 ? 'warning' : 'navy'}
          />
        </Link>
      </section>

      <div className="grid items-start gap-5 xl:grid-cols-[1.55fr_1fr]">
        <section className="card p-5" aria-labelledby="overview-sales-title">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 id="overview-sales-title" className="text-[14px] font-black text-navy">روند فروش نمایشی</h3>
              <p className="mt-1 text-[11px] leading-5 text-muted">۶ ماه اخیر · مبالغ به تومان · سفارش‌های لغوشده لحاظ نشده‌اند</p>
            </div>
            <span className="chip text-[10.5px] text-muted">۶ ماه اخیر</span>
          </div>

          <div className="mt-5">
            <AreaChart
              data={chartData}
              formatValue={(value) => `${formatNumber(value)} تومان`}
              formatAxis={(value) => `${formatMillions(value)} م.ت`}
              seriesName="فروش نمایشی ۶ ماه اخیر"
              emptyLabel="برای نمایش نمودار، حداقل یک سفارش ثبت‌شده لازم است."
            />
          </div>

          <div className="mt-5 grid grid-cols-1 gap-2.5 border-t border-navy/[0.06] pt-4 sm:grid-cols-3">
            <Link to="/admin/products" className="admin-tile flex items-center gap-3 px-3.5 py-3 transition-colors hover:bg-white/70">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-navy/5 text-navy">
                <Package className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block text-[13px] font-black text-navy">{formatNumber(activeProducts.length)}</span>
                <span className="block text-[10.5px] text-muted">محصول فعال از {formatNumber(db.products.length)} محصول</span>
              </span>
            </Link>
            <div className="admin-tile flex items-center gap-3 px-3.5 py-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-navy/5 text-navy">
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-[13px] font-black text-navy">{`${formatMillions(Math.round(averageOrder))} م.ت`}</span>
                <span className="block text-[10.5px] text-muted">میانگین ارزش سفارش</span>
              </span>
            </div>
            <div className="admin-tile flex items-center gap-3 px-3.5 py-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-navy/5 text-navy">
                <ClipboardList className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block text-[13px] font-black text-navy">{formatPercent(quoteConversion)}</span>
                <span className="block text-[10.5px] text-muted">نرخ پذیرش استعلام</span>
              </span>
            </div>
          </div>
        </section>

        <section className="card p-5" aria-labelledby="overview-status-title">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 id="overview-status-title" className="text-[14px] font-black text-navy">وضعیت سفارش‌ها</h3>
              <p className="mt-1 text-[11px] leading-5 text-muted">{formatNumber(orders.length)} سفارش نمایشی ثبت‌شده</p>
            </div>
            <Link
              to="/admin/orders"
              className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-semibold text-navy transition-colors hover:bg-white/70"
            >
              مدیریت
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
          <div className="mt-5">
            <DonutChart
              segments={statusSegments}
              centerLabel="سفارش"
              emptyLabel="سفارشی ثبت نشده"
              formatValue={(value) => formatNumber(value)}
            />
          </div>
        </section>
      </div>

      <div className="grid items-start gap-5 xl:grid-cols-[1.1fr_0.9fr]">
        <section className="card overflow-hidden" aria-labelledby="overview-orders-title">
          <div className="flex items-center justify-between gap-2 border-b border-navy/[0.06] px-5 py-4">
            <h3 id="overview-orders-title" className="flex items-center gap-2 text-[13.5px] font-black text-navy">
              <ShoppingBag className="h-4 w-4 text-muted" aria-hidden="true" />
              جدیدترین سفارش‌ها
            </h3>
            <Link to="/admin/orders" className="text-[11.5px] font-semibold text-navy transition-colors hover:text-accent-700">
              مدیریت سفارش‌ها
            </Link>
          </div>
          {orders.length === 0 ? (
            <p className="px-5 py-8 text-center text-[12px] text-muted">هنوز سفارشی ثبت نشده است.</p>
          ) : (
            <ul className="divide-y divide-navy/[0.05]">
              {orders.slice(0, 5).map((order) => (
                <li key={order.id} className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5">
                  <div className="min-w-0">
                    <p className="font-mono text-[12px] font-bold text-ink" dir="ltr">{order.code}</p>
                    <p className="mt-1 text-[11px] text-muted">{order.customerName} · {formatDate(order.createdAt)}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-left">
                      <p className="whitespace-nowrap text-[12px] font-black text-navy">{formatNumber(order.total)} تومان</p>
                      <div className="mt-1.5 flex justify-end"><OrderStatusBadge status={order.status} /></div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="space-y-5">
          <section className="card overflow-hidden" aria-labelledby="overview-stock-title">
            <div className="flex items-center justify-between gap-2 border-b border-navy/[0.06] px-5 py-4">
              <h3 id="overview-stock-title" className="flex items-center gap-2 text-[13.5px] font-black text-navy">
                <AlertTriangle className="h-4 w-4 text-warning-500" aria-hidden="true" />
                هشدار موجودی
              </h3>
              <Link to="/admin/inventory" className="text-[11.5px] font-semibold text-navy transition-colors hover:text-accent-700">
                مدیریت موجودی
              </Link>
            </div>
            {lowStock.length === 0 ? (
              <p className="px-5 py-7 text-center text-[12px] leading-6 text-muted">
                موجودی همه محصولات فعال بالاتر از حد هشدار ({formatNumber(threshold)} عدد) است.
              </p>
            ) : (
              <ul className="divide-y divide-navy/[0.05]">
                {lowStock.slice(0, 4).map((product) => {
                  const brand = db.brands.find((item) => item.id === product.brandId);
                  const category = db.categories.find((item) => item.id === product.categoryId);
                  return (
                    <li key={product.id} className="flex items-center gap-3 px-5 py-3">
                      <span className="flex h-11 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/60 bg-[#F0F4F8] p-1">
                        {product.image ? (
                          <img src={product.image} alt="" className="h-full w-full object-contain" />
                        ) : (
                          <MotorVisual
                            categorySlug={category?.slug}
                            brandSlug={brand?.slug}
                            model={product.model}
                            brandName={brand?.englishName}
                            className="h-full w-full"
                          />
                        )}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="line-clamp-1 text-[12px] font-bold text-ink">{product.name}</p>
                        <p className="mt-0.5 text-[10.5px] text-muted">
                          {brand?.name} · <span className="font-mono" dir="ltr">{product.sku}</span>
                        </p>
                      </div>
                      <span className={`badge shrink-0 ${product.stock === 0 ? 'badge-danger' : 'badge-warning'}`}>
                        {product.stock === 0 ? 'ناموجود' : `${formatNumber(product.stock)} عدد`}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section className="card overflow-hidden" aria-labelledby="overview-quotes-title">
            <div className="flex items-center justify-between gap-2 border-b border-navy/[0.06] px-5 py-4">
              <h3 id="overview-quotes-title" className="flex items-center gap-2 text-[13.5px] font-black text-navy">
                <ClipboardList className="h-4 w-4 text-muted" aria-hidden="true" />
                جدیدترین استعلام‌ها
              </h3>
              <Link to="/admin/quotes" className="text-[11.5px] font-semibold text-navy transition-colors hover:text-accent-700">
                مدیریت استعلام‌ها
              </Link>
            </div>
            {quotes.length === 0 ? (
              <p className="px-5 py-7 text-center text-[12px] text-muted">هنوز درخواست استعلامی ثبت نشده است.</p>
            ) : (
              <ul className="divide-y divide-navy/[0.05]">
                {quotes.slice(0, 4).map((quote) => (
                  <li key={quote.id} className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5">
                    <div className="min-w-0">
                      <p className="font-mono text-[12px] font-bold text-ink" dir="ltr">{quote.ref}</p>
                      <p className="mt-1 line-clamp-1 text-[11px] text-muted">
                        {quote.companyName} · {formatNumber(quote.items.length)} قلم کالا
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <QuoteStatusBadge status={quote.status} />
                      <span className="text-[10.5px] text-muted">{formatDate(quote.createdAt)}</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
