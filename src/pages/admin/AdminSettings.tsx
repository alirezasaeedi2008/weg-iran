import { useState, type FormEvent } from 'react';
import { Clock, Hash, MapPin, RotateCcw, Save, ShieldCheck, Store } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { formatDateTime, formatNumber, toEnglishDigits } from '../../lib/format';
import { removeSession, removeStorage } from '../../lib/storage';
import {
  cleanErrors,
  hasErrors,
  normalizePhone,
  validateEmail,
  validatePhone,
  type FormErrors,
} from '../../lib/validation';
import { Modal } from '../../components/ui/Modal';
import { AdminPageHeader } from '../../components/admin/AdminUI';

function sanitizePrefix(value: string): string {
  return value.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
}

export default function AdminSettings() {
  const { db, updateSettings, resetAllData } = useData();
  const toast = useToast();
  const settings = db.settings;

  const [storeForm, setStoreForm] = useState({
    storeName: settings.storeName,
    supportEmail: settings.supportEmail,
    supportPhone: settings.supportPhone,
    address: settings.address,
    workingHours: settings.workingHours,
  });
  const [storeErrors, setStoreErrors] = useState<FormErrors>({});
  const [storeSaving, setStoreSaving] = useState(false);

  const [opsForm, setOpsForm] = useState({
    orderPrefix: settings.orderPrefix,
    quotePrefix: settings.quotePrefix,
    lowStockThreshold: String(settings.lowStockThreshold),
  });
  const [opsErrors, setOpsErrors] = useState<FormErrors>({});
  const [resetOpen, setResetOpen] = useState(false);

  const updateStoreField = (field: keyof typeof storeForm, value: string) => {
    setStoreForm((prev) => ({ ...prev, [field]: value }));
    setStoreErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const updateOpsField = (field: keyof typeof opsForm, value: string) => {
    setOpsForm((prev) => ({ ...prev, [field]: value }));
    setOpsErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const handleStoreSubmit = (event: FormEvent) => {
    event.preventDefault();
    const next: FormErrors = {};
    if (storeForm.storeName.trim().length < 3) next.storeName = 'نام فروشگاه را کامل وارد کنید (حداقل ۳ کاراکتر).';
    const emailError = validateEmail(storeForm.supportEmail, true);
    if (emailError) next.supportEmail = emailError;
    const phoneError = validatePhone(storeForm.supportPhone, true);
    if (phoneError) next.supportPhone = phoneError;
    if (storeForm.address.trim().length < 10) next.address = 'نشانی فروشگاه را کامل وارد کنید (حداقل ۱۰ کاراکتر).';
    if (storeForm.workingHours.trim().length < 3) next.workingHours = 'ساعات کاری را وارد کنید (مثلاً شنبه تا پنجشنبه ۸ تا ۱۷).';
    const cleaned = cleanErrors(next);
    if (hasErrors(cleaned)) {
      setStoreErrors(cleaned);
      return;
    }
    setStoreSaving(true);
    const payload = {
      storeName: storeForm.storeName.trim(),
      supportEmail: storeForm.supportEmail.trim().toLowerCase(),
      supportPhone: normalizePhone(storeForm.supportPhone),
      address: storeForm.address.trim(),
      workingHours: storeForm.workingHours.trim(),
    };
    updateSettings(payload);
    setStoreForm(payload);
    setStoreSaving(false);
    toast.success('اطلاعات فروشگاه ذخیره شد.');
  };

  const handleOpsSubmit = (event: FormEvent) => {
    event.preventDefault();
    const next: FormErrors = {};
    const orderPrefix = sanitizePrefix(opsForm.orderPrefix);
    const quotePrefix = sanitizePrefix(opsForm.quotePrefix);
    if (!/^[A-Z0-9]{2,6}$/.test(orderPrefix)) next.orderPrefix = 'پیشوند سفارش باید ۲ تا ۶ حرف یا رقم انگلیسی باشد.';
    if (!/^[A-Z0-9]{2,6}$/.test(quotePrefix)) next.quotePrefix = 'پیشوند استعلام باید ۲ تا ۶ حرف یا رقم انگلیسی باشد.';
    const thresholdRaw = toEnglishDigits(opsForm.lowStockThreshold).trim();
    const threshold = Number(thresholdRaw);
    if (thresholdRaw === '' || !Number.isInteger(threshold) || threshold < 0 || threshold > 100) {
      next.lowStockThreshold = 'حد هشدار باید عدد صحیح بین ۰ تا ۱۰۰ باشد.';
    }
    const cleaned = cleanErrors(next);
    if (hasErrors(cleaned)) {
      setOpsErrors(cleaned);
      return;
    }
    updateSettings({ orderPrefix, quotePrefix, lowStockThreshold: threshold });
    setOpsForm({ orderPrefix, quotePrefix, lowStockThreshold: String(threshold) });
    toast.success('تنظیمات شماره‌گذاری و موجودی ذخیره شد.');
  };

  const handleReset = () => {
    removeStorage('wishlist:v1');
    removeStorage('compare:v1');
    removeStorage('quote-draft:v1');
    removeStorage('customer-session:v1');
    removeSession('customer-otp:v1');
    removeStorage('user-accounts:v1');
    resetAllData();
    setResetOpen(false);
    toast.success('داده‌های نمایشی به حالت اولیه بازگشت.');
    window.setTimeout(() => window.location.reload(), 450);
  };

  const orderPrefixPreview = sanitizePrefix(opsForm.orderPrefix) || 'WI';
  const quotePrefixPreview = sanitizePrefix(opsForm.quotePrefix) || 'RFQ';

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="تنظیمات"
        description="اطلاعات فروشگاه، شماره‌گذاری سفارش‌ها و استعلام‌ها و حد هشدار موجودی را مدیریت کنید. تغییرات بلافاصله در پنل اعمال می‌شود."
        actions={
          <span className="chip text-[10.5px] text-muted">
            آخرین به‌روزرسانی: {formatDateTime(settings.updatedAt)}
          </span>
        }
      />

      <div className="grid items-start gap-5 xl:grid-cols-2">
        <section className="card p-5" aria-labelledby="settings-store-title">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-navy/5 text-navy">
              <Store className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h3 id="settings-store-title" className="text-[14px] font-black text-navy">اطلاعات فروشگاه و پشتیبانی</h3>
              <p className="mt-1 text-[11px] leading-5 text-muted">این اطلاعات در سربرگ پنل و بخش‌های پشتیبانی نمایش داده می‌شود.</p>
            </div>
          </div>

          <form onSubmit={handleStoreSubmit} noValidate className="mt-5 grid gap-3.5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="settings-store-name" className="label">
                نام فروشگاه <span className="text-danger-500">*</span>
              </label>
              <input
                id="settings-store-name"
                type="text"
                value={storeForm.storeName}
                onChange={(event) => updateStoreField('storeName', event.target.value)}
                className="input"
                aria-invalid={Boolean(storeErrors.storeName)}
              />
              {storeErrors.storeName ? <p role="alert" className="mt-1.5 text-[11.5px] font-medium text-danger-600">{storeErrors.storeName}</p> : null}
            </div>

            <div>
              <label htmlFor="settings-support-email" className="label">
                ایمیل پشتیبانی <span className="text-danger-500">*</span>
              </label>
              <input
                id="settings-support-email"
                type="email"
                value={storeForm.supportEmail}
                onChange={(event) => updateStoreField('supportEmail', event.target.value)}
                className="input"
                dir="ltr"
                aria-invalid={Boolean(storeErrors.supportEmail)}
              />
              {storeErrors.supportEmail ? <p role="alert" className="mt-1.5 text-[11.5px] font-medium text-danger-600">{storeErrors.supportEmail}</p> : null}
            </div>

            <div>
              <label htmlFor="settings-support-phone" className="label">
                تلفن پشتیبانی <span className="text-danger-500">*</span>
              </label>
              <input
                id="settings-support-phone"
                type="tel"
                inputMode="tel"
                value={storeForm.supportPhone}
                onChange={(event) => updateStoreField('supportPhone', event.target.value)}
                className="input"
                placeholder="۰۲۱۱۲۳۴۵۶۷۸"
                dir="ltr"
                aria-invalid={Boolean(storeErrors.supportPhone)}
              />
              {storeErrors.supportPhone ? <p role="alert" className="mt-1.5 text-[11.5px] font-medium leading-5 text-danger-600">{storeErrors.supportPhone}</p> : null}
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="settings-address" className="label">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
                  نشانی <span className="text-danger-500">*</span>
                </span>
              </label>
              <textarea
                id="settings-address"
                value={storeForm.address}
                onChange={(event) => updateStoreField('address', event.target.value)}
                className="textarea min-h-[4.5rem]"
                aria-invalid={Boolean(storeErrors.address)}
              />
              {storeErrors.address ? <p role="alert" className="mt-1.5 text-[11.5px] font-medium text-danger-600">{storeErrors.address}</p> : null}
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="settings-hours" className="label">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
                  ساعات کاری <span className="text-danger-500">*</span>
                </span>
              </label>
              <input
                id="settings-hours"
                type="text"
                value={storeForm.workingHours}
                onChange={(event) => updateStoreField('workingHours', event.target.value)}
                className="input"
                aria-invalid={Boolean(storeErrors.workingHours)}
              />
              {storeErrors.workingHours ? <p role="alert" className="mt-1.5 text-[11.5px] font-medium text-danger-600">{storeErrors.workingHours}</p> : null}
            </div>

            <div className="flex justify-end sm:col-span-2">
              <button type="submit" disabled={storeSaving} className="btn btn-accent btn-sm">
                <Save className="h-4 w-4" aria-hidden="true" />
                ذخیره اطلاعات فروشگاه
              </button>
            </div>
          </form>
        </section>

        <div className="space-y-5">
          <section className="card p-5" aria-labelledby="settings-ops-title">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-accent/15 text-accent-700">
                <Hash className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h3 id="settings-ops-title" className="text-[14px] font-black text-navy">شماره‌گذاری و موجودی</h3>
                <p className="mt-1 text-[11px] leading-5 text-muted">پیشوند کد سفارش و استعلام برای رکوردهای جدید و حد هشدار کم‌موجودی.</p>
              </div>
            </div>

            <form onSubmit={handleOpsSubmit} noValidate className="mt-5 grid gap-3.5 sm:grid-cols-2">
              <div>
                <label htmlFor="settings-order-prefix" className="label">پیشوند شماره سفارش</label>
                <input
                  id="settings-order-prefix"
                  type="text"
                  value={opsForm.orderPrefix}
                  onChange={(event) => updateOpsField('orderPrefix', event.target.value)}
                  className="input font-mono text-[12.5px] uppercase"
                  maxLength={6}
                  dir="ltr"
                  aria-invalid={Boolean(opsErrors.orderPrefix)}
                />
                <p className="mt-1.5 text-[10.5px] text-muted">نمونه کد سفارش جدید: <span className="font-mono" dir="ltr">{orderPrefixPreview}-12345</span></p>
                {opsErrors.orderPrefix ? <p role="alert" className="mt-1.5 text-[11.5px] font-medium leading-5 text-danger-600">{opsErrors.orderPrefix}</p> : null}
              </div>

              <div>
                <label htmlFor="settings-quote-prefix" className="label">پیشوند شماره استعلام</label>
                <input
                  id="settings-quote-prefix"
                  type="text"
                  value={opsForm.quotePrefix}
                  onChange={(event) => updateOpsField('quotePrefix', event.target.value)}
                  className="input font-mono text-[12.5px] uppercase"
                  maxLength={6}
                  dir="ltr"
                  aria-invalid={Boolean(opsErrors.quotePrefix)}
                />
                <p className="mt-1.5 text-[10.5px] text-muted">نمونه شماره استعلام جدید: <span className="font-mono" dir="ltr">{quotePrefixPreview}-1404-1234</span></p>
                {opsErrors.quotePrefix ? <p role="alert" className="mt-1.5 text-[11.5px] font-medium leading-5 text-danger-600">{opsErrors.quotePrefix}</p> : null}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="settings-low-stock" className="label">حد هشدار موجودی (عدد)</label>
                <input
                  id="settings-low-stock"
                  type="number"
                  min={0}
                  max={100}
                  step={1}
                  value={opsForm.lowStockThreshold}
                  onChange={(event) => updateOpsField('lowStockThreshold', event.target.value)}
                  className="input w-full sm:max-w-[180px] text-[12.5px]"
                  aria-invalid={Boolean(opsErrors.lowStockThreshold)}
                />
                <p className="mt-1.5 text-[10.5px] leading-5 text-muted">
                  محصولات فعال با موجودی کمتر یا مساوی این عدد ({formatNumber(Number(toEnglishDigits(opsForm.lowStockThreshold)) || 0)} عدد) در نمای کلی و بخش موجودی هشدار می‌گیرند.
                </p>
                {opsErrors.lowStockThreshold ? <p role="alert" className="mt-1.5 text-[11.5px] font-medium text-danger-600">{opsErrors.lowStockThreshold}</p> : null}
              </div>

              <div className="flex justify-end sm:col-span-2">
                <button type="submit" className="btn btn-accent btn-sm">
                  <Save className="h-4 w-4" aria-hidden="true" />
                  ذخیره تنظیمات عملیاتی
                </button>
              </div>
            </form>
          </section>

          <section className="card p-5" aria-labelledby="settings-data-title">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-danger-50 text-danger-600">
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h3 id="settings-data-title" className="text-[14px] font-black text-navy">داده‌های نمایشی</h3>
                <p className="mt-1 text-[11px] leading-5 text-muted">
                  همه اطلاعات این نسخه در localStorage همین مرورگر نگه داشته می‌شود؛ می‌توانید آن را به داده‌های اولیه بازگردانید.
                </p>
              </div>
            </div>
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-navy/[0.06] pt-4">
              <p className="text-[11px] leading-6 text-muted">
                با بازنشانی، محصولات، سفارش‌ها، استعلام‌ها، مشتریان، کاربران پنل، نقش‌ها و همین تنظیمات به حالت اولیه بازمی‌گردند.
              </p>
              <button type="button" onClick={() => setResetOpen(true)} className="btn btn-danger-outline btn-sm shrink-0">
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                بازنشانی داده‌ها
              </button>
            </div>
          </section>
        </div>
      </div>

      <p className="flex items-start gap-2.5 rounded-[22px] border border-white/60 bg-white/40 px-4 py-3.5 text-[11px] leading-6 text-muted backdrop-blur-xl">
        <ShieldCheck className="mt-1 h-4 w-4 shrink-0 text-accent-600" aria-hidden="true" />
        <span>
          <strong className="font-bold text-ink">یادداشت فنی:</strong> این تنظیمات در جدول <span className="font-mono" dir="ltr">admin_settings</span> پایگاه داده (کلید <span className="font-mono" dir="ltr">settings</span> در نسخه نمایشی) نگه داشته می‌شوند و لایه داده برای اتصال به Supabase آماده است؛ اعمال واقعی دسترسی‌ها و تغییر تنظیمات در محیط عملیاتی باید سمت سرور و با قوانین RLS انجام شود.
        </span>
      </p>

      <Modal
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        title="بازنشانی داده‌های نمایشی"
        size="md"
        footer={
          <>
            <button type="button" onClick={() => setResetOpen(false)} className="btn btn-outline btn-sm">
              انصراف
            </button>
            <button type="button" onClick={handleReset} className="btn btn-danger btn-sm">
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              بازنشانی کامل داده‌ها
            </button>
          </>
        }
      >
        <p className="text-sm leading-7 text-muted">
          با این کار همه محصولات، دسته‌بندی‌ها، برندها، مقالات، بنرها، سفارش‌ها، استعلام‌ها، مشتریان، کاربران پنل، نقش‌ها، تنظیمات، حساب کاربری نمایشی، علاقه‌مندی‌ها و جدول مقایسه به داده‌های اولیه نمونه بازمی‌گردند. تغییرات شما از بین می‌رود و صفحه دوباره بارگذاری می‌شود.
        </p>
      </Modal>
    </div>
  );
}
