import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, FolderOpen, Plus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { formatDate, formatDateTime, formatFileSize, formatNumber, formatPhone } from '../../lib/format';
import { normalizePhone } from '../../lib/validation';
import type { QuoteRequest } from '../../types';
import { Modal } from '../../components/ui/Modal';
import { EmptyState, QuoteStatusBadge } from '../../components/ui/Primitives';

export default function AccountQuotes() {
  const { db } = useData();
  const { phone } = useAuth();
  const currentPhone = normalizePhone(phone ?? '');
  const [selected, setSelected] = useState<QuoteRequest | null>(null);

  const quotes = db.quotations
    .filter((q) => normalizePhone(q.phone) === currentPhone)
    .slice()
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-[21px] font-black text-navy sm:text-[24px]">استعلام‌های من</h2>
          <p className="mt-1.5 text-[12px] leading-6 text-muted">درخواست‌های استعلام سازمانی ثبت‌شده و وضعیت بررسی آن‌ها.</p>
        </div>
        <Link to="/quote" className="btn btn-accent btn-sm self-start sm:self-auto">
          <Plus className="h-4 w-4" aria-hidden="true" />
          ثبت درخواست جدید
        </Link>
      </div>

      {quotes.length === 0 ? (
        <div className="mt-5">
          <EmptyState
            icon={<FileText className="h-6 w-6" aria-hidden="true" />}
            title="هنوز درخواست استعلامی ثبت نکرده‌اید"
            description="برای دریافت پیش‌فاکتور سازمانی، محصولات موردنیاز را انتخاب کنید و اطلاعات پروژه را تکمیل نمایید."
            action={<Link to="/quote" className="btn btn-accent">ثبت درخواست استعلام قیمت</Link>}
          />
        </div>
      ) : (
        <div className="glass mt-5 overflow-hidden rounded-[28px] p-2 sm:p-3">
          <div className="flex items-center justify-between gap-2 px-3 pb-1 pt-3 sm:px-4">
            <h3 className="text-[13px] font-bold text-navy">فهرست درخواست‌ها</h3>
            <span className="text-[10.5px] text-muted">{formatNumber(quotes.length)} درخواست نمایشی</span>
          </div>
          <ul className="divide-y divide-navy/[0.05]">
            {quotes.map((quote) => {
              const totalQty = quote.items.reduce((sum, item) => sum + item.qty, 0);
              return (
                <li key={quote.id} className="flex flex-col gap-3 px-3 py-4 sm:px-4 lg:flex-row lg:items-center lg:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[12.5px] font-bold text-navy" dir="ltr">{quote.ref}</span>
                      <QuoteStatusBadge status={quote.status} />
                    </div>
                    <p className="mt-2 text-[12.5px] font-medium text-ink/80">{quote.companyName}</p>
                    <p className="mt-1 text-[10.5px] leading-5 text-muted">
                      ثبت: {formatDate(quote.createdAt)} · {formatNumber(quote.items.length)} قلم کالا · مجموع {formatNumber(totalQty)} عدد
                      {quote.files.length > 0 ? ` · ${formatNumber(quote.files.length)} مدرک ضمیمه` : ''}
                    </p>
                    {quote.adminNote ? (
                      <p className="mt-2 line-clamp-1 rounded-[14px] border border-white/50 bg-white/35 px-3 py-1.5 text-[10.5px] text-navy/80">
                        پیام کارشناسان: {quote.adminNote}
                      </p>
                    ) : null}
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <button type="button" onClick={() => setSelected(quote)} className="btn btn-outline btn-sm h-9 px-3 text-[11px]">
                      مشاهده جزئیات
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? `جزئیات استعلام ${selected.ref}` : 'جزئیات استعلام'}
        description={selected ? `ثبت‌شده در ${formatDate(selected.createdAt)} — داده نمایشی` : undefined}
        size="lg"
        footer={<button type="button" onClick={() => setSelected(null)} className="btn btn-accent">بستن</button>}
      >
        {selected ? (
          <div className="space-y-5">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="glass-inset rounded-[20px] p-4">
                <p className="text-[10.5px] text-muted">وضعیت درخواست</p>
                <div className="mt-2"><QuoteStatusBadge status={selected.status} /></div>
                <p className="mt-2.5 text-[10px] leading-5 text-muted/80">آخرین به‌روزرسانی: {formatDateTime(selected.updatedAt)}</p>
              </div>
              <div className="glass-inset rounded-[20px] p-4">
                <p className="text-[10.5px] text-muted">شرکت / سازمان</p>
                <p className="mt-1.5 text-[12.5px] font-semibold leading-6 text-navy">{selected.companyName}</p>
                <p className="mt-1 text-[10.5px] text-muted">رابط: {selected.contactName}</p>
              </div>
            </div>

            {selected.adminNote ? (
              <div className={`rounded-[20px] border p-4 ${selected.status === 'rejected' ? 'border-danger-100 bg-danger-50/80' : 'border-white/55 bg-white/35'}`}>
                <p className={`text-[11.5px] font-semibold ${selected.status === 'rejected' ? 'text-danger-700' : 'text-navy'}`}>پیام کارشناسان (نمایشی)</p>
                <p className={`mt-1.5 text-[12px] leading-7 ${selected.status === 'rejected' ? 'text-danger-700/85' : 'text-muted'}`}>{selected.adminNote}</p>
              </div>
            ) : null}

            <div>
              <h3 className="text-[12.5px] font-bold text-navy">اقلام درخواستی</h3>
              <ul className="glass-inset mt-2.5 divide-y divide-navy/[0.05] overflow-hidden rounded-[20px]">
                {selected.items.map((item) => (
                  <li key={`${item.productId}-${item.model}`} className="flex items-center justify-between gap-3 px-4 py-3.5">
                    <div className="min-w-0">
                      <p className="line-clamp-2 text-[12px] font-semibold leading-6 text-navy">{item.name}</p>
                      <p className="mt-0.5 text-[10.5px] text-muted">{item.brandName} · <span className="font-mono" dir="ltr">{item.model}</span></p>
                    </div>
                    <span className="shrink-0 rounded-full bg-white/65 px-3 py-1.5 text-[11px] font-bold text-navy">{formatNumber(item.qty)} عدد</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="glass-inset rounded-[20px] p-4">
                <p className="text-[10.5px] text-muted">محل تحویل</p>
                <p className="mt-1.5 text-[12px] font-medium leading-6 text-ink/85">{selected.deliveryLocation}</p>
              </div>
              <div className="glass-inset rounded-[20px] p-4">
                <p className="text-[10.5px] text-muted">اطلاعات تماس</p>
                <p className="mt-1.5 text-[12px] font-medium leading-6 text-ink/85">
                  {formatPhone(selected.phone)}
                  <br />
                  <span dir="ltr">{selected.email}</span>
                </p>
              </div>
            </div>

            <div className="glass-inset rounded-[20px] p-4">
              <p className="text-[10.5px] text-muted">توضیحات پروژه</p>
              <p className="mt-1.5 text-[12px] leading-7 text-ink/80">{selected.projectDescription}</p>
            </div>

            <div>
              <h3 className="flex items-center gap-2 text-[12.5px] font-bold text-navy">
                <FolderOpen className="h-4 w-4 text-navy/50" aria-hidden="true" />
                مدارک فنی ضمیمه
              </h3>
              {selected.files.length === 0 ? (
                <p className="mt-2 text-[11.5px] text-muted">مدرکی ضمیمه نشده است.</p>
              ) : (
                <ul className="mt-2.5 space-y-2">
                  {selected.files.map((file, index) => (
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
              <p className="mt-2 text-[10px] leading-5 text-muted/80">در نسخه نمایشی فقط اطلاعات فایل‌ها ذخیره شده است.</p>
            </div>

            <p className="rounded-[18px] border border-warning-100/80 bg-warning-50/75 px-3.5 py-3 text-[10.5px] leading-6 text-warning-700">
              برای مشاهده گردش کامل وضعیت، درخواست‌های نمونه سربرگ و صفحه تأیید را ببینید. تغییر وضعیت در این نسخه از پنل مدیریت انجام می‌شود.
            </p>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
