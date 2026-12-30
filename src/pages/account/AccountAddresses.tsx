import { useState, type FormEvent } from 'react';
import { MapPin, Pencil, Phone, Plus, Star, Trash2 } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { IRAN_PROVINCES } from '../../data/constants';
import { cn } from '../../lib/cn';
import { formatPhone, toEnglishDigits } from '../../lib/format';
import {
  cleanErrors,
  hasErrors,
  normalizePhone,
  validatePhone,
  validatePostalCode,
  type FormErrors,
} from '../../lib/validation';
import type { Address } from '../../types';
import { Modal } from '../../components/ui/Modal';
import { EmptyState } from '../../components/ui/Primitives';

interface AddressFormState {
  title: string;
  receiver: string;
  phone: string;
  province: string;
  city: string;
  address: string;
  postalCode: string;
  isDefault: boolean;
}

function AddressForm({
  initial,
  editing,
  onSave,
  onCancel,
}: {
  initial: AddressFormState;
  editing: boolean;
  onSave: (data: AddressFormState) => void;
  onCancel: () => void;
}) {
  const [form, setForm] = useState<AddressFormState>(initial);
  const [errors, setErrors] = useState<FormErrors>({});

  const update = <K extends keyof AddressFormState>(field: K, value: AddressFormState[K]) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const next: FormErrors = {};
    if (form.title.trim().length < 2) next.title = 'عنوان نشانی را وارد کنید (مثلاً دفتر مرکزی).';
    if (form.receiver.trim().length < 3) next.receiver = 'نام تحویل‌گیرنده را کامل وارد کنید.';
    const phoneError = validatePhone(form.phone, true);
    if (phoneError) next.phone = phoneError;
    if (!form.province) next.province = 'استان را انتخاب کنید.';
    if (form.city.trim().length < 2) next.city = 'نام شهر را وارد کنید.';
    if (form.address.trim().length < 10) next.address = 'نشانی کامل را وارد کنید (حداقل ۱۰ کاراکتر).';
    const postalError = validatePostalCode(form.postalCode);
    if (postalError) next.postalCode = postalError;
    const cleaned = cleanErrors(next);
    if (hasErrors(cleaned)) {
      setErrors(cleaned);
      return;
    }
    onSave({
      ...form,
      title: form.title.trim(),
      receiver: form.receiver.trim(),
      phone: normalizePhone(form.phone),
      city: form.city.trim(),
      address: form.address.trim(),
      postalCode: toEnglishDigits(form.postalCode).trim(),
    });
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="grid gap-3.5 sm:grid-cols-2">
      <div>
        <label htmlFor="address-title" className="label">
          عنوان نشانی <span className="text-danger-500">*</span>
        </label>
        <input
          id="address-title"
          type="text"
          value={form.title}
          onChange={(event) => update('title', event.target.value)}
          className="input"
          placeholder="مثلاً دفتر مرکزی یا کارخانه"
          aria-invalid={Boolean(errors.title)}
        />
        {errors.title ? <p role="alert" className="mt-1.5 text-[11.5px] font-medium text-danger-600">{errors.title}</p> : null}
      </div>

      <div>
        <label htmlFor="address-receiver" className="label">
          نام تحویل‌گیرنده <span className="text-danger-500">*</span>
        </label>
        <input
          id="address-receiver"
          type="text"
          value={form.receiver}
          onChange={(event) => update('receiver', event.target.value)}
          className="input"
          placeholder="نام و نام خانوادگی"
          aria-invalid={Boolean(errors.receiver)}
        />
        {errors.receiver ? <p role="alert" className="mt-1.5 text-[11.5px] font-medium text-danger-600">{errors.receiver}</p> : null}
      </div>

      <div>
        <label htmlFor="address-phone" className="label">
          شماره تماس <span className="text-danger-500">*</span>
        </label>
        <input
          id="address-phone"
          type="tel"
          inputMode="tel"
          value={form.phone}
          onChange={(event) => update('phone', event.target.value)}
          className="input"
          placeholder="۰۹۱۲۱۲۳۴۵۶۷ یا ۰۲۱۱۲۳۴۵۶۷۸"
          aria-invalid={Boolean(errors.phone)}
        />
        {errors.phone ? <p role="alert" className="mt-1.5 text-[11.5px] font-medium leading-5 text-danger-600">{errors.phone}</p> : null}
      </div>

      <div>
        <label htmlFor="address-province" className="label">
          استان <span className="text-danger-500">*</span>
        </label>
        <select
          id="address-province"
          value={form.province}
          onChange={(event) => update('province', event.target.value)}
          className="select"
          aria-invalid={Boolean(errors.province)}
        >
          <option value="">انتخاب استان</option>
          {IRAN_PROVINCES.map((province) => (
            <option key={province} value={province}>
              {province}
            </option>
          ))}
        </select>
        {errors.province ? <p role="alert" className="mt-1.5 text-[11.5px] font-medium text-danger-600">{errors.province}</p> : null}
      </div>

      <div>
        <label htmlFor="address-city" className="label">
          شهر <span className="text-danger-500">*</span>
        </label>
        <input
          id="address-city"
          type="text"
          value={form.city}
          onChange={(event) => update('city', event.target.value)}
          className="input"
          placeholder="نام شهر"
          aria-invalid={Boolean(errors.city)}
        />
        {errors.city ? <p role="alert" className="mt-1.5 text-[11.5px] font-medium text-danger-600">{errors.city}</p> : null}
      </div>

      <div>
        <label htmlFor="address-postal" className="label">
          کد پستی (۱۰ رقم) <span className="text-danger-500">*</span>
        </label>
        <input
          id="address-postal"
          type="text"
          inputMode="numeric"
          value={form.postalCode}
          onChange={(event) => update('postalCode', event.target.value)}
          className="input"
          placeholder="مثلاً ۱۳۸۷۶۵۴۳۲۱"
          aria-invalid={Boolean(errors.postalCode)}
        />
        {errors.postalCode ? <p role="alert" className="mt-1.5 text-[11.5px] font-medium text-danger-600">{errors.postalCode}</p> : null}
      </div>

      <div className="sm:col-span-2">
        <label htmlFor="address-full" className="label">
          نشانی کامل پستی <span className="text-danger-500">*</span>
        </label>
        <textarea
          id="address-full"
          value={form.address}
          onChange={(event) => update('address', event.target.value)}
          className="textarea min-h-[5.5rem]"
          placeholder="خیابان، کوچه، پلاک، واحد و کدهای لازم"
          aria-invalid={Boolean(errors.address)}
        />
        {errors.address ? <p role="alert" className="mt-1.5 text-[11.5px] font-medium text-danger-600">{errors.address}</p> : null}
      </div>

      <label className="flex cursor-pointer items-center gap-2.5 rounded-[18px] border border-white/55 bg-white/30 px-4 py-3 text-[12px] font-medium text-ink sm:col-span-2">
        <input
          type="checkbox"
          checked={form.isDefault}
          onChange={(event) => update('isDefault', event.target.checked)}
          className="h-4 w-4 rounded border-line accent-navy"
        />
        این نشانی به‌عنوان نشانی پیش‌فرض تحویل استفاده شود
      </label>

      <div className="flex flex-col-reverse gap-2 border-t border-navy/[0.06] pt-4 sm:col-span-2 sm:flex-row sm:justify-end">
        <button type="button" onClick={onCancel} className="btn btn-outline">
          انصراف
        </button>
        <button type="submit" className="btn btn-accent">
          {editing ? 'ذخیره تغییرات نشانی' : 'افزودن نشانی'}
        </button>
      </div>
    </form>
  );
}

export default function AccountAddresses() {
  const { db, saveAddress, deleteAddress, setDefaultAddress } = useData();
  const toast = useToast();
  const addresses = db.user.addresses.slice().sort((a, b) => Number(b.isDefault) - Number(a.isDefault));
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Address | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Address | null>(null);

  const openAdd = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const openEdit = (address: Address) => {
    setEditing(address);
    setModalOpen(true);
  };

  const buildInitial = (): AddressFormState => {
    if (editing) return { ...editing };
    return {
      title: '',
      receiver: db.user.profile.fullName,
      phone: db.user.profile.phone,
      province: 'تهران',
      city: '',
      address: '',
      postalCode: '',
      isDefault: db.user.addresses.length === 0,
    };
  };

  const handleSave = (data: AddressFormState) => {
    saveAddress({ ...data, id: editing?.id });
    setModalOpen(false);
    setEditing(null);
    toast.success(editing ? 'نشانی ویرایش شد.' : 'نشانی جدید ذخیره شد.');
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    deleteAddress(deleteTarget.id);
    setDeleteTarget(null);
    toast.info('نشانی حذف شد.');
  };

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-[21px] font-black text-navy sm:text-[24px]">نشانی‌های ذخیره‌شده</h2>
          <p className="mt-1.5 text-[12px] leading-6 text-muted">
            نشانی‌های تحویل خود را مدیریت کنید؛ نشانی پیش‌فرض به‌صورت خودکار در فرم درخواست استعلام قرار می‌گیرد.
          </p>
        </div>
        <button type="button" onClick={openAdd} className="btn btn-accent btn-sm self-start sm:self-auto">
          <Plus className="h-4 w-4" aria-hidden="true" />
          افزودن نشانی جدید
        </button>
      </div>

      {addresses.length === 0 ? (
        <div className="mt-5">
          <EmptyState
            icon={<MapPin className="h-6 w-6" aria-hidden="true" />}
            title="هنوز نشانی‌ای ذخیره نکرده‌اید"
            description="برای درج سریع‌تر نشانی در درخواست‌های استعلام، نشانی دفتر، کارخانه یا محل تحویل خود را ذخیره کنید."
            action={
              <button type="button" onClick={openAdd} className="btn btn-accent">
                <Plus className="h-4 w-4" aria-hidden="true" />
                افزودن نشانی جدید
              </button>
            }
          />
        </div>
      ) : (
        <div className="mt-5 grid gap-3.5 xl:grid-cols-2">
          {addresses.map((address) => (
            <article key={address.id} className={cn('glass-soft flex flex-col rounded-[24px] p-4 sm:p-5', address.isDefault && 'border-navy/20 ring-1 ring-navy/10')}>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span className="glass-inset flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-navy">
                    <MapPin className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="text-[14px] font-bold text-navy">{address.title}</h3>
                    <p className="mt-1 text-[11.5px] text-muted">
                      {address.receiver} · {formatPhone(address.phone)}
                    </p>
                  </div>
                </div>
                {address.isDefault ? (
                  <span className="badge badge-success shrink-0">
                    <Star className="h-3 w-3 fill-current" aria-hidden="true" />
                    پیش‌فرض
                  </span>
                ) : null}
              </div>

              <p className="mt-3 flex-1 text-[12.5px] leading-7 text-muted">
                {address.province}، {address.city}
                <br />
                {address.address}
                <br />
                کد پستی: <span className="font-mono text-[11.5px] text-ink" dir="ltr">{address.postalCode}</span>
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-navy/[0.06] pt-3.5">
                <button type="button" onClick={() => openEdit(address)} className="btn btn-outline btn-sm">
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  ویرایش
                </button>
                {!address.isDefault ? (
                  <button
                    type="button"
                    onClick={() => {
                      setDefaultAddress(address.id);
                      toast.success('نشانی پیش‌فرض تغییر کرد.');
                    }}
                    className="btn btn-ghost btn-sm text-navy"
                  >
                    <Star className="h-3.5 w-3.5" aria-hidden="true" />
                    انتخاب به‌عنوان پیش‌فرض
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => setDeleteTarget(address)}
                  className="btn btn-ghost btn-sm ms-auto text-danger-600 hover:bg-danger-50"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  حذف
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <p className="glass-inset mt-4 flex items-start gap-2 rounded-[20px] px-4 py-3 text-[10.5px] leading-6 text-muted">
        <Phone className="mt-1 h-3.5 w-3.5 shrink-0 text-navy/40" aria-hidden="true" />
        شماره تماس و کد پستی این نشانی‌ها نمایشی است و فقط در همین مرورگر ذخیره می‌شود.
      </p>

      <Modal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditing(null);
        }}
        title={editing ? 'ویرایش نشانی' : 'افزودن نشانی جدید'}
        description="فیلدهای ستاره‌دار الزامی هستند. اطلاعات فقط در همین مرورگر ذخیره می‌شود."
        size="lg"
      >
        <AddressForm
          key={editing?.id ?? 'new-address'}
          initial={buildInitial()}
          editing={Boolean(editing)}
          onSave={handleSave}
          onCancel={() => {
            setModalOpen(false);
            setEditing(null);
          }}
        />
      </Modal>

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="حذف نشانی"
        size="sm"
        footer={
          <>
            <button type="button" onClick={() => setDeleteTarget(null)} className="btn btn-outline btn-sm">
              انصراف
            </button>
            <button type="button" onClick={handleDelete} className="btn btn-danger btn-sm">
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              حذف نشانی
            </button>
          </>
        }
      >
        <p className="text-sm leading-7 text-muted">
          آیا از حذف نشانی «<strong className="font-bold text-ink">{deleteTarget?.title}</strong>» مطمئن هستید؟ این عملیات قابل بازگشت نیست.
          {deleteTarget?.isDefault && db.user.addresses.length > 1
            ? ' پس از حذف، نشانی بعدی به‌عنوان پیش‌فرض انتخاب می‌شود.'
            : ''}
        </p>
      </Modal>
    </div>
  );
}
