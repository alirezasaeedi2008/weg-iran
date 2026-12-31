import { useState, type FormEvent } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { formatNumber } from '../../lib/format';
import type { Brand } from '../../types';
import { Modal } from '../../components/ui/Modal';
import { BrandMark } from '../../components/visuals/BrandMark';
import { ImageUpload } from '../../components/admin/ImageUpload';

interface BrandForm {
  name: string;
  englishName: string;
  country: string;
  description: string;
  color: string;
  logo?: string;
  order: number;
}

const DEFAULT_COLOR = '#315A83';

export default function AdminBrands() {
  const { db, addBrand, updateBrand, deleteBrand } = useData();
  const toast = useToast();
  const brands = db.brands.slice().sort((a, b) => a.order - b.order);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Brand | null>(null);
  const [form, setForm] = useState<BrandForm>({ name: '', englishName: '', country: '', description: '', color: DEFAULT_COLOR, order: 1 });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [deleteTarget, setDeleteTarget] = useState<Brand | null>(null);

  const nextOrder = () => (brands.length > 0 ? Math.max(...brands.map((brand) => brand.order)) + 1 : 1);

  const productCount = (brandId: string) => db.products.filter((p) => p.brandId === brandId).length;

  const openAdd = () => {
    setEditing(null);
    setForm({ name: '', englishName: '', country: '', description: '', color: DEFAULT_COLOR, order: nextOrder() });
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (brand: Brand) => {
    setEditing(brand);
    setForm({ name: brand.name, englishName: brand.englishName, country: brand.country, description: brand.description, color: brand.color, logo: brand.logo, order: brand.order });
    setErrors({});
    setModalOpen(true);
  };

  const updateField = <K extends keyof BrandForm>(field: K, value: BrandForm[K]) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const next: Record<string, string> = {};
    if (form.name.trim().length < 2) next.name = 'نام فارسی برند را وارد کنید.';
    if (form.englishName.trim().length < 2) next.englishName = 'نام انگلیسی برند را وارد کنید.';
    else if (db.brands.some((b) => b.englishName.toLowerCase() === form.englishName.trim().toLowerCase() && b.id !== editing?.id)) next.englishName = 'این برند قبلاً ثبت شده است.';
    if (form.country.trim().length < 2) next.country = 'کشور برند را وارد کنید.';
    if (form.description.trim().length < 10) next.description = 'توضیح برند را کامل‌تر بنویسید (حداقل ۱۰ کاراکتر).';
    if (!/^#[0-9a-fA-F]{6}$/.test(form.color.trim())) next.color = 'کد رنگ باید به شکل #RRGGBB باشد.';
    const orderValue = Math.floor(Number(form.order));
    if (!Number.isFinite(form.order) || form.order < 0) next.order = 'ترتیب نمایش باید صفر یا بزرگ‌تر باشد.';
    else if (db.brands.some((b) => Math.floor(b.order) === orderValue && b.id !== editing?.id)) {
      next.order = `ترتیب نمایش ${formatNumber(orderValue)} قبلاً برای برند دیگری استفاده شده است؛ عدد دیگری انتخاب کنید.`;
    }
    const cleaned = Object.fromEntries(Object.entries(next).filter(([, value]) => value));
    if (Object.keys(cleaned).length > 0) {
      setErrors(cleaned);
      return;
    }
    const data = {
      name: form.name.trim(),
      englishName: form.englishName.trim(),
      country: form.country.trim(),
      description: form.description.trim(),
      color: form.color.trim(),
      logo: form.logo || undefined,
      order: Math.floor(Number(form.order)),
    };
    if (editing) {
      updateBrand(editing.id, data);
      toast.success(`برند «${data.name}» ویرایش شد.`);
    } else {
      addBrand(data);
      toast.success(`برند «${data.name}» اضافه شد.`);
    }
    setModalOpen(false);
    setEditing(null);
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    const result = deleteBrand(deleteTarget.id);
    if (!result.ok) {
      toast.error(result.message ?? 'حذف برند ممکن نیست.');
      setDeleteTarget(null);
      return;
    }
    toast.success(`برند «${deleteTarget.name}» حذف شد.`);
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-[20px] font-black leading-[1.7] text-navy sm:text-[23px]">مدیریت برندها</h2>
          <p className="mt-1.5 text-[12.5px] leading-6 text-muted">
            برندهای کاتالوگ نمایشی را مدیریت کنید. نام برندها در این نسخه نمایشی صرفاً برای ساختار کاتالوگ است و محصولات، محصولات واقعی برندها نیستند.
          </p>
        </div>
        <button type="button" onClick={openAdd} className="btn btn-accent btn-sm self-start sm:self-auto">
          <Plus className="h-4 w-4" aria-hidden="true" />
          افزودن برند
        </button>
      </div>

      <div className="admin-table-wrap">
        <table className="admin-table min-w-[760px]">
          <thead>
            <tr>
              <th>برند</th>
              <th>کشور</th>
              <th>رنگ نمایشی</th>
              <th>ترتیب</th>
              <th>تعداد محصول</th>
              <th>عملیات</th>
            </tr>
          </thead>
          <tbody>
            {brands.map((brand) => {
              const count = productCount(brand.id);
              return (
                <tr key={brand.id}>
                  <td>
                    <div className="flex items-start gap-3">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white/70 bg-white/70" aria-hidden="true">
                        {brand.logo ? (
                          <img src={brand.logo} alt="" className="h-full w-full object-contain p-1" />
                        ) : (
                          <span className="h-6 w-1.5 rounded-full" style={{ backgroundColor: brand.color }} />
                        )}
                      </span>
                      <div className="min-w-0">
                        <BrandMark englishName={brand.englishName} logo={brand.logo} color={brand.color} size="sm" />
                        <p className="mt-1 text-[12px] font-bold text-ink">{brand.name}</p>
                        <p className="mt-0.5 line-clamp-1 max-w-[320px] text-[10.5px] text-muted">{brand.description}</p>
                      </div>
                    </div>
                  </td>
                  <td className="text-[12px] text-muted">{brand.country}</td>
                  <td>
                    <span className="inline-flex items-center gap-2 rounded-lg border border-white/60 bg-white/45 px-2 py-1 font-mono text-[11px] text-ink" dir="ltr">
                      <span className="h-3.5 w-3.5 rounded-full ring-1 ring-black/10" style={{ backgroundColor: brand.color }} aria-hidden="true" />
                      {brand.color}
                    </span>
                  </td>
                  <td className="text-[12px] font-bold text-ink">{formatNumber(brand.order)}</td>
                  <td><span className="badge badge-navy">{formatNumber(count)} محصول</span></td>
                  <td>
                    <div className="flex items-center gap-1.5">
                      <button type="button" onClick={() => openEdit(brand)} className="btn btn-outline btn-sm px-2.5">
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        ویرایش
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(brand)}
                        className="icon-btn h-9 w-9 text-danger-600 hover:bg-danger-50 hover:text-danger-700"
                        aria-label={`حذف برند ${brand.name}`}
                        title="حذف برند"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <p className="text-[11px] leading-6 text-muted">
        حذف برند فقط زمانی امکان‌پذیر است که محصولی با آن برند وجود نداشته باشد. ترتیب نمایش هر برند باید یکتا باشد؛ لوگوی آپلودشده در صفحه اصلی، صفحه محصول و پنل مدیریت نمایش داده می‌شود و رنگ برند برای برندهای بدون لوگو به کار می‌رود.
      </p>

      <Modal
        open={modalOpen}
        onClose={() => { setModalOpen(false); setEditing(null); }}
        title={editing ? 'ویرایش برند' : 'افزودن برند جدید'}
        size="md"
      >
        <form onSubmit={handleSubmit} noValidate className="grid gap-3.5 sm:grid-cols-2">
          <div>
            <label htmlFor="brand-name" className="label">نام فارسی برند <span className="text-danger-500">*</span></label>
            <input id="brand-name" type="text" value={form.name} onChange={(event) => updateField('name', event.target.value)} className="input" placeholder="مثلاً زیمنس" aria-invalid={Boolean(errors.name)} />
            {errors.name ? <p role="alert" className="mt-1.5 text-[11.5px] font-medium text-danger-600">{errors.name}</p> : null}
          </div>
          <div>
            <label htmlFor="brand-english" className="label">نام انگلیسی برند <span className="text-danger-500">*</span></label>
            <input id="brand-english" type="text" value={form.englishName} onChange={(event) => updateField('englishName', event.target.value)} className="input" placeholder="Siemens" dir="ltr" aria-invalid={Boolean(errors.englishName)} />
            {errors.englishName ? <p role="alert" className="mt-1.5 text-[11.5px] font-medium text-danger-600">{errors.englishName}</p> : null}
          </div>
          <div>
            <label htmlFor="brand-country" className="label">کشور <span className="text-danger-500">*</span></label>
            <input id="brand-country" type="text" value={form.country} onChange={(event) => updateField('country', event.target.value)} className="input" placeholder="مثلاً آلمان" aria-invalid={Boolean(errors.country)} />
            {errors.country ? <p role="alert" className="mt-1.5 text-[11.5px] font-medium text-danger-600">{errors.country}</p> : null}
          </div>
          <div>
            <label htmlFor="brand-order" className="label">ترتیب نمایش</label>
            <input
              id="brand-order"
              type="number"
              min={0}
              step={1}
              value={String(form.order)}
              onChange={(event) => updateField('order', event.target.value === '' ? 0 : Number(event.target.value))}
              className="input"
              aria-invalid={Boolean(errors.order)}
            />
            <p className="mt-1.5 text-[10.5px] text-muted">این عدد باید بین برندها یکتا باشد و ترتیب نمایش را تعیین می‌کند.</p>
            {errors.order ? <p role="alert" className="mt-1.5 text-[11.5px] font-medium text-danger-600">{errors.order}</p> : null}
          </div>

          <div className="sm:col-span-2">
            <ImageUpload
              label="لوگو یا تصویر برند"
              value={form.logo}
              onChange={(value) => updateField('logo', value)}
              hint="برای لوگو بهتر است از PNG یا SVG با زمینه شفاف استفاده کنید. تصویر در بخش برندها و صفحه محصول نمایش داده می‌شود."
              maxDimension={500}
              quality={0.85}
              aspectClass="aspect-[16/9]"
              fit="contain"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="brand-color" className="label">رنگ نمایشی برند</label>
            <div className="flex items-center gap-2.5">
              <input
                id="brand-color"
                type="color"
                value={/^#[0-9a-fA-F]{6}$/.test(form.color) ? form.color : DEFAULT_COLOR}
                onChange={(event) => updateField('color', event.target.value)}
                className="h-11 w-14 cursor-pointer rounded-xl border border-white/70 bg-white/70 p-1"
                aria-label="انتخاب رنگ نمایشی"
              />
              <input
                type="text"
                value={form.color}
                onChange={(event) => updateField('color', event.target.value)}
                className="input font-mono text-[12px]"
                placeholder="#315A83"
                dir="ltr"
                aria-invalid={Boolean(errors.color)}
                aria-label="کد رنگ نمایشی"
              />
              <span className="badge badge-muted shrink-0">نمایشی</span>
            </div>
            {errors.color ? <p role="alert" className="mt-1.5 text-[11.5px] font-medium text-danger-600">{errors.color}</p> : null}
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="brand-description" className="label">توضیح برند <span className="text-danger-500">*</span></label>
            <textarea
              id="brand-description"
              value={form.description}
              onChange={(event) => updateField('description', event.target.value)}
              className="textarea min-h-[5rem]"
              placeholder="توضیح کوتاه و بی‌طرف درباره جایگاه برند."
              aria-invalid={Boolean(errors.description)}
            />
            {errors.description ? <p role="alert" className="mt-1.5 text-[11.5px] font-medium text-danger-600">{errors.description}</p> : null}
          </div>
          <div className="flex flex-col-reverse gap-2 border-t border-navy/[0.06] pt-4 sm:col-span-2 sm:flex-row sm:justify-end">
            <button type="button" onClick={() => { setModalOpen(false); setEditing(null); }} className="btn btn-outline">انصراف</button>
            <button type="submit" className="btn btn-accent">{editing ? 'ذخیره تغییرات' : 'افزودن برند'}</button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="حذف برند"
        size="md"
        footer={
          <>
            <button type="button" onClick={() => setDeleteTarget(null)} className="btn btn-outline btn-sm">انصراف</button>
            <button type="button" onClick={handleDelete} className="btn btn-danger btn-sm">
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              حذف برند
            </button>
          </>
        }
      >
        <p className="text-sm leading-7 text-muted">
          آیا از حذف برند «<strong className="font-bold text-ink">{deleteTarget?.name}</strong>» مطمئن هستید؟
          {deleteTarget && productCount(deleteTarget.id) > 0
            ? ` این برند ${formatNumber(productCount(deleteTarget.id))} محصول دارد؛ برای حذف، ابتدا برند محصولات را تغییر دهید.`
            : ' این برند محصولی ندارد و با حذف آن از کاتالوگ و صفحه اصلی حذف می‌شود.'}
        </p>
      </Modal>
    </div>
  );
}
