import { useMemo, useState } from 'react';
import { Eye, FileText, FolderOpen, Search } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { QUOTE_STATUS_LABELS } from '../../data/constants';
import { cn } from '../../lib/cn';
import { formatDate, formatDateTime, formatFileSize, formatNumber, formatPhone, normalizeSearch } from '../../lib/format';
import type { QuoteStatus } from '../../types';
import { Modal } from '../../components/ui/Modal';
import { EmptyState, QuoteStatusBadge } from '../../components/ui/Primitives';

const QUOTE_STATUSES = Object.keys(QUOTE_STATUS_LABELS) as QuoteStatus[];

export default function AdminQuotes() {
  const { db, updateQuote } = useData();
  const toast = useToast();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | QuoteStatus>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [statusDraft, setStatusDraft] = useState<QuoteStatus>('pending');
  const [noteDraft, setNoteDraft] = useState('');

  const selected = db.quotations.find((quote) => quote.id === selectedId) ?? null;

  const statusCounts = useMemo(() => {
    const counts: Record<QuoteStatus, number> = { pending: 0, reviewing: 0, sent: 0, accepted: 0, rejected: 0 };
    db.quotations.forEach((quote) => {
      counts[quote.status] += 1;
    });
    return counts;
  }, [db.quotations]);

  const filtered = useMemo(() => {
    const q = normalizeSearch(query);
    return db.quotations
      .slice()
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .filter((quote) => {
        if (statusFilter !== 'all' && quote.status !== statusFilter) return false;
        if (!q) return true;
        return normalizeSearch(`${quote.ref} ${quote.companyName} ${quote.contactName} ${quote.phone} ${quote.email}`).includes(q);
      });
  }, [db.quotations, query, statusFilter]);

  const openQuote = (quoteId: string) => {
    const quote = db.quotations.find((q) => q.id === quoteId);
    if (!quote) return;
    setSelectedId(quote.id);
    setStatusDraft(quote.status);
    setNoteDraft(quote.adminNote);
  };

  const handleSave = () => {
    if (!selected) return;
    if (statusDraft === selected.status && noteDraft.trim() === selected.adminNote) {
      toast.info('تغییری در وضعیت یا پیام کارشناسان ثبت نشده است.');
      return;
    }
    updateQuote(selected.id, { status: statusDraft, adminNote: noteDraft.trim() });
    toast.success(`استعلام ${selected.ref} به‌روزرسانی شد.`);
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-[20px] font-black leading-[1.7] text-navy sm:text-[23px]">مدیریت استعلام‌های قیمت</h2>
        <p className="mt-1.5 text-[12.5px] leading-6 text-muted">
          درخواست‌های استعلام سازمانی را بررسی کنید، وضعیت هر درخواست را تغییر دهید و پیام کارشناسان را ثبت کنید. تغییر وضعیت در حساب کاربری خریدار نمایش داده می‌شود.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 xl:grid-cols-6" role="group" aria-label="فیلتر سریع وضعیت استعلام‌ها">
        <button
          type="button"
          onClick={() => setStatusFilter('all')}
          aria-pressed={statusFilter === 'all'}
          className={cn(
            'rounded-2xl border p-3 text-right transition-all',
            statusFilter === 'all' ? 'border-brand bg-brand text-white shadow-soft' : 'border-white/65 bg-white/45 hover:bg-white/75',
          )}
        >
          <p className="text-xl font-black">{formatNumber(db.quotations.length)}</p>
          <p className={cn('mt-1 text-[11px] font-medium', statusFilter === 'all' ? 'text-white/70' : 'text-muted')}>همه درخواست‌ها</p>
        </button>
        {QUOTE_STATUSES.map((status) => {
          const active = statusFilter === status;
          return (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(active ? 'all' : status)}
              aria-pressed={active}
              className={cn(
                'rounded-2xl border p-3 text-right transition-all',
                active ? 'border-navy/15 bg-white/85 ring-1 ring-navy/25' : 'border-white/65 bg-white/45 hover:bg-white/75',
              )}
            >
              <p className="text-xl font-black text-navy">{formatNumber(statusCounts[status])}</p>
              <p className="mt-1 text-[11px] font-medium text-muted">{QUOTE_STATUS_LABELS[status]}</p>
            </button>
          );
        })}
      </div>

      <div className="card p-3.5">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <label className="relative flex-1">
            <span className="sr-only">جستجوی استعلام</span>
            <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="input h-11 pr-9 text-[12.5px]"
              placeholder="جستجو با شماره پیگیری، شرکت، رابط یا اطلاعات تماس…"
            />
          </label>
          <p className="shrink-0 text-[11.5px] text-muted">
            نمایش <strong className="font-bold text-ink">{formatNumber(filtered.length)}</strong> از {formatNumber(db.quotations.length)} درخواست
          </p>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<FileText className="h-6 w-6" aria-hidden="true" />}
          title={db.quotations.length === 0 ? 'هنوز درخواست استعلامی ثبت نشده است' : 'درخواستی با این شرایط پیدا نشد'}
          description={db.quotations.length === 0 ? 'درخواست‌های ثبت‌شده از سوی خریداران سازمانی در این بخش نمایش داده می‌شوند.' : 'عبارت جستجو یا فیلتر وضعیت را تغییر دهید.'}
          action={
            db.quotations.length > 0 ? (
              <button type="button" onClick={() => { setQuery(''); setStatusFilter('all'); }} className="btn btn-navy">حذف فیلترها</button>
            ) : undefined
          }
        />
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table min-w-[980px]">
            <thead>
              <tr>
                <th>شماره پیگیری</th>
                <th>شرکت / رابط پروژه</th>
                <th>اقلام</th>
                <th>تاریخ ثبت</th>
                <th>وضعیت</th>
                <th>عملیات</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((quote) => {
                const totalQty = quote.items.reduce((sum, item) => sum + item.qty, 0);
                return (
                  <tr key={quote.id}>
                    <td>
                      <span className="font-mono text-[12px] font-bold text-ink" dir="ltr">{quote.ref}</span>
                      {quote.files.length > 0 ? (
                        <p className="mt-1 text-[10.5px] text-muted">{formatNumber(quote.files.length)} مدرک ضمیمه</p>
                      ) : null}
                    </td>
                    <td>
                      <p className="max-w-[230px] truncate text-[12px] font-bold text-ink">{quote.companyName}</p>
                      <p className="mt-0.5 text-[10.5px] text-muted">{quote.contactName} · {formatPhone(quote.phone)}</p>
                    </td>
                    <td className="text-[12px] text-ink">
                      {formatNumber(quote.items.length)} قلم
                      <p className="mt-0.5 text-[10.5px] text-muted">مجموع {formatNumber(totalQty)} عدد</p>
                    </td>
                    <td className="whitespace-nowrap text-[11.5px] text-muted">{formatDate(quote.createdAt)}</td>
                    <td><QuoteStatusBadge status={quote.status} /></td>
                    <td>
                      <button type="button" onClick={() => openQuote(quote.id)} className="btn btn-outline btn-sm px-2.5">
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        بررسی درخواست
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
        title={selected ? `بررسی استعلام ${selected.ref}` : 'بررسی استعلام'}
        description="جزئیات درخواست، اقلام، مدارک و به‌روزرسانی وضعیت"
        size="xl"
        footer={
          <button type="button" onClick={() => setSelectedId(null)} className="btn btn-navy">بستن</button>
        }
      >
        {selected ? (
          <div className="space-y-5">
            <section className="rounded-xl border border-navy-100 bg-navy-50/60 p-4" aria-labelledby="quote-review-title">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 id="quote-review-title" className="text-[13px] font-black text-navy">بررسی و پاسخ کارشناسان</h3>
                <QuoteStatusBadge status={selected.status} />
              </div>
              <div className="mt-3 grid gap-3 sm:grid-cols-[220px_minmax(0,1fr)]">
                <div>
                  <label htmlFor="admin-quote-status" className="label text-[12px]">وضعیت درخواست</label>
                  <select
                    id="admin-quote-status"
                    value={statusDraft}
                    onChange={(event) => setStatusDraft(event.target.value as QuoteStatus)}
                    className="select"
                  >
                    {QUOTE_STATUSES.map((status) => (
                      <option key={status} value={status}>{QUOTE_STATUS_LABELS[status]}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="admin-quote-note" className="label text-[12px]">پیام / یادداشت کارشناسان (برای خریدار نمایش داده می‌شود)</label>
                  <textarea
                    id="admin-quote-note"
                    value={noteDraft}
                    onChange={(event) => setNoteDraft(event.target.value)}
                    className="textarea min-h-[5rem]"
                    placeholder="مثلاً: پیش‌فاکتور نمایشی صادر شد؛ اعتبار قیمت ۷ روز است."
                    maxLength={800}
                  />
                </div>
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <p className="text-[10.5px] text-muted">آخرین به‌روزرسانی: {formatDateTime(selected.updatedAt)}</p>
                <button type="button" onClick={handleSave} className="btn btn-accent btn-sm">
                  ذخیره وضعیت و پیام
                </button>
              </div>
            </section>

            <div className="grid gap-4 md:grid-cols-2">
              <section className="admin-tile p-4">
                <h3 className="text-[12.5px] font-bold text-navy">اطلاعات درخواست‌کننده</h3>
                <dl className="mt-2.5 space-y-2 text-[12px] leading-6">
                  <div className="flex justify-between gap-3"><dt className="text-muted">شرکت / سازمان</dt><dd className="text-left font-bold text-ink">{selected.companyName}</dd></div>
                  <div className="flex justify-between gap-3"><dt className="text-muted">رابط پروژه</dt><dd className="font-medium text-ink">{selected.contactName}</dd></div>
                  <div className="flex justify-between gap-3"><dt className="text-muted">تلفن</dt><dd className="font-medium text-ink">{formatPhone(selected.phone)}</dd></div>
                  <div className="flex justify-between gap-3"><dt className="text-muted">ایمیل</dt><dd className="truncate text-left font-medium text-ink" dir="ltr">{selected.email}</dd></div>
                  <div className="border-t border-navy/[0.06] pt-2"><dt className="text-muted">محل تحویل</dt><dd className="mt-1 font-medium text-ink">{selected.deliveryLocation}</dd></div>
                </dl>
              </section>

              <section className="admin-tile p-4">
                <h3 className="text-[12.5px] font-bold text-navy">توضیحات پروژه</h3>
                <p className="mt-2.5 text-[12.5px] leading-7 text-muted">{selected.projectDescription}</p>
                <div className="mt-3 border-t border-navy/[0.06] pt-3">
                  <h4 className="flex items-center gap-2 text-[12px] font-bold text-navy">
                    <FolderOpen className="h-4 w-4" aria-hidden="true" />
                    مدارک ضمیمه (فقط اطلاعات فایل)
                  </h4>
                  {selected.files.length === 0 ? (
                    <p className="mt-1.5 text-[11.5px] text-muted">مدرکی ضمیمه نشده است.</p>
                  ) : (
                    <ul className="mt-2 space-y-2">
                      {selected.files.map((file, index) => (
                        <li key={`${file.name}-${index}`} className="flex items-center gap-2.5 rounded-lg border border-white/60 bg-white/45 px-3 py-2">
                          <FileText className="h-4 w-4 shrink-0 text-navy-400" aria-hidden="true" />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[11.5px] font-medium text-ink">{file.name}</span>
                            <span className="block text-[10px] text-muted">{formatFileSize(file.size)}</span>
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </section>
            </div>

            <section>
              <h3 className="text-[12.5px] font-bold text-navy">اقلام درخواستی</h3>
              <ul className="mt-2 divide-y divide-navy/[0.05] rounded-2xl border border-white/60 bg-white/25">
                {selected.items.map((item) => (
                  <li key={`${item.productId}-${item.model}`} className="flex items-center justify-between gap-3 px-3.5 py-3">
                    <div className="min-w-0">
                      <p className="line-clamp-2 text-[12.5px] font-bold leading-6 text-ink">{item.name}</p>
                      <p className="mt-0.5 text-[11px] text-muted">{item.brandName} · <span className="font-mono" dir="ltr">{item.model}</span></p>
                    </div>
                    <span className="badge badge-navy shrink-0 px-2.5 py-1.5">{formatNumber(item.qty)} عدد</span>
                  </li>
                ))}
              </ul>
            </section>

            <p className="rounded-lg bg-warning-50 px-3 py-2.5 text-[11px] leading-6 text-warning-700">
              وضعیت‌ها و پیام‌های ثبت‌شده نمایشی هستند و اعلان ایمیل یا پیامکی واقعی ارسال نمی‌شود. در نسخه عملیاتی، تغییر وضعیت باید در بک‌اند ثبت و به خریدار اطلاع داده شود.
            </p>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
