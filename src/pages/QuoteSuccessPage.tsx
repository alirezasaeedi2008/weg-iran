import { Link, useParams } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  FileText,
  FolderOpen,
  MapPin,
  Package,
  XCircle,
} from 'lucide-react';
import { useData } from '../context/DataContext';
import { QUOTE_STATUS_LABELS } from '../data/constants';
import { cn } from '../lib/cn';
import { formatDate, formatDateTime, formatFileSize, formatNumber, formatPhone } from '../lib/format';
import type { QuoteStatus } from '../types';
import { Breadcrumbs, EmptyState, QuoteStatusBadge } from '../components/ui/Primitives';

const trackerSteps: QuoteStatus[] = ['pending', 'reviewing', 'sent', 'accepted'];

function stepIndex(status: QuoteStatus): number {
  if (status === 'rejected') return -1;
  return trackerSteps.indexOf(status);
}

export default function QuoteSuccessPage() {
  const { quoteId } = useParams<{ quoteId: string }>();
  const { db } = useData();
  const quote = db.quotations.find((q) => q.id === quoteId || q.ref === quoteId);

  if (!quote) {
    return (
      <div className="container-page py-10">
        <Breadcrumbs items={[{ label: 'درخواست استعلام قیمت', to: '/quote' }, { label: 'پیگیری استعلام' }]} />
        <EmptyState
          icon={<FileText className="h-6 w-6" aria-hidden="true" />}
          title="درخواست استعلام موردنظر پیدا نشد"
          description="ممکن است این درخواست حذف شده باشد یا داده‌های مرورگر پاک شده باشند."
          action={
            <div className="flex flex-col gap-2 sm:flex-row">
              <Link to="/account/quotes" className="btn btn-accent">مشاهده استعلام‌های من</Link>
              <Link to="/quote" className="btn btn-outline">ثبت درخواست جدید</Link>
            </div>
          }
        />
      </div>
    );
  }

  const currentIndex = stepIndex(quote.status);
  const isRejected = quote.status === 'rejected';
  const totalQty = quote.items.reduce((sum, item) => sum + item.qty, 0);

  return (
    <div className="container-page py-7 lg:py-9">
      <Breadcrumbs items={[{ label: 'درخواست استعلام قیمت', to: '/quote' }, { label: 'پیگیری استعلام' }]} />

      <section className="glass relative overflow-hidden rounded-[32px] p-6 sm:p-8">
        <div className="absolute -right-20 -top-24 h-64 w-64 rounded-full bg-accent/20 blur-[80px]" aria-hidden="true" />
        <div className="relative flex flex-col gap-7 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-accent text-navy shadow-[0_14px_30px_-14px_rgba(242,140,40,0.85)] ring-1 ring-white/60">
              <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
            </span>
            <div>
              <span className="inline-flex items-center gap-2 text-[11.5px] font-medium text-muted">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
                درخواست استعلام سازمانی — نمایشی
              </span>
              <h1 className="mt-2.5 text-balance text-[25px] font-black leading-[1.55] text-navy sm:text-[32px] sm:leading-[1.5]">
                درخواست استعلام قیمت شما ثبت شد
              </h1>
              <p className="mt-3 max-w-2xl text-[13px] leading-8 text-muted">
                شماره پیگیری زیر را نگه دارید. وضعیت درخواست را می‌توانید از بخش «استعلام‌های من» در حساب کاربری دنبال کنید.
              </p>
            </div>
          </div>
          <div className="glass-inset flex shrink-0 flex-col gap-3.5 rounded-[24px] p-5 sm:min-w-[250px]">
            <div>
              <p className="text-[10px] text-muted">شماره پیگیری استعلام</p>
              <p className="mt-1 font-mono text-[19px] font-black tracking-wide text-accent-700" dir="ltr">{quote.ref}</p>
            </div>
            <div className="flex items-center justify-between gap-2 border-t border-white/55 pt-3">
              <span className="text-[10.5px] text-muted">وضعیت فعلی</span>
              <QuoteStatusBadge status={quote.status} />
            </div>
            <div className="flex items-center justify-between gap-2 border-t border-white/55 pt-3 text-[11px]">
              <span className="text-muted">تاریخ ثبت</span>
              <span className="font-medium text-navy">{formatDate(quote.createdAt)}</span>
            </div>
          </div>
        </div>
      </section>

      <div className="mt-5 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_336px] xl:gap-6">
        <div className="space-y-5">
          <section className="glass-soft rounded-[28px] p-5 sm:p-6" aria-labelledby="quote-tracker-title">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 id="quote-tracker-title" className="text-[15px] font-black text-navy">وضعیت درخواست استعلام</h2>
              <QuoteStatusBadge status={quote.status} />
            </div>

            {isRejected ? (
              <div className="mt-4 flex items-start gap-3 rounded-[20px] border border-danger-100 bg-danger-50/80 p-4">
                <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-danger-600" aria-hidden="true" />
                <div>
                  <p className="text-[12.5px] font-semibold text-danger-700">این درخواست استعلام رد شده است</p>
                  <p className="mt-1 text-[11.5px] leading-6 text-danger-700/85">
                    {quote.adminNote || 'دلیل رد درخواست توسط کارشناسان ثبت نشده است. می‌توانید درخواست جدیدی ثبت کنید.'}
                  </p>
                </div>
              </div>
            ) : (
              <ol className="mt-5 grid gap-4 sm:grid-cols-4">
                {trackerSteps.map((status, index) => {
                  const done = index <= currentIndex;
                  const current = index === currentIndex;
                  return (
                    <li key={status} className="flex items-center gap-3 sm:flex-col sm:items-start sm:gap-2.5">
                      <div className="flex w-full items-center gap-3">
                        <span
                          className={cn(
                            'flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold transition-colors',
                            done ? 'bg-brand text-white' : 'glass-inset text-muted',
                            current && 'ring-2 ring-accent ring-offset-2 ring-offset-white/40',
                          )}
                        >
                          {done ? <Check className="h-4 w-4" aria-hidden="true" /> : formatNumber(index + 1)}
                        </span>
                        {index < trackerSteps.length - 1 ? (
                          <span className={cn('hidden h-px flex-1 sm:block', index < currentIndex ? 'bg-navy/40' : 'bg-navy/[0.07]')} aria-hidden="true" />
                        ) : null}
                      </div>
                      <span className={cn('text-[11.5px] font-semibold sm:mt-0.5', done ? 'text-navy' : 'text-muted')}>
                        {QUOTE_STATUS_LABELS[status]}
                      </span>
                    </li>
                  );
                })}
              </ol>
            )}

            <div className="mt-5 flex items-start gap-2.5 rounded-[18px] border border-white/50 bg-white/30 px-3.5 py-3 text-[10.5px] leading-5 text-muted">
              <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-navy/40" aria-hidden="true" />
              <span>
                در نسخه نمایشی، تغییر وضعیت درخواست از طریق پنل مدیریت (بخش «مدیریت استعلام‌ها») انجام می‌شود تا گردش کار بررسی و صدور پیش‌فاکتور قابل مشاهده باشد.
              </span>
            </div>

            {quote.adminNote && !isRejected ? (
              <div className="glass-inset mt-4 rounded-[20px] p-4">
                <p className="text-[11.5px] font-semibold text-navy">پیام کارشناسان (نمایشی)</p>
                <p className="mt-1.5 text-[12px] leading-7 text-muted">{quote.adminNote}</p>
                <p className="mt-2 text-[10px] text-muted/75">آخرین به‌روزرسانی: {formatDateTime(quote.updatedAt)}</p>
              </div>
            ) : null}
          </section>

          <section className="glass overflow-hidden rounded-[28px] p-2 sm:p-3" aria-labelledby="quote-items-title">
            <div className="flex flex-wrap items-center justify-between gap-2 px-3 pb-2 pt-3 sm:px-4">
              <h2 id="quote-items-title" className="flex items-center gap-2 text-[13.5px] font-black text-navy">
                <Package className="h-4 w-4 text-navy/50" aria-hidden="true" />
                اقلام درخواست استعلام
              </h2>
              <span className="text-[10.5px] text-muted">
                {formatNumber(quote.items.length)} ردیف · {formatNumber(totalQty)} عدد
              </span>
            </div>
            <ul className="divide-y divide-navy/[0.05]">
              {quote.items.map((item) => {
                const product = db.products.find((p) => p.id === item.productId);
                return (
                  <li key={`${item.productId}-${item.model}`} className="flex items-center justify-between gap-4 px-3 py-4 sm:px-4">
                    <div className="min-w-0">
                      {product ? (
                        <Link to={`/products/${product.slug}`} className="line-clamp-2 text-[12.5px] font-semibold leading-6 text-navy transition-colors hover:text-navy-700">
                          {item.name}
                        </Link>
                      ) : (
                        <p className="line-clamp-2 text-[12.5px] font-semibold leading-6 text-navy">{item.name}</p>
                      )}
                      <p className="mt-1 text-[10.5px] text-muted">
                        {item.brandName} · <span className="font-mono" dir="ltr">{item.model}</span>
                      </p>
                    </div>
                    <div className="glass-inset shrink-0 rounded-[18px] px-3.5 py-2 text-center">
                      <p className="text-[9.5px] text-muted">تعداد درخواستی</p>
                      <p className="mt-0.5 text-[14px] font-black text-navy">{formatNumber(item.qty)}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
            <p className="border-t border-navy/[0.05] px-3 py-3.5 text-[10.5px] leading-5 text-muted sm:px-4">
              قیمت‌ها و پیش‌فاکتور این درخواست نمایشی است. برای اقلام دارای قیمت ثابت، مبلغ نهایی پس از تأیید کارشناسان اعلام می‌شود.
            </p>
          </section>
        </div>

        <aside className="space-y-5">
          <section className="glass rounded-[28px] p-5" aria-labelledby="quote-info-title">
            <h2 id="quote-info-title" className="flex items-center gap-2.5 text-[12.5px] font-semibold text-navy">
              <span className="glass-inset flex h-8 w-8 items-center justify-center rounded-full text-navy">
                <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              اطلاعات درخواست‌کننده
            </h2>
            <dl className="mt-4 space-y-3 text-[11.5px] leading-6">
              <div className="flex justify-between gap-3">
                <dt className="shrink-0 text-muted">شرکت / سازمان</dt>
                <dd className="text-left font-semibold text-navy">{quote.companyName}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="shrink-0 text-muted">رابط پروژه</dt>
                <dd className="font-medium text-ink/85">{quote.contactName}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">تلفن</dt>
                <dd className="font-medium text-ink/85">{formatPhone(quote.phone)}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="shrink-0 text-muted">ایمیل</dt>
                <dd className="truncate text-left font-medium text-ink/85" dir="ltr">{quote.email}</dd>
              </div>
              <div className="border-t border-navy/[0.06] pt-3">
                <dt className="flex items-center gap-1.5 text-muted">
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  محل تحویل
                </dt>
                <dd className="mt-1 font-medium text-ink/85">{quote.deliveryLocation}</dd>
              </div>
              <div className="border-t border-navy/[0.06] pt-3">
                <dt className="text-muted">توضیحات پروژه</dt>
                <dd className="mt-1.5 text-[11.5px] leading-7 text-ink/80">{quote.projectDescription}</dd>
              </div>
            </dl>
          </section>

          <section className="glass rounded-[28px] p-5" aria-labelledby="quote-files-title">
            <h2 id="quote-files-title" className="flex items-center gap-2.5 text-[12.5px] font-semibold text-navy">
              <span className="glass-inset flex h-8 w-8 items-center justify-center rounded-full text-navy">
                <FolderOpen className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              مدارک فنی ضمیمه
            </h2>
            {quote.files.length === 0 ? (
              <p className="mt-4 text-[11.5px] leading-6 text-muted">مدرکی برای این درخواست ضمیمه نشده است.</p>
            ) : (
              <ul className="mt-4 space-y-2">
                {quote.files.map((file, index) => (
                  <li key={`${file.name}-${index}`} className="glass-inset flex items-center gap-2.5 rounded-[18px] px-3.5 py-2.5">
                    <FileText className="h-4 w-4 shrink-0 text-navy/45" aria-hidden="true" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[11.5px] font-medium text-navy">{file.name}</span>
                      <span className="block text-[10px] text-muted">{formatFileSize(file.size)}</span>
                    </span>
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-3 text-[10px] leading-5 text-muted/80">
              در نسخه نمایشی فقط اطلاعات فایل‌ها ذخیره شده و فایل اصلی ارسال نشده است.
            </p>
          </section>

          <div className="flex flex-col gap-2">
            <Link to="/account/quotes" className="btn btn-accent">پیگیری در استعلام‌های من</Link>
            <Link to="/quote" className="btn btn-outline">ثبت درخواست استعلام جدید</Link>
            <Link to="/products" className="inline-flex items-center justify-center gap-2 rounded-full px-4 py-2.5 text-[12px] font-semibold text-navy transition-colors hover:bg-white/55">
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
              بازگشت به کاتالوگ محصولات
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
