import { useState, type FormEvent } from 'react';
import { Building2, RotateCcw, Save } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { toEnglishDigits } from '../../lib/format';
import {
  cleanErrors,
  hasErrors,
  validateEmail,
  validatePhone,
  type FormErrors,
} from '../../lib/validation';
import type { CompanyInfo } from '../../types';

export default function AccountCompany() {
  const { db, updateCompany } = useData();
  const toast = useToast();
  const [form, setForm] = useState<CompanyInfo>(() => ({ ...db.user.company }));
  const [errors, setErrors] = useState<FormErrors>({});

  const updateField = <K extends keyof CompanyInfo>(field: K, value: CompanyInfo[K]) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    if (form.name.trim().length < 2) next.name = 'نام شرکت یا سازمان الزامی است.';
    if (form.contactPerson.trim().length < 3) next.contactPerson = 'نام رابط شرکت را کامل وارد کنید.';
    const phoneError = validatePhone(form.phone, true);
    if (phoneError) next.phone = phoneError;
    const emailError = validateEmail(form.email, true);
    if (emailError) next.email = emailError;
    const economicCode = toEnglishDigits(form.economicCode).trim();
    if (economicCode && !/^\d{10,14}$/.test(economicCode)) next.economicCode = 'کد اقتصادی باید عددی بین ۱۰ تا ۱۴ رقم باشد (نمایشی).';
    const nationalId = toEnglishDigits(form.nationalId).trim();
    if (nationalId && !/^\d{10,11}$/.test(nationalId)) next.nationalId = 'شناسه ملی باید ۱۰ یا ۱۱ رقم باشد (نمایشی).';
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
    updateCompany({
      name: form.name.trim(),
      economicCode: toEnglishDigits(form.economicCode).trim(),
      nationalId: toEnglishDigits(form.nationalId).trim(),
      industry: form.industry.trim(),
      contactPerson: form.contactPerson.trim(),
      phone: toEnglishDigits(form.phone).trim(),
      email: form.email.trim(),
      address: form.address.trim(),
    });
    setErrors({});
    toast.success('اطلاعات شرکت ذخیره شد.');
  };

  const handleReset = () => {
    setForm({ ...db.user.company });
    setErrors({});
    toast.info('فرم به آخرین اطلاعات ذخیره‌شده بازگردانده شد.');
  };

  const inputClass = (field: string) => `input${errors[field] ? ' border-danger-500' : ''}`;

  return (
    <div>
      <div className="flex items-start gap-3.5">
        <span className="glass-inset flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-navy">
          <Building2 className="h-[18px] w-[18px]" aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-[21px] font-black text-navy sm:text-[24px]">اطلاعات شرکت</h2>
          <p className="mt-1.5 text-[12px] leading-6 text-muted">
            این اطلاعات در فرم درخواست استعلام قیمت و پرونده خرید سازمانی شما پیش‌فرض می‌شود.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate className="glass mt-5 rounded-[28px] p-5 sm:p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="company-name" className="label">
              نام شرکت / سازمان <span className="text-danger-500">*</span>
            </label>
            <input
              id="company-name"
              type="text"
              value={form.name}
              onChange={(event) => updateField('name', event.target.value)}
              className={inputClass('name')}
              placeholder="نام رسمی شرکت یا سازمان"
              aria-invalid={Boolean(errors.name)}
            />
            {errors.name ? <p role="alert" className="mt-1.5 text-[11.5px] font-medium text-danger-600">{errors.name}</p> : null}
          </div>

          <div>
            <label htmlFor="company-economic" className="label">
              کد اقتصادی <span className="text-[11px] font-normal text-muted">(نمایشی)</span>
            </label>
            <input
              id="company-economic"
              type="text"
              inputMode="numeric"
              value={form.economicCode}
              onChange={(event) => updateField('economicCode', event.target.value)}
              className={inputClass('economicCode')}
              placeholder="۱۲ رقم"
              aria-invalid={Boolean(errors.economicCode)}
            />
            {errors.economicCode ? <p role="alert" className="mt-1.5 text-[11.5px] font-medium leading-5 text-danger-600">{errors.economicCode}</p> : null}
          </div>

          <div>
            <label htmlFor="company-national" className="label">
              شناسه ملی <span className="text-[11px] font-normal text-muted">(نمایشی)</span>
            </label>
            <input
              id="company-national"
              type="text"
              inputMode="numeric"
              value={form.nationalId}
              onChange={(event) => updateField('nationalId', event.target.value)}
              className={inputClass('nationalId')}
              placeholder="۱۱ رقم"
              aria-invalid={Boolean(errors.nationalId)}
            />
            {errors.nationalId ? <p role="alert" className="mt-1.5 text-[11.5px] font-medium leading-5 text-danger-600">{errors.nationalId}</p> : null}
          </div>

          <div>
            <label htmlFor="company-industry" className="label">
              حوزه فعالیت
            </label>
            <input
              id="company-industry"
              type="text"
              value={form.industry}
              onChange={(event) => updateField('industry', event.target.value)}
              className="input"
              placeholder="مثلاً تولید و ماشین‌سازی"
            />
          </div>

          <div>
            <label htmlFor="company-contact" className="label">
              نام رابط شرکت <span className="text-danger-500">*</span>
            </label>
            <input
              id="company-contact"
              type="text"
              value={form.contactPerson}
              onChange={(event) => updateField('contactPerson', event.target.value)}
              className={inputClass('contactPerson')}
              placeholder="نام و نام خانوادگی"
              aria-invalid={Boolean(errors.contactPerson)}
            />
            {errors.contactPerson ? <p role="alert" className="mt-1.5 text-[11.5px] font-medium text-danger-600">{errors.contactPerson}</p> : null}
          </div>

          <div>
            <label htmlFor="company-phone" className="label">
              تلفن شرکت <span className="text-danger-500">*</span>
            </label>
            <input
              id="company-phone"
              type="tel"
              inputMode="tel"
              value={form.phone}
              onChange={(event) => updateField('phone', event.target.value)}
              className={inputClass('phone')}
              placeholder="۰۲۱۱۲۳۴۵۶۷۸"
              aria-invalid={Boolean(errors.phone)}
            />
            {errors.phone ? <p role="alert" className="mt-1.5 text-[11.5px] font-medium leading-5 text-danger-600">{errors.phone}</p> : null}
          </div>

          <div>
            <label htmlFor="company-email" className="label">
              ایمیل سازمانی <span className="text-danger-500">*</span>
            </label>
            <input
              id="company-email"
              type="email"
              value={form.email}
              onChange={(event) => updateField('email', event.target.value)}
              className={inputClass('email')}
              placeholder="buying@company.example"
              dir="ltr"
              aria-invalid={Boolean(errors.email)}
            />
            {errors.email ? <p role="alert" className="mt-1.5 text-[11.5px] font-medium text-danger-600">{errors.email}</p> : null}
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="company-address" className="label">
              نشانی شرکت
            </label>
            <textarea
              id="company-address"
              value={form.address}
              onChange={(event) => updateField('address', event.target.value)}
              className="textarea min-h-[5.5rem]"
              placeholder="نشانی دفتر یا کارخانه"
            />
          </div>
        </div>

        <div className="mt-5 flex flex-col-reverse gap-2 border-t border-navy/[0.06] pt-5 sm:flex-row sm:items-center sm:justify-end">
          <button type="button" onClick={handleReset} className="btn btn-outline">
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            بازگردانی مقادیر ذخیره‌شده
          </button>
          <button type="submit" className="btn btn-accent">
            <Save className="h-4 w-4" aria-hidden="true" />
            ذخیره اطلاعات شرکت
          </button>
        </div>
      </form>

      <p className="glass-inset mt-4 rounded-[20px] px-4 py-3 text-[10.5px] leading-6 text-muted">
        کد اقتصادی و شناسه ملی در این نسخه نمایشی هستند و اعتبارسنجی آن‌ها ساده و صرفاً بر اساس تعداد ارقام انجام می‌شود.
      </p>
    </div>
  );
}
