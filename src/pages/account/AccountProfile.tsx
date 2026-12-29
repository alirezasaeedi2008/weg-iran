import { useState, type FormEvent } from 'react';
import { Check, RotateCcw, Save, UserRound } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { cn } from '../../lib/cn';
import {
  cleanErrors,
  hasErrors,
  normalizePhone,
  validateEmail,
  validatePhone,
  type FormErrors,
} from '../../lib/validation';
import { toEnglishDigits } from '../../lib/format';
import type { BuyerType } from '../../types';

interface ProfileForm {
  fullName: string;
  phone: string;
  email: string;
  nationalId: string;
  buyerType: BuyerType;
}

export default function AccountProfile() {
  const { db, updateProfile } = useData();
  const toast = useToast();
  const [form, setForm] = useState<ProfileForm>(() => ({ ...db.user.profile }));
  const [errors, setErrors] = useState<FormErrors>({});

  const updateField = <K extends keyof ProfileForm>(field: K, value: ProfileForm[K]) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    if (form.fullName.trim().length < 3) next.fullName = 'نام و نام خانوادگی را کامل وارد کنید.';
    const phoneError = validatePhone(form.phone, false);
    if (phoneError) next.phone = phoneError;
    const emailError = validateEmail(form.email, true);
    if (emailError) next.email = emailError;
    const nationalId = toEnglishDigits(form.nationalId).trim();
    if (nationalId && !/^\d{10}$/.test(nationalId)) next.nationalId = 'کد ملی باید ۱۰ رقم باشد (نمایشی).';
    return cleanErrors(next);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const nextErrors = validate();
    if (hasErrors(nextErrors)) {
      setErrors(nextErrors);
      toast.error('لطفاً خطاهای فرم را برطرف کنید.');
      return;
    }
    updateProfile({
      fullName: form.fullName.trim(),
      phone: normalizePhone(form.phone),
      email: form.email.trim(),
      nationalId: toEnglishDigits(form.nationalId).trim(),
      buyerType: form.buyerType,
    });
    setErrors({});
    toast.success('اطلاعات شخصی ذخیره شد.');
  };

  const handleReset = () => {
    setForm({ ...db.user.profile });
    setErrors({});
    toast.info('فرم به آخرین اطلاعات ذخیره‌شده بازگردانده شد.');
  };

  return (
    <div>
      <div className="flex items-start gap-3.5">
        <span className="glass-inset flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-navy">
          <UserRound className="h-[18px] w-[18px]" aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-[21px] font-black text-navy sm:text-[24px]">اطلاعات شخصی</h2>
          <p className="mt-1.5 text-[12px] leading-6 text-muted">
            نام، شماره تماس و اطلاعات پایه حساب نمایشی خود را ویرایش کنید. این اطلاعات در فرم‌های سفارش و استعلام پیش‌فرض می‌شوند.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate className="glass mt-5 rounded-[28px] p-5 sm:p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <span className="label">نوع خریدار</span>
            <div className="grid gap-2 sm:grid-cols-2" role="group" aria-label="نوع خریدار">
              {(
                [
                  { value: 'individual' as const, title: 'خریدار شخصی', desc: 'خرید بدون پرونده شرکت' },
                  { value: 'business' as const, title: 'خریدار سازمانی', desc: 'دارای پرونده شرکت و استعلام سازمانی' },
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
                      'flex items-center justify-between gap-3 rounded-[20px] border p-3.5 text-right transition-all duration-300',
                      active ? 'border-navy/20 bg-white/70 shadow-card' : 'border-white/55 bg-white/25 hover:bg-white/50',
                    )}
                  >
                    <span>
                      <span className="block text-[12.5px] font-bold text-ink">{option.title}</span>
                      <span className="mt-0.5 block text-[10.5px] text-muted">{option.desc}</span>
                    </span>
                    <span
                      className={cn(
                        'flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2',
                        active ? 'border-accent bg-accent text-navy' : 'border-navy/15 bg-white/50',
                      )}
                      aria-hidden="true"
                    >
                      {active ? <Check className="h-3 w-3" strokeWidth={3} /> : null}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label htmlFor="profile-name" className="label">
              نام و نام خانوادگی <span className="text-danger-500">*</span>
            </label>
            <input
              id="profile-name"
              type="text"
              value={form.fullName}
              onChange={(event) => updateField('fullName', event.target.value)}
              className="input"
              autoComplete="name"
              aria-invalid={Boolean(errors.fullName)}
            />
            {errors.fullName ? <p role="alert" className="mt-1.5 text-[11.5px] font-medium text-danger-600">{errors.fullName}</p> : null}
          </div>

          <div>
            <label htmlFor="profile-phone" className="label">
              شماره موبایل <span className="text-danger-500">*</span>
            </label>
            <input
              id="profile-phone"
              type="tel"
              inputMode="tel"
              value={form.phone}
              onChange={(event) => updateField('phone', event.target.value)}
              className="input"
              placeholder="۰۹۱۲۱۲۳۴۵۶۷"
              autoComplete="tel"
              aria-invalid={Boolean(errors.phone)}
            />
            {errors.phone ? <p role="alert" className="mt-1.5 text-[11.5px] font-medium leading-5 text-danger-600">{errors.phone}</p> : null}
          </div>

          <div>
            <label htmlFor="profile-email" className="label">
              ایمیل <span className="text-danger-500">*</span>
            </label>
            <input
              id="profile-email"
              type="email"
              value={form.email}
              onChange={(event) => updateField('email', event.target.value)}
              className="input"
              autoComplete="email"
              dir="ltr"
              aria-invalid={Boolean(errors.email)}
            />
            {errors.email ? <p role="alert" className="mt-1.5 text-[11.5px] font-medium text-danger-600">{errors.email}</p> : null}
          </div>

          <div>
            <label htmlFor="profile-national-id" className="label">
              کد ملی <span className="text-[11px] font-normal text-muted">(اختیاری — نمایشی)</span>
            </label>
            <input
              id="profile-national-id"
              type="text"
              inputMode="numeric"
              value={form.nationalId}
              onChange={(event) => updateField('nationalId', event.target.value)}
              className="input"
              placeholder="۱۰ رقم"
              aria-invalid={Boolean(errors.nationalId)}
            />
            {errors.nationalId ? <p role="alert" className="mt-1.5 text-[11.5px] font-medium text-danger-600">{errors.nationalId}</p> : null}
          </div>
        </div>

        <div className="mt-5 flex flex-col-reverse gap-2 border-t border-navy/[0.06] pt-5 sm:flex-row sm:items-center sm:justify-end">
          <button type="button" onClick={handleReset} className="btn btn-outline">
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            بازگردانی مقادیر ذخیره‌شده
          </button>
          <button type="submit" className="btn btn-accent">
            <Save className="h-4 w-4" aria-hidden="true" />
            ذخیره تغییرات
          </button>
        </div>
      </form>

      <p className="glass-inset mt-4 rounded-[20px] px-4 py-3 text-[10.5px] leading-6 text-muted">
        این اطلاعات فقط در حافظه همین مرورگر ذخیره می‌شود و برای ورود واقعی یا تأیید هویت استفاده نمی‌شود. اعتبارسنجی کد ملی نیز در این نسخه نمایشی و ساده است.
      </p>
    </div>
  );
}
