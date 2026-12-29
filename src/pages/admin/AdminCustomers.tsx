import { useMemo, useState, type FormEvent } from 'react';
import { Pencil, Plus, Search, Trash2, Users } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { cn } from '../../lib/cn';
import { formatNumber, formatPhone, normalizeSearch } from '../../lib/format';
import { cleanErrors, hasErrors, normalizePhone, validateEmail, validatePhone, type FormErrors } from '../../lib/validation';
import type { BuyerType, Customer, CustomerStatus } from '../../types';
import { Modal } from '../../components/ui/Modal';
import { EmptyState } from '../../components/ui/Primitives';

interface CustomerForm {
  name: string;
  company: string;
  phone: string;
  email: string;
  type: BuyerType;
  status: CustomerStatus;
  note: string;
}

const emptyForm: CustomerForm = {
  name: '',
  company: '',
  phone: '',
  email: '',
  type: 'business',
  status: 'active',
  note: '',
};

export default function AdminCustomers() {
  const { db, saveCustomer, deleteCustomer } = useData();
  const toast = useToast();
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | BuyerType>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | CustomerStatus>('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Customer | null>(null);
  const [form, setForm] = useState<CustomerForm>(emptyForm);
  const [errors, setErrors] = useState<FormErrors>({});
  const [deleteTarget, setDeleteTarget] = useState<Customer | null>(null);

  const orderCount = (phone: string) => {
    const clean = normalizePhone(phone);
    return db.orders.filter((order) => normalizePhone(order.phone) === clean).length;
  };
  const quoteCount = (phone: string) => {
    const clean = normalizePhone(phone);
    return db.quotations.filter((quote) => normalizePhone(quote.phone) === clean).length;
  };

  const filtered = useMemo(() => {
    const q = normalizeSearch(query);
    return db.customers
      .slice()
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .filter((customer) => {
        if (typeFilter !== 'all' && customer.type !== typeFilter) return false;
        if (statusFilter !== 'all' && customer.status !== statusFilter) return false;
        if (!q) return true;
        return normalizeSearch(`${customer.name} ${customer.company} ${customer.phone} ${customer.email} ${customer.note}`).includes(q);
      });
  }, [db.customers, query, typeFilter, statusFilter]);

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm);
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (customer: Customer) => {
    setEditing(customer);
    setForm({
      name: customer.name,
      company: customer.company,
      phone: customer.phone,
      email: customer.email,
      type: customer.type,
      status: customer.status,
      note: customer.note,
    });
    setErrors({});
    setModalOpen(true);
  };

  const updateField = <K extends keyof CustomerForm>(field: K, value: CustomerForm[K]) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const next: FormErrors = {};
    if (form.name.trim().length < 3) next.name = 'نام مشتری را کامل وارد کنید.';
    if (form.type === 'business' && form.company.trim().length < 2) next.company = 'برای مشتری سازمانی، نام شرکت را وارد کنید.';
    const phoneError = validatePhone(form.phone, true);
    if (phoneError) next.phone = phoneError;
    else if (!editing && db.customers.some((c) => normalizePhone(c.phone) === normalizePhone(form.phone))) next.phone = 'مشتری دیگری با این شماره تماس ثبت شده است.';
    else if (editing && db.customers.some((c) => c.id !== editing.id && normalizePhone(c.phone) === normalizePhone(form.phone))) next.phone = 'مشتری دیگری با این شماره تماس ثبت شده است.';
    const emailError = validateEmail(form.email, false);
    if (emailError) next.email = emailError;
    const cleaned = cleanErrors(next);
    if (hasErrors(cleaned)) {
      setErrors(cleaned);
      return;
    }
    const data = {
      name: form.name.trim(),
      company: form.type === 'business' ? form.company.trim() : form.company.trim(),
      phone: normalizePhone(form.phone),
      email: form.email.trim(),
      type: form.type,
      status: form.status,
      note: form.note.trim(),
    };
    if (editing) {
      saveCustomer({ ...data, id: editing.id });
      toast.success(`اطلاعات مشتری «${data.name}» ویرایش شد.`);
    } else {
      saveCustomer(data);
      toast.success(`مشتری «${data.name}» اضافه شد.`);
    }
    setModalOpen(false);
    setEditing(null);
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    deleteCustomer(deleteTarget.id);
    toast.success(`مشتری «${deleteTarget.name}» حذف شد.`);
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 className="text-[20px] font-black leading-[1.7] text-navy sm:text-[23px]">مدیریت مشتریان</h2>
          <p className="mt-1.5 text-[12.5px] leading-6 text-muted">
            مشتریان شخصی و سازمانی نمایشی را مدیریت کنید. مشتریان جدید هنگام ثبت سفارش یا استعلام نیز به‌صورت خودکار به این فهرست اضافه می‌شوند.
          </p>
        </div>
        <button type="button" onClick={openAdd} className="btn btn-accent btn-sm self-start lg:self-auto">
          <Plus className="h-4 w-4" aria-hidden="true" />
          افزودن مشتری جدید
        </button>
      </div>

      <div className="card p-3.5">
        <div className="grid gap-2.5 md:grid-cols-[1.5fr_1fr_1fr]">
          <label className="relative">
            <span className="sr-only">جستجوی مشتری</span>
            <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="input h-11 pr-9 text-[12.5px]"
              placeholder="جستجو با نام، شرکت، شماره تماس یا ایمیل…"
            />
          </label>
          <select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value as 'all' | BuyerType)} className="select h-11 text-[12.5px]" aria-label="فیلتر نوع مشتری">
            <option value="all">همه انواع مشتری</option>
            <option value="business">سازمانی (B2B)</option>
            <option value="individual">شخصی (B2C)</option>
          </select>
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as 'all' | CustomerStatus)} className="select h-11 text-[12.5px]" aria-label="فیلتر وضعیت مشتری">
            <option value="all">همه وضعیت‌ها</option>
            <option value="active">فعال</option>
            <option value="inactive">غیرفعال</option>
          </select>
        </div>
        <p className="mt-3 border-t border-navy/[0.06] pt-3 text-[11.5px] text-muted">
          نمایش <strong className="font-bold text-ink">{formatNumber(filtered.length)}</strong> از {formatNumber(db.customers.length)} مشتری نمایشی
        </p>
      </div>

      {db.customers.length === 0 ? (
        <EmptyState
          icon={<Users className="h-6 w-6" aria-hidden="true" />}
          title="هنوز مشتری‌ای ثبت نشده است"
          description="اولین مشتری نمایشی را اضافه کنید یا از فروشگاه یک سفارش/استعلام ثبت کنید."
          action={<button type="button" onClick={openAdd} className="btn btn-accent">افزودن مشتری جدید</button>}
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Search className="h-6 w-6" aria-hidden="true" />}
          title="مشتری‌ای با این شرایط پیدا نشد"
          description="عبارت جستجو یا فیلترها را تغییر دهید."
          action={<button type="button" onClick={() => { setQuery(''); setTypeFilter('all'); setStatusFilter('all'); }} className="btn btn-navy">حذف فیلترها</button>}
        />
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table min-w-[1000px]">
            <thead>
              <tr>
                <th>مشتری</th>
                <th>نوع</th>
                <th>اطلاعات تماس</th>
                <th>سفارش‌ها</th>
                <th>استعلام‌ها</th>
                <th>وضعیت</th>
                <th>عملیات</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((customer) => (
                <tr key={customer.id}>
                  <td>
                    <p className="text-[12.5px] font-bold text-ink">{customer.name}</p>
                    <p className="mt-0.5 line-clamp-1 max-w-[220px] text-[10.5px] text-muted">{customer.company || 'بدون شرکت'}</p>
                    {customer.note ? <p className="mt-0.5 line-clamp-1 max-w-[220px] text-[10px] text-muted">{customer.note}</p> : null}
                  </td>
                  <td>
                    <span className={cn('badge', customer.type === 'business' ? 'badge-navy' : 'badge-muted')}>
                      {customer.type === 'business' ? 'سازمانی' : 'شخصی'}
                    </span>
                  </td>
                  <td>
                    <p className="text-[11.5px] font-medium text-ink">{formatPhone(customer.phone)}</p>
                    {customer.email ? <p className="mt-0.5 max-w-[190px] truncate text-[10.5px] text-muted" dir="ltr">{customer.email}</p> : null}
                  </td>
                  <td><span className="badge badge-info">{formatNumber(orderCount(customer.phone))} سفارش</span></td>
                  <td><span className="badge badge-accent">{formatNumber(quoteCount(customer.phone))} استعلام</span></td>
                  <td>
                    <span className={cn('badge', customer.status === 'active' ? 'badge-success' : 'badge-muted')}>
                      {customer.status === 'active' ? 'فعال' : 'غیرفعال'}
                    </span>
                  </td>
                  <td>
                    <div className="flex items-center gap-1.5">
                      <button type="button" onClick={() => openEdit(customer)} className="btn btn-outline btn-sm px-2.5">
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        ویرایش
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(customer)}
                        className="icon-btn h-9 w-9 text-danger-600 hover:bg-danger-50 hover:text-danger-700"
                        aria-label={`حذف مشتری ${customer.name}`}
                        title="حذف مشتری"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="text-[11px] leading-6 text-muted">
        حذف مشتری، سفارش‌ها و استعلام‌های ثبت‌شده را حذف نمی‌کند. همه اطلاعات مشتریان در این نسخه نمایشی است و در localStorage ذخیره می‌شود.
      </p>

      <Modal
        open={modalOpen}
        onClose={() => { setModalOpen(false); setEditing(null); }}
        title={editing ? 'ویرایش مشتری' : 'افزودن مشتری جدید'}
        size="lg"
      >
        <form onSubmit={handleSubmit} noValidate className="grid gap-3.5 sm:grid-cols-2">
          <div>
            <label htmlFor="customer-name" className="label">نام و نام خانوادگی <span className="text-danger-500">*</span></label>
            <input id="customer-name" type="text" value={form.name} onChange={(event) => updateField('name', event.target.value)} className="input" placeholder="نام مشتری" aria-invalid={Boolean(errors.name)} />
            {errors.name ? <p role="alert" className="mt-1.5 text-[11.5px] font-medium text-danger-600">{errors.name}</p> : null}
          </div>
          <div>
            <label htmlFor="customer-type" className="label">نوع مشتری</label>
            <select id="customer-type" value={form.type} onChange={(event) => updateField('type', event.target.value as BuyerType)} className="select">
              <option value="business">سازمانی (B2B)</option>
              <option value="individual">شخصی (B2C)</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="customer-company" className="label">
              نام شرکت / سازمان {form.type === 'business' ? <span className="text-danger-500">*</span> : <span className="text-[11px] font-normal text-muted">(اختیاری)</span>}
            </label>
            <input id="customer-company" type="text" value={form.company} onChange={(event) => updateField('company', event.target.value)} className="input" placeholder="نام شرکت یا سازمان" aria-invalid={Boolean(errors.company)} />
            {errors.company ? <p role="alert" className="mt-1.5 text-[11.5px] font-medium text-danger-600">{errors.company}</p> : null}
          </div>
          <div>
            <label htmlFor="customer-phone" className="label">شماره تماس <span className="text-danger-500">*</span></label>
            <input id="customer-phone" type="tel" inputMode="tel" value={form.phone} onChange={(event) => updateField('phone', event.target.value)} className="input" placeholder="۰۹۱۲۱۲۳۴۵۶۷ یا ۰۲۱۱۲۳۴۵۶۷۸" aria-invalid={Boolean(errors.phone)} />
            {errors.phone ? <p role="alert" className="mt-1.5 text-[11.5px] font-medium leading-5 text-danger-600">{errors.phone}</p> : null}
          </div>
          <div>
            <label htmlFor="customer-email" className="label">ایمیل</label>
            <input id="customer-email" type="email" value={form.email} onChange={(event) => updateField('email', event.target.value)} className="input" placeholder="name@example.com" dir="ltr" aria-invalid={Boolean(errors.email)} />
            {errors.email ? <p role="alert" className="mt-1.5 text-[11.5px] font-medium text-danger-600">{errors.email}</p> : null}
          </div>
          <div>
            <label htmlFor="customer-status" className="label">وضعیت مشتری</label>
            <select id="customer-status" value={form.status} onChange={(event) => updateField('status', event.target.value as CustomerStatus)} className="select">
              <option value="active">فعال</option>
              <option value="inactive">غیرفعال</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="customer-note" className="label">یادداشت داخلی (نمایشی)</label>
            <textarea id="customer-note" value={form.note} onChange={(event) => updateField('note', event.target.value)} className="textarea min-h-[4.5rem]" placeholder="یادداشت کوتاه درباره مشتری" />
          </div>
          <div className="flex flex-col-reverse gap-2 border-t border-navy/[0.06] pt-4 sm:col-span-2 sm:flex-row sm:justify-end">
            <button type="button" onClick={() => { setModalOpen(false); setEditing(null); }} className="btn btn-outline">انصراف</button>
            <button type="submit" className="btn btn-accent">{editing ? 'ذخیره تغییرات مشتری' : 'افزودن مشتری'}</button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="حذف مشتری"
        size="md"
        footer={
          <>
            <button type="button" onClick={() => setDeleteTarget(null)} className="btn btn-outline btn-sm">انصراف</button>
            <button type="button" onClick={handleDelete} className="btn btn-danger btn-sm">
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              حذف مشتری
            </button>
          </>
        }
      >
        <p className="text-sm leading-7 text-muted">
          آیا از حذف مشتری «<strong className="font-bold text-ink">{deleteTarget?.name}</strong>» مطمئن هستید؟ سفارش‌ها و استعلام‌های ثبت‌شده او حذف نمی‌شوند.
        </p>
      </Modal>
    </div>
  );
}
