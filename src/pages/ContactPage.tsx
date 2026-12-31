import { useEffect, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Headphones,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useToast } from '../context/ToastContext';
import { DEMO_CONTACT, SUPPORT_CATEGORIES } from '../data/constants';
import { formatNumber } from '../lib/format';
import {
  cleanErrors,
  hasErrors,
  normalizePhone,
  validateEmail,
  validatePhone,
  type FormErrors,
} from '../lib/validation';
import type { SupportTicket } from '../types';
import { Breadcrumbs } from '../components/ui/Primitives';

interface ContactForm {
  fullName: string;
  phone: string;
  email: string;
  category: string;
  subject: string;
  description: string;
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="mt-1.5 text-[11px] font-medium leading-5 text-danger-600">
      {message}
    </p>
  );
}

export default function ContactPage() {
  const [searchParams] = useSearchParams();
  const isConsultation = searchParams.get('type') === 'consultation';
  const { db, addTicket } = useData();
  const { isLoggedIn } = useAuth();
  const toast = useToast();

  const [form, setForm] = useState<ContactForm>(() => ({
    fullName: isLoggedIn ? db.user.profile.fullName : '',
    phone: isLoggedIn ? db.user.profile.phone : '',
    email: isLoggedIn ? db.user.profile.email : '',
    category: isConsultation ? 'مشاوره فنی' : SUPPORT_CATEGORIES[0],
    subject: isConsultation ? 'درخواست مشاوره فنی برای انتخاب محصول' : '',
    description: '',
  }));
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [ticket, setTicket] = useState<SupportTicket | null>(null);

  useEffect(() => {
    if (isConsultation) {
      setForm((prev) => ({
        ...prev,
        category: 'مشاوره فنی',
        subject: prev.subject || 'درخواست مشاوره فنی برای انتخاب محصول',
      }));
    }
  }, [isConsultation]);

  const updateField = (field: keyof ContactForm, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    if (form.fullName.trim().length < 3) next.fullName = 'نام و نام خانوادگی را کامل وارد کنید.';
    const phoneError = validatePhone(form.phone, true);
    if (phoneError) next.phone = phoneError;
    const emailError = validateEmail(form.email, false);
    if (emailError) next.email = emailError;
    if (!form.category) next.category = 'موضوع درخواست را انتخاب کنید.';
    if (form.subject.trim().length < 4) next.subject = 'عنوان درخواست را وارد کنید (حداقل ۴ کاراکتر).';
    if (form.description.trim().length < 10) next.description = 'شرح درخواست را کامل‌تر بنویسید (حداقل ۱۰ کاراکتر).';
    return cleanErrors(next);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (submitting) return;
    const nextErrors = validate();
    if (hasErrors(nextErrors)) {
      setErrors(nextErrors);
      toast.error('لطفاً خطاهای فرم را برطرف کنید.');
      window.setTimeout(() => {
        const firstInvalid = document.querySelector<HTMLElement>('[aria-invalid="true"]');
        firstInvalid?.focus();
        firstInvalid?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 60);
      return;
    }
    setSubmitting(true);
    try {
      await new Promise((resolve) => window.setTimeout(resolve, 700));
      const created = addTicket({
        subject: form.subject.trim(),
        category: form.category,
        priority: isConsultation ? 'high' : 'medium',
        description: form.description.trim(),
        contactName: form.fullName.trim(),
        phone: normalizePhone(form.phone),
        email: form.email.trim(),
      });
      setTicket(created);
      toast.success('درخواست شما با موفقیت ثبت شد.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      toast.error('ثبت درخواست با خطا مواجه شد. لطفاً دوباره تلاش کنید.');
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setTicket(null);
    setErrors({});
    setForm((prev) => ({
      ...prev,
      category: isConsultation ? 'مشاوره فنی' : SUPPORT_CATEGORIES[0],
      subject: isConsultation ? 'درخواست مشاوره فنی برای انتخاب محصول' : '',
      description: '',
    }));
  };

  return (
    <div className="container-page py-7 lg:py-9">
      <Breadcrumbs items={[{ label: 'تماس با ما' }]} />

      <div className="max-w-3xl">
        <span className="section-eyebrow">{isConsultation ? 'مشاوره فنی' : 'پشتیبانی و ارتباط'}</span>
        <h1 className="page-title">{isConsultation ? 'درخواست مشاوره فنی' : 'تماس با WEG Iran'}</h1>
        <p className="page-lead mt-3">
          {isConsultation
            ? 'مشخصات بار، دور موردنیاز، شرایط محیطی و کاربرد تجهیز را برای ما بنویسید تا گزینه‌های مناسب بررسی شود.'
            : 'برای پرسش درباره محصولات، استعلام قیمت، سفارش‌ها یا خدمات پس از فروش، فرم زیر را تکمیل کنید. درخواست شما در بخش پشتیبانی حساب کاربری قابل پیگیری است.'}
        </p>
      </div>

      <div className="mt-7 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_336px] xl:gap-8">
        <section aria-label="فرم تماس و پشتیبانی">
          {ticket ? (
            <div className="glass overflow-hidden rounded-[30px] p-6 sm:p-8">
              <div className="relative flex items-start gap-4">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-success-50 text-success-600 ring-1 ring-white/70">
                  <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-[24px] font-black leading-[1.6] text-navy sm:text-[28px]">درخواست شما ثبت شد</h2>
                  <p className="mt-2 text-[13px] leading-8 text-muted">
                    درخواست پشتیبانی نمایشی شما ذخیره شد. پاسخ کارشناسان در بخش «درخواست‌های پشتیبانی» حساب کاربری نمایش داده می‌شود.
                  </p>
                  <p className="glass-inset mt-4 inline-flex flex-wrap items-center gap-2 rounded-full px-4 py-2 text-[11.5px]">
                    <span className="text-muted">شماره پیگیری نمایشی:</span>
                    <span className="font-mono font-bold text-accent-700" dir="ltr">{ticket.id.replace('ticket-', '').slice(-10).toUpperCase()}</span>
                  </p>
                </div>
              </div>

              <dl className="mt-6 grid gap-3 text-[12px] sm:grid-cols-2">
                <div className="glass-inset rounded-[20px] p-4">
                  <dt className="text-[10.5px] text-muted">موضوع درخواست</dt>
                  <dd className="mt-1.5 font-semibold leading-6 text-navy">{ticket.subject}</dd>
                </div>
                <div className="glass-inset rounded-[20px] p-4">
                  <dt className="text-[10.5px] text-muted">دسته‌بندی</dt>
                  <dd className="mt-1.5 font-semibold text-navy">{ticket.category}</dd>
                </div>
                <div className="glass-inset rounded-[20px] p-4 sm:col-span-2">
                  <dt className="text-[10.5px] text-muted">شرح درخواست</dt>
                  <dd className="mt-1.5 leading-7 text-ink/80">{ticket.description}</dd>
                </div>
              </dl>

              <div className="mt-6 flex flex-col gap-2 sm:flex-row">
                <Link to="/account/support" className="btn btn-accent">
                  مشاهده در حساب کاربری
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                </Link>
                <button type="button" onClick={resetForm} className="btn btn-outline">ثبت درخواست جدید</button>
                <Link to="/products" className="btn btn-ghost text-[12px]">بازگشت به کاتالوگ</Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="glass rounded-[30px] p-5 sm:p-7">
              <div className="flex items-start gap-3">
                <span className="glass-inset flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-navy">
                  <Headphones className="h-[18px] w-[18px]" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-[15px] font-black text-navy">فرم درخواست</h2>
                  <p className="mt-0.5 text-[11px] leading-5 text-muted">فیلدهای ستاره‌دار الزامی هستند. در صورت ورود، اطلاعات تماس از حساب کاربری شما قرار داده می‌شود.</p>
                </div>
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-name" className="label">نام و نام خانوادگی <span className="text-danger-500">*</span></label>
                  <input
                    id="contact-name"
                    type="text"
                    value={form.fullName}
                    onChange={(event) => updateField('fullName', event.target.value)}
                    className="input"
                    placeholder="نام کامل"
                    autoComplete="name"
                    aria-invalid={Boolean(errors.fullName)}
                    aria-describedby={errors.fullName ? 'contact-name-error' : undefined}
                  />
                  <FieldError id="contact-name-error" message={errors.fullName} />
                </div>

                <div>
                  <label htmlFor="contact-phone" className="label">شماره تماس <span className="text-danger-500">*</span></label>
                  <input
                    id="contact-phone"
                    type="tel"
                    inputMode="tel"
                    value={form.phone}
                    onChange={(event) => updateField('phone', event.target.value)}
                    className="input"
                    placeholder="۰۹۱۲۱۲۳۴۵۶۷ یا ۰۲۱۱۲۳۴۵۶۷۸"
                    autoComplete="tel"
                    aria-invalid={Boolean(errors.phone)}
                    aria-describedby={errors.phone ? 'contact-phone-error' : undefined}
                  />
                  <FieldError id="contact-phone-error" message={errors.phone} />
                </div>

                <div>
                  <label htmlFor="contact-email" className="label">ایمیل <span className="text-[11px] font-normal text-muted">(اختیاری)</span></label>
                  <input
                    id="contact-email"
                    type="email"
                    value={form.email}
                    onChange={(event) => updateField('email', event.target.value)}
                    className="input"
                    placeholder="name@example.com"
                    autoComplete="email"
                    dir="ltr"
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'contact-email-error' : undefined}
                  />
                  <FieldError id="contact-email-error" message={errors.email} />
                </div>

                <div>
                  <label htmlFor="contact-category" className="label">دسته‌بندی درخواست <span className="text-danger-500">*</span></label>
                  <select
                    id="contact-category"
                    value={form.category}
                    onChange={(event) => updateField('category', event.target.value)}
                    className="select"
                    aria-invalid={Boolean(errors.category)}
                    aria-describedby={errors.category ? 'contact-category-error' : undefined}
                  >
                    {SUPPORT_CATEGORIES.map((category) => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </select>
                  <FieldError id="contact-category-error" message={errors.category} />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="contact-subject" className="label">عنوان درخواست <span className="text-danger-500">*</span></label>
                  <input
                    id="contact-subject"
                    type="text"
                    value={form.subject}
                    onChange={(event) => updateField('subject', event.target.value)}
                    className="input"
                    placeholder="موضوع را در یک جمله کوتاه بنویسید"
                    aria-invalid={Boolean(errors.subject)}
                    aria-describedby={errors.subject ? 'contact-subject-error' : undefined}
                  />
                  <FieldError id="contact-subject-error" message={errors.subject} />
                </div>

                <div className="sm:col-span-2">
                  <div className="flex items-center justify-between gap-2">
                    <label htmlFor="contact-description" className="label mb-0">شرح درخواست <span className="text-danger-500">*</span></label>
                    <span className="text-[10px] text-muted/75">{formatNumber(form.description.length)} / ۱۵۰۰ کاراکتر</span>
                  </div>
                  <textarea
                    id="contact-description"
                    value={form.description}
                    onChange={(event) => updateField('description', event.target.value)}
                    className="textarea mt-2 min-h-[8rem]"
                    maxLength={1500}
                    placeholder={
                      isConsultation
                        ? 'مثلاً: برای یک نوار نقاله با بار پیوسته به موتور ۷.۵ کیلووات ۱۵۰۰ دور نیاز داریم؛ شرایط محیطی دارای گردوغبار است.'
                        : 'پرسش یا درخواست خود را با جزئیات بنویسید.'
                    }
                    aria-invalid={Boolean(errors.description)}
                    aria-describedby={errors.description ? 'contact-description-error' : undefined}
                  />
                  <FieldError id="contact-description-error" message={errors.description} />
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-3 border-t border-navy/[0.06] pt-5 sm:flex-row sm:items-center sm:justify-between">
                <p className="flex items-start gap-2 text-[10.5px] leading-5 text-muted/85">
                  <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-navy/40" aria-hidden="true" />
                  اطلاعات فقط در همین مرورگر ذخیره می‌شود و به سروری ارسال نمی‌شود.
                </p>
                <button type="submit" disabled={submitting} className="btn btn-accent shrink-0">
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      در حال ثبت درخواست…
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" aria-hidden="true" />
                      ثبت درخواست
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </section>

        <aside className="glass rounded-[28px] p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[14px] font-black text-navy">اطلاعات تماس</h2>
            <span className="rounded-full bg-navy/[0.05] px-2.5 py-1 text-[10px] font-medium text-muted">نمایشی</span>
          </div>
          <ul className="mt-5 space-y-4 text-[12px] leading-6">
            <li className="flex gap-3">
              <Phone className="mt-1 h-4 w-4 shrink-0 text-navy/35" aria-hidden="true" />
              <div>
                <p className="text-[10.5px] text-muted">تلفن دفتر</p>
                <a href={DEMO_CONTACT.phoneHref} className="font-semibold text-navy transition-colors hover:text-accent-700">
                  <span dir="ltr">{DEMO_CONTACT.phoneDisplay}</span>
                </a>
                <p className="mt-0.5 text-[10.5px] text-muted">
                  موبایل: <a href={DEMO_CONTACT.mobileHref} className="font-medium text-ink/80"><span dir="ltr">{DEMO_CONTACT.mobileDisplay}</span></a>
                </p>
              </div>
            </li>
            <li className="flex gap-3">
              <Mail className="mt-1 h-4 w-4 shrink-0 text-navy/35" aria-hidden="true" />
              <div>
                <p className="text-[10.5px] text-muted">ایمیل</p>
                <a href={`mailto:${DEMO_CONTACT.email}`} className="font-semibold text-navy transition-colors hover:text-accent-700" dir="ltr">{DEMO_CONTACT.email}</a>
              </div>
            </li>
            <li className="flex gap-3">
              <MapPin className="mt-1 h-4 w-4 shrink-0 text-navy/35" aria-hidden="true" />
              <div>
                <p className="text-[10.5px] text-muted">نشانی</p>
                <p className="font-medium text-ink/80">{DEMO_CONTACT.address}</p>
              </div>
            </li>
            <li className="flex gap-3">
              <Clock className="mt-1 h-4 w-4 shrink-0 text-navy/35" aria-hidden="true" />
              <div>
                <p className="text-[10.5px] text-muted">ساعات پاسخ‌گویی</p>
                <p className="font-medium text-ink/80">{DEMO_CONTACT.hours}</p>
              </div>
            </li>
          </ul>

          <div className="mt-5 space-y-1 border-t border-navy/[0.06] pt-4">
            {[
              { to: '/quote', label: 'درخواست استعلام قیمت سازمانی' },
              { to: '/account/support', label: 'پیگیری درخواست‌های پشتیبانی' },
              { to: '/faq', label: 'سوالات متداول' },
            ].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="flex items-center justify-between gap-2 rounded-[16px] px-2.5 py-2.5 text-[12px] font-medium text-navy/80 transition-colors hover:bg-white/55 hover:text-navy"
              >
                {item.label}
                <ArrowLeft className="h-3.5 w-3.5 text-navy/35" aria-hidden="true" />
              </Link>
            ))}
          </div>

          <p className="mt-4 text-[10px] leading-5 text-muted/75">
            پاسخ‌گویی در این نسخه نمایشی است و فرم تماس به سرویس ایمیل یا پیامک واقعی متصل نیست.
          </p>
        </aside>
      </div>
    </div>
  );
}
