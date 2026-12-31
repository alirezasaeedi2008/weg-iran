import { useState, type FormEvent } from 'react';
import { AlertTriangle, Headphones, Loader2, Plus, Send } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import {
  SUPPORT_CATEGORIES,
  TICKET_PRIORITY_LABELS,
  TICKET_STATUS_LABELS,
} from '../../data/constants';
import { cn } from '../../lib/cn';
import { formatDate, formatPhone } from '../../lib/format';
import { cleanErrors, hasErrors, normalizePhone, type FormErrors } from '../../lib/validation';
import type { TicketPriority } from '../../types';
import { Modal } from '../../components/ui/Modal';
import { EmptyState, TicketStatusBadge } from '../../components/ui/Primitives';

interface TicketForm {
  subject: string;
  category: string;
  priority: TicketPriority;
  description: string;
}

const priorityTone: Record<TicketPriority, string> = {
  low: 'badge-muted',
  medium: 'badge-info',
  high: 'badge-danger',
};

export default function AccountSupport() {
  const { db, addTicket } = useData();
  const { phone } = useAuth();
  const toast = useToast();
  const currentPhone = normalizePhone(phone ?? '');
  const tickets = db.tickets
    .filter((ticket) => (ticket.phone ? normalizePhone(ticket.phone) === currentPhone : currentPhone === '09121234567'))
    .slice()
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState<TicketForm>({
    subject: '',
    category: SUPPORT_CATEGORIES[0],
    priority: 'medium',
    description: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});

  const updateField = <K extends keyof TicketForm>(field: K, value: TicketForm[K]) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const openModal = () => {
    setForm({ subject: '', category: SUPPORT_CATEGORIES[0], priority: 'medium', description: '' });
    setErrors({});
    setModalOpen(true);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (submitting) return;
    const next: FormErrors = {};
    if (form.subject.trim().length < 4) next.subject = 'عنوان درخواست را وارد کنید (حداقل ۴ کاراکتر).';
    if (!form.category) next.category = 'دسته‌بندی را انتخاب کنید.';
    if (form.description.trim().length < 10) next.description = 'شرح درخواست را کامل‌تر بنویسید (حداقل ۱۰ کاراکتر).';
    const cleaned = cleanErrors(next);
    if (hasErrors(cleaned)) {
      setErrors(cleaned);
      toast.error('لطفاً خطاهای فرم را برطرف کنید.');
      return;
    }
    setSubmitting(true);
    try {
      await new Promise((resolve) => window.setTimeout(resolve, 600));
      addTicket({
        subject: form.subject.trim(),
        category: form.category,
        priority: form.priority,
        description: form.description.trim(),
        contactName: db.user.profile.fullName,
        phone: db.user.profile.phone,
        email: db.user.profile.email,
      });
      setModalOpen(false);
      toast.success('درخواست پشتیبانی جدید ثبت شد.');
    } catch {
      toast.error('ثبت درخواست با خطا مواجه شد. لطفاً دوباره تلاش کنید.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-[21px] font-black text-navy sm:text-[24px]">درخواست‌های پشتیبانی</h2>
          <p className="mt-1.5 text-[12px] leading-6 text-muted">
            پرسش‌ها و درخواست‌های پشتیبانی خود را ثبت و وضعیت آن‌ها را پیگیری کنید.
          </p>
        </div>
        <button type="button" onClick={openModal} className="btn btn-accent btn-sm self-start sm:self-auto">
          <Plus className="h-4 w-4" aria-hidden="true" />
          درخواست پشتیبانی جدید
        </button>
      </div>

      {tickets.length === 0 ? (
        <div className="mt-5">
          <EmptyState
            icon={<Headphones className="h-6 w-6" aria-hidden="true" />}
            title="هنوز درخواست پشتیبانی ثبت نکرده‌اید"
            description="برای مشاوره فنی، پیگیری سفارش یا خدمات پس از فروش، درخواست خود را ثبت کنید تا در این بخش پیگیری شود."
            action={
              <button type="button" onClick={openModal} className="btn btn-accent">
                <Plus className="h-4 w-4" aria-hidden="true" />
                ثبت درخواست پشتیبانی
              </button>
            }
          />
        </div>
      ) : (
        <div className="mt-5 space-y-3.5">
          {tickets.map((ticket) => (
            <article key={ticket.id} className="glass rounded-[26px] p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[14px] font-bold leading-6 text-navy">{ticket.subject}</span>
                    <TicketStatusBadge status={ticket.status} />
                  </div>
                  <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted">
                    <span>دسته: {ticket.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>ثبت: {formatDate(ticket.createdAt)}</span>
                    <span aria-hidden="true">·</span>
                    <span>شناسه نمایشی: <span className="font-mono" dir="ltr">{ticket.id.replace('ticket-', '').slice(-8).toUpperCase()}</span></span>
                  </p>
                </div>
                <span className={cn('badge shrink-0 self-start', priorityTone[ticket.priority])}>
                  <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                  اولویت: {TICKET_PRIORITY_LABELS[ticket.priority]}
                </span>
              </div>

              <p className="mt-3 text-[12.5px] leading-7 text-muted">{ticket.description}</p>

              {ticket.contactName || ticket.phone ? (
                <p className="mt-2.5 text-[11px] text-muted">
                  ثبت‌شده توسط {ticket.contactName || db.user.profile.fullName}
                  {ticket.phone ? <> · {formatPhone(ticket.phone)}</> : null}
                </p>
              ) : null}

              {ticket.response ? (
                <div className="mt-4 rounded-[20px] border border-success-500/15 bg-success-50/75 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[12px] font-bold text-success-700">پاسخ کارشناسان (نمایشی)</p>
                    <span className="badge bg-white/65 text-success-700">{TICKET_STATUS_LABELS.answered}</span>
                  </div>
                  <p className="mt-1.5 text-[12px] leading-7 text-success-700/90">{ticket.response}</p>
                </div>
              ) : (
                <div className="glass-inset mt-4 flex items-start gap-2 rounded-[18px] px-3.5 py-3 text-[10.5px] leading-5 text-muted">
                  <Headphones className="mt-0.5 h-3.5 w-3.5 shrink-0 text-navy/40" aria-hidden="true" />
                  این درخواست در صف بررسی نمایشی قرار دارد؛ پاسخ کارشناسان پس از بررسی در همین بخش نمایش داده می‌شود.
                </div>
              )}
            </article>
          ))}
        </div>
      )}

      <p className="glass-inset mt-4 rounded-[20px] px-4 py-3 text-[10.5px] leading-6 text-muted">
        گردش کار پشتیبانی در این نسخه نمایشی است؛ درخواست‌ها به سرویس تیکت واقعی متصل نیستند و پاسخ‌ها صرفاً برای نمایش وضعیت‌ها هستند.
      </p>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="درخواست پشتیبانی جدید"
        description="فیلدهای ستاره‌دار الزامی هستند. اطلاعات تماس از حساب کاربری نمایشی شما استفاده می‌شود."
        size="lg"
      >
        <form onSubmit={handleSubmit} noValidate className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="ticket-subject" className="label">
              عنوان درخواست <span className="text-danger-500">*</span>
            </label>
            <input
              id="ticket-subject"
              type="text"
              value={form.subject}
              onChange={(event) => updateField('subject', event.target.value)}
              className="input"
              placeholder="موضوع را در یک جمله کوتاه بنویسید"
              aria-invalid={Boolean(errors.subject)}
            />
            {errors.subject ? <p role="alert" className="mt-1.5 text-[11.5px] font-medium text-danger-600">{errors.subject}</p> : null}
          </div>

          <div>
            <label htmlFor="ticket-category" className="label">
              دسته‌بندی <span className="text-danger-500">*</span>
            </label>
            <select
              id="ticket-category"
              value={form.category}
              onChange={(event) => updateField('category', event.target.value)}
              className="select"
            >
              {SUPPORT_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="ticket-priority" className="label">
              اولویت
            </label>
            <select
              id="ticket-priority"
              value={form.priority}
              onChange={(event) => updateField('priority', event.target.value as TicketPriority)}
              className="select"
            >
              <option value="low">{TICKET_PRIORITY_LABELS.low}</option>
              <option value="medium">{TICKET_PRIORITY_LABELS.medium}</option>
              <option value="high">{TICKET_PRIORITY_LABELS.high}</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="ticket-description" className="label">
              شرح درخواست <span className="text-danger-500">*</span>
            </label>
            <textarea
              id="ticket-description"
              value={form.description}
              onChange={(event) => updateField('description', event.target.value)}
              className="textarea min-h-[7rem]"
              placeholder="جزئیات درخواست، شماره سفارش یا استعلام (در صورت وجود) و هر نکته مرتبط را بنویسید."
              aria-invalid={Boolean(errors.description)}
            />
            {errors.description ? <p role="alert" className="mt-1.5 text-[11.5px] font-medium text-danger-600">{errors.description}</p> : null}
          </div>

          <p className="glass-inset rounded-[18px] px-3.5 py-3 text-[10.5px] leading-5 text-muted sm:col-span-2">
            ثبت‌کننده: {db.user.profile.fullName} · {formatPhone(db.user.profile.phone)} · <span dir="ltr">{db.user.profile.email}</span>
          </p>

          <div className="flex flex-col-reverse gap-2 border-t border-navy/[0.06] pt-4 sm:col-span-2 sm:flex-row sm:justify-end">
            <button type="button" onClick={() => setModalOpen(false)} className="btn btn-outline">
              انصراف
            </button>
            <button type="submit" disabled={submitting} className="btn btn-accent">
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  در حال ثبت درخواست…
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" aria-hidden="true" />
                  ثبت درخواست پشتیبانی
                </>
              )}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
