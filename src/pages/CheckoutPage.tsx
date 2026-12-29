import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  CreditCard,
  Info,
  Loader2,
  ShoppingCart,
  UserRound,
} from 'lucide-react';
import { useData } from '../context/DataContext';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';
import { IRAN_PROVINCES, SHIPPING_METHODS } from '../data/constants';
import { buildCartSummary } from '../lib/cart';
import { cn } from '../lib/cn';
import { formatNumber, toEnglishDigits } from '../lib/format';
import {
  cleanErrors,
  hasErrors,
  normalizePhone,
  validateEmail,
  validatePhone,
  validatePostalCode,
  type FormErrors,
} from '../lib/validation';
import type { BuyerType } from '../types';
import { Breadcrumbs, EmptyState } from '../components/ui/Primitives';
import { MotorVisual } from '../components/visuals/MotorVisual';

interface CheckoutForm {
  customerName: string;
  phone: string;
  email: string;
  buyerType: BuyerType;
  companyName: string;
  province: string;
  city: string;
  address: string;
  postalCode: string;
  note: string;
  shippingMethodId: string;
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="mt-1.5 text-[11px] font-medium leading-5 text-danger-600">
      {message}
    </p>
  );
}

function SectionTitle({ step, title, hint }: { step: string; title: string; hint?: string }) {
  return (
    <div className="mb-4 flex items-start gap-3">
      <span className="glass-inset flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-navy">
        {step}
      </span>
      <div>
        <h2 className="text-[15px] font-black text-navy">{title}</h2>
        {hint ? <p className="mt-0.5 text-[11px] leading-5 text-muted">{hint}</p> : null}
      </div>
    </div>
  );
}

const steps = [
  { n: 1, label: 'سبد خرید', state: 'done' as const },
  { n: 2, label: 'اطلاعات و ارسال', state: 'current' as const },
  { n: 3, label: 'تأیید سفارش', state: 'next' as const },
];

export default function CheckoutPage() {
  const { db, addOrder } = useData();
  const { cart, clearCart } = useStore();
  const toast = useToast();
  const navigate = useNavigate();

  const summary = buildCartSummary(db, cart);
  const defaultAddress = db.user.addresses.find((a) => a.isDefault) ?? db.user.addresses[0];

  const [form, setForm] = useState<CheckoutForm>(() => ({
    customerName: db.user.profile.fullName,
    phone: db.user.profile.phone,
    email: db.user.profile.email,
    buyerType: db.user.profile.buyerType,
    companyName: db.user.company.name,
    province: defaultAddress?.province ?? 'تهران',
    city: defaultAddress?.city ?? '',
    address: defaultAddress?.address ?? '',
    postalCode: defaultAddress?.postalCode ?? '',
    note: '',
    shippingMethodId: SHIPPING_METHODS[0].id,
  }));
  const [selectedAddressId, setSelectedAddressId] = useState(defaultAddress?.id ?? '');
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);

  const selectedShipping = SHIPPING_METHODS.find((method) => method.id === form.shippingMethodId) ?? SHIPPING_METHODS[0];
  const total = summary.subtotal + selectedShipping.cost;
  const overStockLines = summary.validLines.filter((line) => line.status === 'over-stock');

  const updateField = <K extends keyof CheckoutForm>(field: K, value: CheckoutForm[K]) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const handleSavedAddressChange = (id: string) => {
    setSelectedAddressId(id);
    if (!id) return;
    const address = db.user.addresses.find((a) => a.id === id);
    if (!address) return;
    setForm((prev) => ({
      ...prev,
      province: address.province,
      city: address.city,
      address: address.address,
      postalCode: address.postalCode,
    }));
    setErrors((prev) => ({ ...prev, province: '', city: '', address: '', postalCode: '' }));
  };

  const handleAddressManualChange = <K extends 'province' | 'city' | 'address' | 'postalCode'>(field: K, value: string) => {
    setSelectedAddressId('');
    updateField(field, value);
  };

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    if (form.customerName.trim().length < 3) next.customerName = 'نام و نام خانوادگی را کامل وارد کنید.';
    const phoneError = validatePhone(form.phone, true);
    if (phoneError) next.phone = phoneError;
    const emailError = validateEmail(form.email, false);
    if (emailError) next.email = emailError;
    if (form.buyerType === 'business' && !form.companyName.trim()) next.companyName = 'نام شرکت یا سازمان الزامی است.';
    if (!form.province) next.province = 'استان را انتخاب کنید.';
    if (form.city.trim().length < 2) next.city = 'نام شهر را وارد کنید.';
    if (form.address.trim().length < 10) next.address = 'نشانی کامل پستی را وارد کنید (حداقل ۱۰ کاراکتر).';
    const postalError = validatePostalCode(form.postalCode);
    if (postalError) next.postalCode = postalError;
    if (!SHIPPING_METHODS.some((method) => method.id === form.shippingMethodId)) next.shippingMethodId = 'روش ارسال را انتخاب کنید.';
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
    if (summary.blocked || summary.validLines.length === 0) {
      toast.error('سبد خرید شامل ردیف نامعتبر است؛ ابتدا سبد را اصلاح کنید.');
      return;
    }

    setSubmitting(true);
    try {
      await new Promise((resolve) => window.setTimeout(resolve, 750));
      const order = addOrder({
        customerName: form.customerName.trim(),
        phone: normalizePhone(form.phone),
        email: form.email.trim(),
        buyerType: form.buyerType,
        companyName: form.buyerType === 'business' ? form.companyName.trim() : '',
        province: form.province,
        city: form.city.trim(),
        address: form.address.trim(),
        postalCode: toEnglishDigits(form.postalCode).trim(),
        shippingMethodId: selectedShipping.id,
        shippingTitle: selectedShipping.title,
        shippingCost: selectedShipping.cost,
        subtotal: summary.subtotal,
        total: summary.subtotal + selectedShipping.cost,
        items: summary.validLines.map((line) => ({
          productId: line.productId,
          name: line.product!.name,
          brandName: line.brand?.name ?? '',
          model: line.product!.model,
          categorySlug: line.category?.slug ?? '',
          qty: line.qty,
          unitPrice: line.price,
          lineTotal: line.lineTotal,
        })),
        note: form.note.trim(),
      });
      clearCart();
      toast.success('سفارش نمایشی با موفقیت ثبت شد.');
      navigate(`/checkout/success/${order.id}`, { replace: true });
    } catch {
      toast.error('ثبت سفارش با خطا مواجه شد. لطفاً دوباره تلاش کنید.');
    } finally {
      setSubmitting(false);
    }
  };

  if (summary.lines.length === 0) {
    return (
      <div className="container-page py-8">
        <Breadcrumbs items={[{ label: 'سبد خرید', to: '/cart' }, { label: 'تکمیل سفارش' }]} />
        <EmptyState
          icon={<ShoppingCart className="h-6 w-6" aria-hidden="true" />}
          title="برای ثبت سفارش، سبد خرید شما نباید خالی باشد"
          description="ابتدا از کاتالوگ محصولات، کالای موردنیاز خود را به سبد اضافه کنید."
          action={<Link to="/products" className="btn btn-accent">مشاهده محصولات</Link>}
        />
      </div>
    );
  }

  if (summary.blocked) {
    return (
      <div className="container-page py-8">
        <Breadcrumbs items={[{ label: 'سبد خرید', to: '/cart' }, { label: 'تکمیل سفارش' }]} />
        <EmptyState
          icon={<Info className="h-6 w-6" aria-hidden="true" />}
          title="سبد خرید نیاز به بازبینی دارد"
          description="یک یا چند قلم از سبد خرید در حال حاضر ناموجود یا غیرقابل خرید با قیمت ثابت است. برای ادامه، سبد خرید را اصلاح کنید."
          action={<Link to="/cart" className="btn btn-navy">بازگشت به سبد خرید</Link>}
        />
      </div>
    );
  }

  return (
    <div className="container-page py-7 lg:py-9">
      <Breadcrumbs items={[{ label: 'سبد خرید', to: '/cart' }, { label: 'تکمیل سفارش' }]} />

      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <span className="section-eyebrow">تسویه نمایشی</span>
          <h1 className="page-title">تکمیل سفارش</h1>
          <p className="page-lead mt-2.5">
            اطلاعات خریدار و نشانی تحویل را وارد کنید. این فرایند نمایشی است و هیچ پرداخت آنلاینی انجام نمی‌شود.
          </p>
        </div>
        <ol className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[11.5px]">
          {steps.map((step) => (
            <li key={step.n} className="inline-flex items-center gap-2">
              <span
                className={cn(
                  'flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold',
                  step.state === 'done' && 'bg-success-50 text-success-700',
                  step.state === 'current' && 'bg-accent text-navy',
                  step.state === 'next' && 'glass-inset text-muted',
                )}
              >
                {step.state === 'done' ? <Check className="h-3 w-3" aria-hidden="true" /> : formatNumber(step.n)}
              </span>
              <span className={step.state === 'current' ? 'font-semibold text-navy' : 'text-muted'}>{step.label}</span>
            </li>
          ))}
        </ol>
      </div>

      <form onSubmit={handleSubmit} noValidate className="mt-7 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_356px] xl:gap-8">
        <div className="glass space-y-8 rounded-[30px] p-5 sm:p-7">
          <section aria-labelledby="buyer-title">
            <div id="buyer-title">
              <SectionTitle step="۱" title="اطلاعات خریدار" hint="برای هماهنگی سفارش و صدور فاکتور نمایشی استفاده می‌شود." />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <span className="label">نوع خریدار</span>
                <div className="grid gap-2.5 sm:grid-cols-2" role="group" aria-label="نوع خریدار">
                  {(
                    [
                      { value: 'individual' as const, title: 'خریدار شخصی', desc: 'بدون اطلاعات شرکت', Icon: UserRound },
                      { value: 'business' as const, title: 'خریدار سازمانی', desc: 'شرکت، کارخانه یا سازمان', Icon: Building2 },
                    ]
                  ).map((option) => {
                    const active = form.buyerType === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => updateField('buyerType', option.value)}
                        aria-pressed={active}
                        className={cn(
                          'flex items-center gap-3 rounded-[20px] border p-3.5 text-right transition-all duration-300',
                          active
                            ? 'border-navy/20 bg-white/70 shadow-card'
                            : 'border-white/55 bg-white/25 hover:bg-white/50',
                        )}
                      >
                        <span className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-full', active ? 'bg-navy text-white' : 'bg-white/55 text-navy/60')}>
                          <option.Icon className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-[12.5px] font-semibold text-navy">{option.title}</span>
                          <span className="mt-0.5 block text-[10.5px] text-muted">{option.desc}</span>
                        </span>
                        {active ? <Check className="h-4 w-4 shrink-0 text-accent-600" aria-hidden="true" /> : null}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label htmlFor="checkout-name" className="label">نام و نام خانوادگی <span className="text-danger-500">*</span></label>
                <input
                  id="checkout-name"
                  type="text"
                  value={form.customerName}
                  onChange={(event) => updateField('customerName', event.target.value)}
                  className="input"
                  placeholder="مثلاً رضا محمدی"
                  autoComplete="name"
                  aria-invalid={Boolean(errors.customerName)}
                  aria-describedby={errors.customerName ? 'checkout-name-error' : undefined}
                />
                <FieldError id="checkout-name-error" message={errors.customerName} />
              </div>

              <div>
                <label htmlFor="checkout-phone" className="label">شماره تماس <span className="text-danger-500">*</span></label>
                <input
                  id="checkout-phone"
                  type="tel"
                  inputMode="tel"
                  value={form.phone}
                  onChange={(event) => updateField('phone', event.target.value)}
                  className="input"
                  placeholder="۰۹۱۲۱۲۳۴۵۶۷ یا ۰۲۱۱۲۳۴۵۶۷۸"
                  autoComplete="tel"
                  aria-invalid={Boolean(errors.phone)}
                  aria-describedby={errors.phone ? 'checkout-phone-error' : undefined}
                />
                <FieldError id="checkout-phone-error" message={errors.phone} />
              </div>

              <div>
                <label htmlFor="checkout-email" className="label">ایمیل <span className="text-[11px] font-normal text-muted">(اختیاری)</span></label>
                <input
                  id="checkout-email"
                  type="email"
                  value={form.email}
                  onChange={(event) => updateField('email', event.target.value)}
                  className="input"
                  placeholder="name@example.com"
                  autoComplete="email"
                  dir="ltr"
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? 'checkout-email-error' : undefined}
                />
                <FieldError id="checkout-email-error" message={errors.email} />
              </div>

              {form.buyerType === 'business' ? (
                <div>
                  <label htmlFor="checkout-company" className="label">نام شرکت / سازمان <span className="text-danger-500">*</span></label>
                  <input
                    id="checkout-company"
                    type="text"
                    value={form.companyName}
                    onChange={(event) => updateField('companyName', event.target.value)}
                    className="input"
                    placeholder="نام شرکت یا کارخانه"
                    autoComplete="organization"
                    aria-invalid={Boolean(errors.companyName)}
                    aria-describedby={errors.companyName ? 'checkout-company-error' : undefined}
                  />
                  <FieldError id="checkout-company-error" message={errors.companyName} />
                </div>
              ) : null}
            </div>
          </section>

          <div className="h-px bg-navy/[0.06]" />

          <section aria-labelledby="address-title">
            <div id="address-title">
              <SectionTitle step="۲" title="نشانی تحویل" hint="از نشانی‌های ذخیره‌شده استفاده کنید یا نشانی جدید وارد کنید." />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {db.user.addresses.length > 0 ? (
                <div className="sm:col-span-2">
                  <label htmlFor="checkout-saved-address" className="label">استفاده از نشانی ذخیره‌شده</label>
                  <select
                    id="checkout-saved-address"
                    value={selectedAddressId}
                    onChange={(event) => handleSavedAddressChange(event.target.value)}
                    className="select"
                  >
                    <option value="">آدرس جدید / ویرایش دستی</option>
                    {db.user.addresses.map((address) => (
                      <option key={address.id} value={address.id}>
                        {address.title} — {address.province}، {address.city}
                      </option>
                    ))}
                  </select>
                </div>
              ) : null}

              <div>
                <label htmlFor="checkout-province" className="label">استان <span className="text-danger-500">*</span></label>
                <select
                  id="checkout-province"
                  value={form.province}
                  onChange={(event) => handleAddressManualChange('province', event.target.value)}
                  className="select"
                  aria-invalid={Boolean(errors.province)}
                  aria-describedby={errors.province ? 'checkout-province-error' : undefined}
                >
                  <option value="">انتخاب استان</option>
                  {IRAN_PROVINCES.map((province) => (
                    <option key={province} value={province}>{province}</option>
                  ))}
                </select>
                <FieldError id="checkout-province-error" message={errors.province} />
              </div>

              <div>
                <label htmlFor="checkout-city" className="label">شهر <span className="text-danger-500">*</span></label>
                <input
                  id="checkout-city"
                  type="text"
                  value={form.city}
                  onChange={(event) => handleAddressManualChange('city', event.target.value)}
                  className="input"
                  placeholder="مثلاً تهران"
                  autoComplete="address-level2"
                  aria-invalid={Boolean(errors.city)}
                  aria-describedby={errors.city ? 'checkout-city-error' : undefined}
                />
                <FieldError id="checkout-city-error" message={errors.city} />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="checkout-address" className="label">نشانی کامل پستی <span className="text-danger-500">*</span></label>
                <textarea
                  id="checkout-address"
                  value={form.address}
                  onChange={(event) => handleAddressManualChange('address', event.target.value)}
                  className="textarea min-h-[5.5rem]"
                  placeholder="خیابان، کوچه، پلاک، واحد و کدهای لازم"
                  autoComplete="street-address"
                  aria-invalid={Boolean(errors.address)}
                  aria-describedby={errors.address ? 'checkout-address-error' : undefined}
                />
                <FieldError id="checkout-address-error" message={errors.address} />
              </div>

              <div>
                <label htmlFor="checkout-postal" className="label">کد پستی (۱۰ رقم) <span className="text-danger-500">*</span></label>
                <input
                  id="checkout-postal"
                  type="text"
                  inputMode="numeric"
                  value={form.postalCode}
                  onChange={(event) => handleAddressManualChange('postalCode', event.target.value)}
                  className="input"
                  placeholder="مثلاً ۱۳۸۷۶۵۴۳۲۱"
                  autoComplete="postal-code"
                  aria-invalid={Boolean(errors.postalCode)}
                  aria-describedby={errors.postalCode ? 'checkout-postal-error' : undefined}
                />
                <FieldError id="checkout-postal-error" message={errors.postalCode} />
              </div>
            </div>
          </section>

          <div className="h-px bg-navy/[0.06]" />

          <section aria-labelledby="shipping-title">
            <div id="shipping-title">
              <SectionTitle step="۳" title="روش ارسال" hint="هزینه‌ها و زمان‌های زیر نمایشی هستند و در سفارش واقعی باید تأیید شوند." />
            </div>

            <div className="space-y-2.5" role="radiogroup" aria-labelledby="shipping-title">
              {SHIPPING_METHODS.map((method) => {
                const active = form.shippingMethodId === method.id;
                return (
                  <label
                    key={method.id}
                    className={cn(
                      'flex cursor-pointer items-start gap-3 rounded-[20px] border p-4 transition-all duration-300',
                      active ? 'border-navy/20 bg-white/70 shadow-card' : 'border-white/55 bg-white/25 hover:bg-white/50',
                    )}
                  >
                    <input
                      type="radio"
                      name="shipping-method"
                      value={method.id}
                      checked={active}
                      onChange={() => updateField('shippingMethodId', method.id)}
                      className="peer sr-only"
                    />
                    <span
                      className={cn(
                        'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-accent/50 peer-focus-visible:ring-offset-2',
                        active ? 'border-accent bg-accent' : 'border-navy/20 bg-white/60',
                      )}
                      aria-hidden="true"
                    >
                      {active ? <span className="h-2 w-2 rounded-full bg-navy" /> : null}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[13px] font-semibold text-navy">{method.title}</span>
                        <span className="text-[12px] font-bold text-navy">
                          {method.cost === 0 ? 'رایگان (نمایشی)' : `${formatNumber(method.cost)} تومان`}
                        </span>
                      </span>
                      <span className="mt-1 block text-[11.5px] leading-6 text-muted">{method.description}</span>
                      <span className="mt-1.5 block text-[10.5px] text-muted/80">زمان تقریبی تحویل: {method.days}</span>
                    </span>
                  </label>
                );
              })}
            </div>
          </section>

          <div className="h-px bg-navy/[0.06]" />

          <section aria-labelledby="note-title">
            <h2 id="note-title" className="text-[14px] font-black text-navy">توضیحات سفارش <span className="text-[11px] font-normal text-muted">(اختیاری)</span></h2>
            <p className="mt-0.5 text-[11px] leading-5 text-muted">هر نکته‌ای درباره تحویل، بسته‌بندی یا هماهنگی سفارش را بنویسید.</p>
            <textarea
              id="checkout-note"
              value={form.note}
              onChange={(event) => updateField('note', event.target.value)}
              className="textarea mt-3 min-h-[5rem]"
              placeholder="مثلاً: تحویل در ساعات اداری هماهنگ شود."
              maxLength={500}
            />
          </section>

          <div className="flex items-start gap-2.5 rounded-[20px] border border-white/50 bg-white/30 px-4 py-3 text-[11px] leading-6 text-muted">
            <CreditCard className="mt-1 h-4 w-4 shrink-0 text-navy/40" aria-hidden="true" />
            <span>
              <strong className="font-semibold text-navy">پرداخت نمایشی:</strong> هیچ درگاه پرداخت واقعی متصل نیست. سفارش با وضعیت «در انتظار بررسی» ذخیره می‌شود و هماهنگی پرداخت در مرحله بعد انجام می‌گیرد.
            </span>
          </div>
        </div>

        <aside aria-label="خلاصه سفارش">
          <div className="glass overflow-hidden rounded-[30px] p-5 sm:p-6 lg:sticky lg:top-[96px]">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="text-[17px] font-black text-navy">خلاصه سفارش</h2>
              <span className="text-[10.5px] text-muted">
                {formatNumber(summary.validLines.length)} ردیف · {formatNumber(summary.totalQty)} عدد
              </span>
            </div>

            <ul className="modal-scroll mt-4 max-h-72 divide-y divide-navy/[0.05] overflow-y-auto">
              {summary.validLines.map((line) => (
                <li key={line.productId} className="flex items-center gap-3 py-3">
                  <span className="glass-stage h-14 w-16 shrink-0 overflow-hidden rounded-2xl p-1">
                    <MotorVisual
                      categorySlug={line.category?.slug}
                      brandSlug={line.brand?.slug}
                      model={line.product?.model}
                      brandName={line.brand?.englishName}
                      className="h-full w-full"
                    />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="line-clamp-2 block text-[11.5px] font-semibold leading-5 text-navy">{line.product?.name}</span>
                    <span className="mt-1 block text-[10px] text-muted">
                      {formatNumber(line.qty)} عدد × {formatNumber(line.price)} تومان
                    </span>
                  </span>
                  <span className="shrink-0 text-[11.5px] font-bold text-navy">{formatNumber(line.lineTotal)}</span>
                </li>
              ))}
            </ul>

            {overStockLines.length > 0 ? (
              <p className="mt-2 rounded-2xl bg-warning-50/85 px-3.5 py-2.5 text-[10.5px] leading-5 text-warning-700">
                تعداد {formatNumber(overStockLines.length)} قلم مطابق موجودی نمایشی فعلی محدود شد.
              </p>
            ) : null}

            <div className="mt-4 space-y-3 border-t border-navy/[0.06] pt-4">
              <div className="flex items-center justify-between gap-2 text-[12px]">
                <span className="text-muted">جمع کالاها</span>
                <span className="font-semibold text-navy">{formatNumber(summary.subtotal)} تومان</span>
              </div>
              <div className="flex items-center justify-between gap-2 text-[12px]">
                <span className="text-muted">هزینه ارسال ({selectedShipping.title})</span>
                <span className="font-semibold text-navy">
                  {selectedShipping.cost === 0 ? 'رایگان (نمایشی)' : `${formatNumber(selectedShipping.cost)} تومان`}
                </span>
              </div>
              <div className="flex items-baseline justify-between gap-2 border-t border-navy/[0.06] pt-4">
                <span className="text-[12.5px] font-semibold text-navy">مبلغ قابل پرداخت (نمایشی)</span>
                <span className="text-left">
                  <span className="text-[22px] font-black text-navy">{formatNumber(total)}</span>
                  <span className="ms-1 text-[10.5px] font-medium text-muted">تومان</span>
                </span>
              </div>

              <button type="submit" disabled={submitting} className="btn btn-accent btn-lg w-full">
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    در حال ثبت سفارش…
                  </>
                ) : (
                  <>
                    ثبت سفارش نمایشی
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  </>
                )}
              </button>
              <Link to="/cart" className="btn btn-ghost w-full text-[12px]">
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
                بازگشت به سبد خرید
              </Link>
              <p className="text-center text-[10px] leading-5 text-muted/80">
                ثبت سفارش به معنای پرداخت واقعی نیست؛ اطلاعات فقط در همین مرورگر ذخیره می‌شود.
              </p>
            </div>
          </div>
        </aside>
      </form>
    </div>
  );
}
