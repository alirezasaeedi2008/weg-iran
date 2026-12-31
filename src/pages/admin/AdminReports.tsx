import { useMemo, useState } from 'react';
import { ChartColumn, ClipboardList, Download, Package, ShoppingBag } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { ORDER_STATUS_COLORS, QUOTE_STATUS_LABELS } from '../../data/constants';
import { cn } from '../../lib/cn';
import { formatNumber, formatPercent } from '../../lib/format';
import {
  formatMillions,
  getCategorySales,
  getMonthlySales,
  getOrderStatusBreakdown,
  getTopProducts,
} from '../../lib/reports';
import type { QuoteStatus } from '../../types';
import { AreaChart, DonutChart } from '../../components/admin/Charts';
import { AdminPageHeader, MetricCard } from '../../components/admin/AdminUI';

type ReportMetric = 'revenue' | 'orders';

const QUOTE_STATUSES = Object.keys(QUOTE_STATUS_LABELS) as QuoteStatus[];
const QUOTE_STATUS_COLORS: Record<QuoteStatus, string> = {
  pending: '#D99A0B',
  reviewing: '#2F7BD9',
  sent: '#14283F',
  accepted: '#12A15B',
  rejected: '#DC3D43',
};

function csvCell(value: string): string {
  return `"${value.replace(/"/g, '""')}"`;
}

export default function AdminReports() {
  const { db } = useData();
  const toast = useToast();
  const [months, setMonths] = useState<6 | 12>(6);
  const [metric, setMetric] = useState<ReportMetric>('revenue');

  const data = useMemo(() => {
    const validOrders = db.orders.filter((order) => order.status !== 'cancelled');
    const revenue = validOrders.reduce((sum, order) => sum + order.total, 0);
    const monthly = getMonthlySales(db.orders, months);
    const categorySales = getCategorySales(db, db.orders);
    const topProducts = getTopProducts(db.orders, 5);
    const statusBreakdown = getOrderStatusBreakdown(db.orders);
    const acceptedQuotes = db.quotations.filter((quote) => quote.status === 'accepted').length;
    return {
      validOrders,
      revenue,
      monthly,
      categorySales,
      topProducts,
      statusBreakdown,
      acceptedQuotes,
      categoryTotal: categorySales.reduce((sum, item) => sum + item.total, 0),
      maxStatus: Math.max(...statusBreakdown.map((item) => item.count), 1),
    };
  }, [db, months]);

  const quoteBreakdown = useMemo(
    () =>
      QUOTE_STATUSES.map((status) => ({
        status,
        label: QUOTE_STATUS_LABELS[status],
        count: db.quotations.filter((quote) => quote.status === status).length,
      })),
    [db.quotations],
  );

  const averageOrder = data.validOrders.length > 0 ? data.revenue / data.validOrders.length : 0;
  const quoteConversion = db.quotations.length > 0 ? (data.acceptedQuotes / db.quotations.length) * 100 : 0;
  const periodRevenue = data.monthly.reduce((sum, month) => sum + month.total, 0);
  const periodOrders = data.monthly.reduce((sum, month) => sum + month.count, 0);

  const chartData = data.monthly.map((month) => ({
    label: month.label,
    value: metric === 'revenue' ? month.total : month.count,
    meta:
      metric === 'revenue'
        ? `${formatNumber(month.count)} سفارش`
        : `${formatMillions(month.total)} م.ت فروش نمایشی`,
  }));

  const statusSegments = data.statusBreakdown.map((item) => ({
    label: item.label,
    value: item.count,
    color: ORDER_STATUS_COLORS[item.status],
  }));

  const handleExport = () => {
    const rows: string[][] = [
      ['گزارش فروش نمایشی — WEG Iran'],
      ['دوره', `${months} ماه اخیر (نمایشی)`],
      ['فروش دوره (تومان)', String(periodRevenue)],
      ['تعداد سفارش دوره', String(periodOrders)],
      [],
      ['ماه', 'فروش (تومان)', 'تعداد سفارش'],
      ...data.monthly.map((month) => [month.label, String(month.total), String(month.count)]),
      [],
      ['دسته‌بندی', 'تعداد فروش', 'مبلغ (تومان)'],
      ...data.categorySales.map((item) => [item.name, String(item.qty), String(item.total)]),
      [],
      ['محصول', 'تعداد فروش', 'مبلغ (تومان)'],
      ...data.topProducts.map((item) => [item.name, String(item.qty), String(item.total)]),
    ];
    const csv = `\ufeff${rows.map((row) => row.map(csvCell).join(',')).join('\n')}`;
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `weg-iran-report-${months}m.csv`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
    toast.success('گزارش نمایشی با فرمت CSV دانلود شد.');
  };

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="گزارش‌ها و تحلیل"
        description="گزارش‌ها به‌صورت زنده از سفارش‌ها و استعلام‌های نمایشی ثبت‌شده در همین مرورگر محاسبه می‌شوند و مبنای تصمیم‌گیری واقعی نیستند."
        actions={
          <button type="button" onClick={handleExport} className="btn btn-outline btn-sm">
            <Download className="h-4 w-4" aria-hidden="true" />
            خروجی CSV
          </button>
        }
      />

      <section className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4" aria-label="شاخص‌های گزارش فروش">
        <MetricCard
          label="فروش نمایشی خالص"
          value={`${formatMillions(data.revenue)} م.ت`}
          hint={`${formatNumber(data.validOrders.length)} سفارش مؤثر · ${formatNumber(data.revenue)} تومان`}
          icon={ChartColumn}
          tone="success"
          badge={<span className="badge bg-warning-50 text-warning-700">نمایشی</span>}
        />
        <MetricCard
          label="میانگین ارزش سفارش"
          value={`${formatMillions(Math.round(averageOrder))} م.ت`}
          hint={`${formatNumber(Math.round(averageOrder))} تومان میانگین هر سفارش غیرلغو`}
          icon={ShoppingBag}
          tone="info"
        />
        <MetricCard
          label="استعلام‌های ثبت‌شده"
          value={formatNumber(db.quotations.length)}
          hint={`${formatNumber(data.acceptedQuotes)} درخواست پذیرفته شده`}
          icon={ClipboardList}
          tone="accent"
        />
        <MetricCard
          label="نرخ پذیرش استعلام"
          value={formatPercent(quoteConversion)}
          hint="نسبت استعلام‌های پذیرفته به کل استعلام‌ها"
          icon={Package}
          tone="navy"
        />
      </section>

      <section className="card p-5" aria-labelledby="report-monthly-title">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <h3 id="report-monthly-title" className="text-[14px] font-black text-navy">
              روند {metric === 'revenue' ? 'فروش' : 'تعداد سفارش'} ماهانه
            </h3>
            <p className="mt-1 text-[11px] leading-5 text-muted">
              {metric === 'revenue' ? 'مقادیر نمودار به میلیون تومان است.' : 'تعداد سفارش‌های غیرلغوشده در هر ماه.'} سفارش‌های لغوشده محاسبه نمی‌شوند.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="admin-segmented" role="group" aria-label="بازه زمانی گزارش">
              {([6, 12] as const).map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={months === value}
                  onClick={() => setMonths(value)}
                  className="admin-segmented-btn"
                >
                  {formatNumber(value)} ماه اخیر
                </button>
              ))}
            </div>
            <div className="admin-segmented" role="group" aria-label="شاخص نمودار">
              <button
                type="button"
                aria-pressed={metric === 'revenue'}
                onClick={() => setMetric('revenue')}
                className="admin-segmented-btn"
              >
                فروش
              </button>
              <button
                type="button"
                aria-pressed={metric === 'orders'}
                onClick={() => setMetric('orders')}
                className="admin-segmented-btn"
              >
                تعداد سفارش
              </button>
            </div>
          </div>
        </div>

        <div className="mt-5">
          <AreaChart
            data={chartData}
            formatValue={(value) => (metric === 'revenue' ? `${formatNumber(value)} تومان` : `${formatNumber(value)} سفارش`)}
            formatAxis={(value) => (metric === 'revenue' ? `${formatMillions(value)} م.ت` : formatNumber(Math.round(value)))}
            seriesName={metric === 'revenue' ? 'فروش ماهانه نمایشی' : 'تعداد سفارش ماهانه'}
            color={metric === 'revenue' ? '#F28C28' : '#14283F'}
            emptyLabel="برای نمایش نمودار، حداقل یک سفارش ثبت‌شده لازم است."
          />
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-navy/[0.06] pt-4 text-[11px] text-muted">
          <span className="chip text-[10.5px]">جمع فروش دوره: {formatMillions(periodRevenue)} میلیون تومان</span>
          <span className="chip text-[10.5px]">سفارش‌های دوره: {formatNumber(periodOrders)}</span>
        </div>
      </section>

      <div className="grid items-start gap-5 xl:grid-cols-2">
        <section className="card p-5" aria-labelledby="report-category-title">
          <h3 id="report-category-title" className="text-[14px] font-black text-navy">سهم فروش دسته‌بندی‌ها</h3>
          <p className="mt-1 text-[11px] leading-5 text-muted">بر اساس مبلغ اقلام سفارش‌های غیرلغوشده (نمایشی)</p>
          {data.categorySales.length === 0 ? (
            <p className="py-10 text-center text-[12px] text-muted">برای نمایش این گزارش، حداقل یک سفارش غیرلغوشده لازم است.</p>
          ) : (
            <div className="mt-5 space-y-4">
              {data.categorySales.map((item, index) => {
                const share = data.categoryTotal > 0 ? (item.total / data.categoryTotal) * 100 : 0;
                return (
                  <div key={item.slug}>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[12px]">
                      <span className="flex items-center gap-2 font-bold text-ink">
                        <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-navy/5 text-[10px] font-black text-navy">
                          {formatNumber(index + 1)}
                        </span>
                        {item.name}
                      </span>
                      <span className="text-muted">
                        {formatNumber(item.qty)} عدد · <strong className="font-bold text-navy">{formatNumber(item.total)} تومان</strong>
                      </span>
                    </div>
                    <div className="mt-2 flex items-center gap-2">
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-navy/[0.06]">
                        <div
                          className={cn('h-full rounded-full', index === 0 ? 'bg-accent' : 'bg-brand')}
                          style={{ width: `${Math.max(share, 2)}%` }}
                        />
                      </div>
                      <span className="w-11 text-left text-[11px] font-bold text-navy">{formatPercent(share)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="card p-5" aria-labelledby="report-status-title">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 id="report-status-title" className="text-[14px] font-black text-navy">توزیع سفارش‌ها بر اساس وضعیت</h3>
              <p className="mt-1 text-[11px] leading-5 text-muted">همه سفارش‌های نمایشی شامل لغوشده‌ها</p>
            </div>
            <span className="badge badge-navy">{formatNumber(db.orders.length)} سفارش</span>
          </div>
          <div className="mt-5">
            <DonutChart
              segments={statusSegments}
              centerLabel="سفارش"
              emptyLabel="سفارشی ثبت نشده"
              formatValue={(value) => formatNumber(value)}
            />
          </div>
          <div className="mt-4 space-y-2.5 border-t border-navy/[0.06] pt-4">
            {data.statusBreakdown.map((item) => (
              <div key={item.status} className="flex items-center gap-3">
                <span className="w-24 shrink-0 text-[11px] font-medium text-ink">{item.label}</span>
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-navy/[0.06]">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${item.count > 0 ? Math.max((item.count / data.maxStatus) * 100, 4) : 0}%`,
                      backgroundColor: ORDER_STATUS_COLORS[item.status],
                    }}
                  />
                </div>
                <span className="w-14 shrink-0 text-left text-[11px] font-bold text-navy">{formatNumber(item.count)}</span>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="grid items-start gap-5 xl:grid-cols-2">
        <section className="card overflow-hidden" aria-labelledby="report-top-title">
          <div className="border-b border-navy/[0.06] px-5 py-4">
            <h3 id="report-top-title" className="text-[14px] font-black text-navy">پرفروش‌ترین محصولات (نمایشی)</h3>
            <p className="mt-1 text-[11px] leading-5 text-muted">بر اساس مبلغ فروش اقلام در سفارش‌های غیرلغوشده</p>
          </div>
          {data.topProducts.length === 0 ? (
            <p className="px-5 py-10 text-center text-[12px] text-muted">هنوز فروشی برای نمایش وجود ندارد.</p>
          ) : (
            <ul className="divide-y divide-navy/[0.05]">
              {data.topProducts.map((item, index) => (
                <li key={item.productId} className="flex items-center gap-3 px-5 py-3.5">
                  <span
                    className={cn(
                      'flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-[12px] font-black',
                      index === 0 ? 'bg-accent/15 text-accent-700' : 'bg-navy/5 text-navy',
                    )}
                  >
                    {formatNumber(index + 1)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-1 text-[12px] font-bold text-ink">{item.name}</p>
                    <p className="mt-0.5 text-[10.5px] text-muted">{formatNumber(item.qty)} عدد فروش نمایشی</p>
                  </div>
                  <span className="shrink-0 whitespace-nowrap text-[12px] font-black text-navy">{formatNumber(item.total)} تومان</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card p-5" aria-labelledby="report-quotes-title">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 id="report-quotes-title" className="text-[14px] font-black text-navy">قیف استعلام‌های قیمت</h3>
              <p className="mt-1 text-[11px] leading-5 text-muted">وضعیت درخواست‌های استعلام سازمانی (نمایشی)</p>
            </div>
            <span className="badge badge-navy">{formatPercent(quoteConversion)} پذیرش</span>
          </div>
          {db.quotations.length === 0 ? (
            <p className="py-10 text-center text-[12px] text-muted">هنوز درخواست استعلامی ثبت نشده است.</p>
          ) : (
            <div className="mt-5 space-y-4">
              {quoteBreakdown.map((item) => {
                const share = db.quotations.length > 0 ? (item.count / db.quotations.length) * 100 : 0;
                return (
                  <div key={item.status}>
                    <div className="flex items-center justify-between gap-2 text-[12px]">
                      <span className="font-medium text-ink">{item.label}</span>
                      <span className="text-[11px] text-muted">
                        <strong className="font-bold text-navy">{formatNumber(item.count)}</strong> درخواست · {formatPercent(share)}
                      </span>
                    </div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-navy/[0.06]">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${item.count > 0 ? Math.max(share, 3) : 0}%`,
                          backgroundColor: QUOTE_STATUS_COLORS[item.status],
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          <p className="mt-5 rounded-2xl bg-warning-50/80 px-3.5 py-3 text-[10.5px] leading-5 text-warning-700">
            این گزارش‌ها نمایشی هستند و از داده‌های محلی مرورگر ساخته شده‌اند. برای گزارش‌های واقعی فروش، اتصال به بک‌اند و پایگاه داده (مانند Supabase) لازم است.
          </p>
        </section>
      </div>
    </div>
  );
}
