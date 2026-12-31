import { useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  FileText,
  Info,
  Loader2,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';
import { formatFileSize, formatNumber, salesModeLabels } from '../lib/format';
import {
  cleanErrors,
  hasErrors,
  normalizePhone,
  validateEmail,
  validatePhone,
  type FormErrors,
} from '../lib/validation';
import type { Product, QuoteItem, UploadedFileMeta } from '../types';
import { ProductPickerModal } from '../components/products/ProductPickerModal';
import { Breadcrumbs, EmptyState, QuantityStepper } from '../components/ui/Primitives';
import { MotorVisual } from '../components/visuals/MotorVisual';

const MAX_FILES = 3;
const MAX_FILE_SIZE = 5 * 1024 * 1024;

interface QuoteForm {
  companyName: string;
  contactName: string;
  phone: string;
  email: string;
  projectDescription: string;
  deliveryLocation: string;
}

interface DraftItem {
  product: Product;
  qty: number;
  brandName: string;
  brandSlug: string;
  categorySlug: string;
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="mt-1.5 text-[11px] font-medium leading-5 text-danger-600">
      {message}
    </p>
  );
}

const steps = [
  { n: '۱', label: 'انتخاب محصولات', active: true },
  { n: '۲', label: 'اطلاعات پروژه', active: false },
  { n: '۳', label: 'دریافت پیش‌فاکتور', active: false },
];

export default function QuotePage() {
  const { db, addQuote } = useData();
  const { isLoggedIn } = useAuth();
  const { quoteDraft, updateQuoteQty, removeFromQuote, clearQuoteDraft } = useStore();
  const toast = useToast();
  const navigate = useNavigate();
  const defaultAddress = isLoggedIn ? db.user.addresses.find((a) => a.isDefault) ?? db.user.addresses[0] : undefined;

  const [pickerOpen, setPickerOpen] = useState(false);
  const [files, setFiles] = useState<UploadedFileMeta[]>([]);
  const [fileError, setFileError] = useState('');
  const [itemsError, setItemsError] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState<QuoteForm>(() => ({
    companyName: isLoggedIn ? db.user.company.name : '',
    contactName: isLoggedIn ? db.user.profile.fullName : '',
    phone: isLoggedIn ? db.user.profile.phone : '',
    email: isLoggedIn ? db.user.company.email || db.user.profile.email : '',
    projectDescription: '',
    deliveryLocation: defaultAddress ? `${defaultAddress.province}، ${defaultAddress.city}` : '',
  }));

  const draftItems = useMemo<DraftItem[]>(() => {
    const items: DraftItem[] = [];
    quoteDraft.forEach((line) => {
      const product = db.products.find((p) => p.id === line.productId && p.active);
      if (!product) return;
      const brand = db.brands.find((b) => b.id === product.brandId);
      const category = db.categories.find((c) => c.id === product.categoryId);
      items.push({
        product,
        qty: line.qty,
        brandName: brand?.name ?? '',
        brandSlug: brand?.slug ?? 'default',
        categorySlug: category?.slug ?? '',
      });
    });
    return items;
  }, [quoteDraft, db.products, db.brands, db.categories]);

  const totalQty = draftItems.reduce((sum, item) => sum + item.qty, 0);
  const estimatedTotal = draftItems.reduce((sum, item) => {
    if (item.product.price !== null && item.product.salesMode !== 'quote') return sum + item.product.price * item.qty;
    return sum;
  }, 0);
  const pricedCount = draftItems.filter((item) => item.product.price !== null && item.product.salesMode !== 'quote').length;

  const updateField = (field: keyof QuoteForm, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const handleFiles = (event: ChangeEvent<HTMLInputElement>) => {
    const incoming = Array.from(event.target.files ?? []);
    event.target.value = '';
    if (incoming.length === 0) return;
    const errorsList: string[] = [];
    const accepted: UploadedFileMeta[] = [];
    incoming.forEach((file) => {
      if (file.size > MAX_FILE_SIZE) {
        errorsList.push(`«${file.name}» بزرگ‌تر از ۵ مگابایت است.`);
        return;
      }
      accepted.push({ name: file.name, size: file.size, type: file.type || 'نامشخص' });
    });
    const merged = [...files, ...accepted];
    if (merged.length > MAX_FILES) {
      errorsList.push(`حداکثر ${formatNumber(MAX_FILES)} فایل قابل ضمیمه است؛ فایل‌های اضافه پذیرفته نشد.`);
    }
    setFiles(merged.slice(0, MAX_FILES));
    setFileError(errorsList.join(' '));
  };

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    if (form.companyName.trim().length < 2) next.companyName = 'نام شرکت یا سازمان الزامی است.';
    if (form.contactName.trim().length < 3) next.contactName = 'نام و نام خانوادگی رابط پروژه را کامل وارد کنید.';
    const phoneError = validatePhone(form.phone, true);
    if (phoneError) next.phone = phoneError;
    const emailError = validateEmail(form.email, true);
    if (emailError) next.email = emailError;
    if (form.deliveryLocation.trim().length < 5) next.deliveryLocation = 'محل تحویل را وارد کنید (مثلاً شهر و استان).';
    if (form.projectDescription.trim().length < 10) next.projectDescription = 'توضیحات پروژه را کامل‌تر بنویسید (حداقل ۱۰ کاراکتر).';
    return cleanErrors(next);
  };

  const focusFirstInvalid = () => {
    window.setTimeout(() => {
      const firstInvalid = document.querySelector<HTMLElement>('[aria-invalid="true"]');
      firstInvalid?.focus();
      firstInvalid?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (submitting) return;

    let blocked = false;
    if (draftItems.length === 0) {
      setItemsError('حداقل یک محصول برای استعلام قیمت انتخاب کنید.');
      blocked = true;
      toast.error('لیست استعلام خالی است؛ ابتدا محصول اضافه کنید.');
      window.setTimeout(() => document.getElementById('quote-items')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
    } else {
      setItemsError('');
    }

    const nextErrors = validate();
    if (hasErrors(nextErrors)) {
      setErrors(nextErrors);
      blocked = true;
      toast.error('لطفاً خطاهای فرم را برطرف کنید.');
      if (draftItems.length > 0) focusFirstInvalid();
    }
    if (blocked) return;

    setSubmitting(true);
    try {
      await new Promise((resolve) => window.setTimeout(resolve, 850));
      const items: QuoteItem[] = draftItems.map((item) => ({
        productId: item.product.id,
        name: item.product.name,
        brandName: item.brandName,
        model: item.product.model,
        qty: item.qty,
      }));
      const quote = addQuote({
        companyName: form.companyName.trim(),
        contactName: form.contactName.trim(),
        phone: normalizePhone(form.phone),
        email: form.email.trim(),
        projectDescription: form.projectDescription.trim(),
        deliveryLocation: form.deliveryLocation.trim(),
        items,
        files,
      });
      clearQuoteDraft();
      toast.success(`درخواست استعلام با شماره ${quote.ref} ثبت شد.`);
      navigate(`/quote/success/${quote.id}`, { replace: true });
    } catch {
      toast.error('ثبت درخواست استعلام با خطا مواجه شد. لطفاً دوباره تلاش کنید.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container-page py-7 lg:py-9">
      <Breadcrumbs items={[{ label: 'درخواست استعلام قیمت' }]} />

      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-3xl">
          <span className="section-eyebrow">خرید سازمانی</span>
          <h1 className="page-title">درخواست استعلام قیمت</h1>
          <p className="page-lead mt-2.5">
            محصولات موردنیاز را با تعداد مشخص انتخاب کنید، اطلاعات پروژه را تکمیل کنید و پس از ثبت، شماره پیگیری دریافت کنید.
          </p>
        </div>
        <ol className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[11.5px]">
          {steps.map((step) => (
            <li key={step.n} className="inline-flex items-center gap-2">
              <span className={step.active ? 'flex h-6 w-6 items-center justify-center rounded-full bg-accent text-[10px] font-bold text-navy' : 'glass-inset flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold text-muted'}>
                {step.n}
              </span>
              <span className={step.active ? 'font-semibold text-navy' : 'text-muted'}>{step.label}</span>
            </li>
          ))}
        </ol>
      </div>

      <form onSubmit={handleSubmit} noValidate className="mt-7 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_356px] xl:gap-8">
        <div className="space-y-5">
          <section id="quote-items" className="glass overflow-hidden rounded-[30px] p-2 sm:p-3" aria-labelledby="quote-items-title">
            <div className="flex flex-wrap items-center justify-between gap-3 px-3 pb-2 pt-3 sm:px-4">
              <div className="flex items-start gap-3">
                <span className="glass-inset flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-navy">
                  <FileText className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <h2 id="quote-items-title" className="text-[14px] font-black text-navy">محصولات درخواستی</h2>
                  <p className="mt-0.5 text-[10.5px] text-muted">
                    {draftItems.length > 0
                      ? `${formatNumber(draftItems.length)} محصول · مجموع ${formatNumber(totalQty)} عدد`
                      : 'محصولات موردنیاز را از کاتالوگ نمایشی انتخاب کنید.'}
                  </p>
                </div>
              </div>
              <button type="button" onClick={() => setPickerOpen(true)} className="btn btn-accent btn-sm">
                <Plus className="h-4 w-4" aria-hidden="true" />
                افزودن محصول
              </button>
            </div>

            {itemsError ? (
              <p role="alert" className="mx-3 mb-2 rounded-[18px] bg-danger-50/85 px-3.5 py-2.5 text-[11.5px] font-medium text-danger-700 sm:mx-4">
                {itemsError}
              </p>
            ) : null}

            {draftItems.length === 0 ? (
              <div className="p-3">
                <EmptyState
                  icon={<FileText className="h-6 w-6" aria-hidden="true" />}
                  title="هنوز محصولی به لیست استعلام اضافه نشده است"
                  description="می‌توانید چند محصول را هم‌زمان انتخاب کنید و برای هرکدام تعداد موردنیاز را مشخص کنید."
                  action={
                    <div className="flex flex-col gap-2 sm:flex-row">
                      <button type="button" onClick={() => setPickerOpen(true)} className="btn btn-accent">
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        انتخاب محصول از کاتالوگ
                      </button>
                      <Link to="/products" className="btn btn-outline">مرور کاتالوگ محصولات</Link>
                    </div>
                  }
                  className="border-0 bg-transparent py-8 shadow-none backdrop-blur-none"
                />
              </div>
            ) : (
              <>
                <ul className="divide-y divide-navy/[0.05]">
                  {draftItems.map((item) => {
                    const priceVisible = item.product.price !== null && item.product.salesMode !== 'quote';
                    return (
                      <li key={item.product.id} className="flex flex-col gap-3 p-3 sm:flex-row sm:items-center sm:gap-4 sm:p-4">
                        <div className="flex min-w-0 flex-1 items-center gap-3">
                          <Link
                            to={`/products/${item.product.slug}`}
                            className="glass-stage flex h-16 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl p-1.5"
                            aria-label={`مشاهده ${item.product.name}`}
                          >
                            {item.product.image ? (
                              <img src={item.product.image} alt={item.product.name} className="h-full w-full object-contain" />
                            ) : (
                              <MotorVisual
                                categorySlug={item.categorySlug}
                                brandSlug={item.brandSlug}
                                model={item.product.model}
                                brandName={item.brandName}
                                className="h-full w-full"
                              />
                            )}
                          </Link>
                          <div className="min-w-0">
                            <p className="text-[10.5px] text-muted">
                              <span className="font-semibold text-navy/70">{item.brandName}</span>
                              <span className="mx-1.5 text-navy/15" aria-hidden="true">·</span>
                              {salesModeLabels[item.product.salesMode]}
                            </p>
                            <Link to={`/products/${item.product.slug}`} className="mt-1 line-clamp-2 block text-[12.5px] font-semibold leading-6 text-navy transition-colors hover:text-navy-700">
                              {item.product.name}
                            </Link>
                            <p className="mt-1 text-[10.5px] text-muted">
                              مدل: <span className="font-mono" dir="ltr">{item.product.model}</span>
                              <span className="mx-1.5 text-navy/15" aria-hidden="true">|</span>
                              {priceVisible && item.product.price !== null ? (
                                <>قیمت واحد نمایشی: <strong className="font-semibold text-ink/80">{formatNumber(item.product.price)} تومان</strong></>
                              ) : (
                                <span className="font-medium text-accent-700">قیمت استعلامی</span>
                              )}
                            </p>
                          </div>
                        </div>

                        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 sm:justify-end">
                          <div className="flex items-center gap-2">
                            <span className="text-[10.5px] text-muted">تعداد:</span>
                            <QuantityStepper
                              value={item.qty}
                              min={1}
                              size="sm"
                              onChange={(value) => updateQuoteQty(item.product.id, value)}
                              label={`تعداد موردنیاز ${item.product.name}`}
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              removeFromQuote(item.product.id);
                              toast.info('محصول از لیست استعلام حذف شد.');
                            }}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-danger-600 transition-colors hover:bg-danger-50"
                            aria-label={`حذف ${item.product.name} از لیست استعلام`}
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
                <div className="flex flex-wrap items-center justify-between gap-3 px-3 pb-3 pt-1 sm:px-4">
                  <button type="button" onClick={() => setPickerOpen(true)} className="btn btn-outline btn-sm">
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    افزودن محصول دیگر
                  </button>
                  <p className="text-[10.5px] text-muted/80">لیست محصولات به‌صورت خودکار در همین مرورگر ذخیره می‌شود.</p>
                </div>
              </>
            )}
          </section>

          <section className="glass rounded-[30px] p-5 sm:p-7" aria-labelledby="quote-company-title">
            <div className="flex items-start gap-3">
              <span className="glass-inset flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-navy">۲</span>
              <div>
                <h2 id="quote-company-title" className="text-[15px] font-black text-navy">اطلاعات شرکت و پروژه</h2>
                <p className="mt-0.5 text-[11px] leading-5 text-muted">
                  فیلدهای ستاره‌دار الزامی هستند. اطلاعات پیش‌فرض از حساب کاربری نمایشی شما خوانده شده است.
                </p>
              </div>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="quote-company" className="label">نام شرکت / سازمان <span className="text-danger-500">*</span></label>
                <input
                  id="quote-company"
                  type="text"
                  value={form.companyName}
                  onChange={(event) => updateField('companyName', event.target.value)}
                  className="input"
                  placeholder="نام شرکت، کارخانه یا سازمان"
                  autoComplete="organization"
                  aria-invalid={Boolean(errors.companyName)}
                  aria-describedby={errors.companyName ? 'quote-company-error' : undefined}
                />
                <FieldError id="quote-company-error" message={errors.companyName} />
              </div>

              <div>
                <label htmlFor="quote-contact" className="label">نام رابط پروژه <span className="text-danger-500">*</span></label>
                <input
                  id="quote-contact"
                  type="text"
                  value={form.contactName}
                  onChange={(event) => updateField('contactName', event.target.value)}
                  className="input"
                  placeholder="نام و نام خانوادگی"
                  autoComplete="name"
                  aria-invalid={Boolean(errors.contactName)}
                  aria-describedby={errors.contactName ? 'quote-contact-error' : undefined}
                />
                <FieldError id="quote-contact-error" message={errors.contactName} />
              </div>

              <div>
                <label htmlFor="quote-phone" className="label">شماره تماس <span className="text-danger-500">*</span></label>
                <input
                  id="quote-phone"
                  type="tel"
                  inputMode="tel"
                  value={form.phone}
                  onChange={(event) => updateField('phone', event.target.value)}
                  className="input"
                  placeholder="۰۹۱۲۱۲۳۴۵۶۷ یا ۰۲۱۱۲۳۴۵۶۷۸"
                  autoComplete="tel"
                  aria-invalid={Boolean(errors.phone)}
                  aria-describedby={errors.phone ? 'quote-phone-error' : undefined}
                />
                <FieldError id="quote-phone-error" message={errors.phone} />
              </div>

              <div>
                <label htmlFor="quote-email" className="label">ایمیل <span className="text-danger-500">*</span></label>
                <input
                  id="quote-email"
                  type="email"
                  value={form.email}
                  onChange={(event) => updateField('email', event.target.value)}
                  className="input"
                  placeholder="buying@company.example"
                  autoComplete="email"
                  dir="ltr"
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? 'quote-email-error' : undefined}
                />
                <FieldError id="quote-email-error" message={errors.email} />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="quote-location" className="label">محل تحویل <span className="text-danger-500">*</span></label>
                <input
                  id="quote-location"
                  type="text"
                  value={form.deliveryLocation}
                  onChange={(event) => updateField('deliveryLocation', event.target.value)}
                  className="input"
                  placeholder="مثلاً تهران، شهرک صنعتی عباس‌آباد — کارخانه شماره ۲"
                  aria-invalid={Boolean(errors.deliveryLocation)}
                  aria-describedby={errors.deliveryLocation ? 'quote-location-error' : undefined}
                />
                <FieldError id="quote-location-error" message={errors.deliveryLocation} />
              </div>

              <div className="sm:col-span-2">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="quote-description" className="label mb-0">توضیحات پروژه <span className="text-danger-500">*</span></label>
                  <span className="text-[10px] text-muted/75">{formatNumber(form.projectDescription.length)} / ۱۵۰۰ کاراکتر</span>
                </div>
                <textarea
                  id="quote-description"
                  value={form.projectDescription}
                  onChange={(event) => updateField('projectDescription', event.target.value)}
                  className="textarea mt-2 min-h-[7.5rem]"
                  maxLength={1500}
                  placeholder="نوع کاربرد، شرایط محیطی، زمان‌بندی موردنیاز پروژه، تعداد تقریبی و هر نکته فنی دیگر را بنویسید."
                  aria-invalid={Boolean(errors.projectDescription)}
                  aria-describedby={errors.projectDescription ? 'quote-description-error' : undefined}
                />
                <FieldError id="quote-description-error" message={errors.projectDescription} />
              </div>

              <div className="sm:col-span-2">
                <span className="label">مدارک فنی <span className="text-[11px] font-normal text-muted">(اختیاری)</span></span>
                <label
                  htmlFor="quote-files"
                  className="flex cursor-pointer flex-col items-center justify-center gap-2.5 rounded-[22px] border border-dashed border-navy/15 bg-white/30 px-4 py-6 text-center transition-colors duration-300 hover:border-navy/25 hover:bg-white/55"
                >
                  <span className="glass-inset flex h-10 w-10 items-center justify-center rounded-full text-navy">
                    <Upload className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="text-[12.5px] font-semibold text-navy">انتخاب فایل‌های نقشه، مشخصات فنی یا لیست تجهیزات</span>
                  <span className="text-[10.5px] leading-5 text-muted">
                    حداکثر {formatNumber(MAX_FILES)} فایل، هر فایل تا ۵ مگابایت — PDF، Word، Excel، DWG، ZIP و تصویر
                  </span>
                  <input
                    id="quote-files"
                    type="file"
                    multiple
                    className="sr-only"
                    onChange={handleFiles}
                    accept=".pdf,.doc,.docx,.xls,.xlsx,.dwg,.zip,.rar,.txt,.jpg,.jpeg,.png"
                  />
                </label>
                {fileError ? (
                  <p role="alert" className="mt-2 text-[11px] font-medium leading-5 text-danger-600">{fileError}</p>
                ) : null}
                {files.length > 0 ? (
                  <ul className="mt-3 space-y-2">
                    {files.map((file, index) => (
                      <li key={`${file.name}-${index}`} className="glass-inset flex items-center gap-2.5 rounded-[18px] px-3.5 py-2.5">
                        <FileText className="h-4 w-4 shrink-0 text-navy/45" aria-hidden="true" />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[12px] font-medium text-navy">{file.name}</span>
                          <span className="block text-[10px] text-muted">{formatFileSize(file.size)}</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setFiles((prev) => prev.filter((_, i) => i !== index));
                            setFileError('');
                          }}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-muted transition-colors hover:bg-danger-50 hover:text-danger-600"
                          aria-label={`حذف فایل ${file.name}`}
                        >
                          <X className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : null}
                <p className="mt-2.5 flex items-start gap-2 text-[10.5px] leading-5 text-muted/85">
                  <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  در نسخه نمایشی فقط نام، حجم و نوع فایل‌ها ذخیره می‌شود؛ ارسال واقعی فایل نیازمند اتصال به سرور یا فضای ذخیره‌سازی است.
                </p>
              </div>
            </div>
          </section>
        </div>

        <aside aria-label="خلاصه درخواست استعلام">
          <div className="glass overflow-hidden rounded-[30px] p-5 sm:p-6 lg:sticky lg:top-[96px]">
            <h2 className="text-[17px] font-black text-navy">خلاصه استعلام</h2>
            <p className="mt-1 text-[10.5px] text-muted/80">پیش‌فاکتور پس از بررسی نمایشی صادر می‌شود</p>

            <div className="mt-5 space-y-3.5">
              <div className="flex items-center justify-between gap-2 text-[12px]">
                <span className="text-muted">تعداد اقلام</span>
                <span className="font-semibold text-navy">{formatNumber(draftItems.length)} محصول</span>
              </div>
              <div className="flex items-center justify-between gap-2 text-[12px]">
                <span className="text-muted">مجموع تعداد</span>
                <span className="font-semibold text-navy">{formatNumber(totalQty)} عدد</span>
              </div>
              <div className="flex items-center justify-between gap-2 text-[12px]">
                <span className="text-muted">مدارک ضمیمه</span>
                <span className="font-semibold text-navy">{formatNumber(files.length)} فایل</span>
              </div>

              <div className="glass-inset rounded-[20px] p-4">
                <p className="text-[10.5px] text-muted">برآورد اولیه اقلام قیمت‌دار (نمایشی)</p>
                <p className="mt-1.5 text-[18px] font-black text-navy">
                  {pricedCount > 0 ? `${formatNumber(estimatedTotal)} تومان` : 'تمام اقلام استعلامی هستند'}
                </p>
                <p className="mt-1.5 text-[10px] leading-5 text-muted/85">
                  {pricedCount > 0
                    ? `${formatNumber(pricedCount)} قلم از ${formatNumber(draftItems.length)} قلم قیمت نمایشی دارند؛ قیمت نهایی پس از بررسی اعلام می‌شود.`
                    : 'برای اقلام استعلامی، قیمت پس از بررسی درخواست اعلام می‌شود.'}
                </p>
              </div>

              <button type="submit" disabled={submitting} className="btn btn-accent btn-lg w-full">
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    در حال ثبت درخواست…
                  </>
                ) : (
                  <>
                    ثبت درخواست استعلام
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  </>
                )}
              </button>
              <Link to="/products" className="btn btn-ghost w-full text-[12px]">
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
                بازگشت به کاتالوگ
              </Link>

              <ul className="space-y-2.5 border-t border-navy/[0.06] pt-4 text-[10.5px] leading-5 text-muted">
                {[
                  'شماره پیگیری استعلام نمایشی صادر می‌شود.',
                  'وضعیت درخواست در حساب کاربری قابل مشاهده است.',
                  'کارشناسان در ساعات کاری درخواست را بررسی می‌کنند (نمایشی).',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent-600" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>

              <p className="text-center text-[10px] leading-5 text-muted/75">
                ثبت این درخواست تعهد خرید ایجاد نمی‌کند. همه داده‌ها نمایشی و محلی است.
              </p>
            </div>
          </div>
        </aside>
      </form>

      <ProductPickerModal open={pickerOpen} onClose={() => setPickerOpen(false)} />
    </div>
  );
}
