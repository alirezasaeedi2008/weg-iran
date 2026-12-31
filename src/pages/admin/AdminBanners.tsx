import { useState, type FormEvent } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { cn } from '../../lib/cn';
import { formatNumber } from '../../lib/format';
import type { Banner } from '../../types';
import { Modal } from '../../components/ui/Modal';
import { ImageUpload } from '../../components/admin/ImageUpload';

interface BannerForm {
  badge: string;
  title: string;
  subtitle: string;
  primaryLabel: string;
  primaryLink: string;
  secondaryLabel: string;
  secondaryLink: string;
  image?: string;
  active: boolean;
  order: number;
}

const emptyForm: BannerForm = {
  badge: '',
  title: '',
  subtitle: '',
  primaryLabel: 'مشاهده محصولات',
  primaryLink: '/products',
  secondaryLabel: 'درخواست استعلام قیمت',
  secondaryLink: '/quote',
  image: undefined,
  active: true,
  order: 1,
};

export default function AdminBanners() {
  const { db, addBanner, updateBanner, deleteBanner } = useData();
  const toast = useToast();
  const banners = db.banners.slice().sort((a, b) => a.order - b.order);
  const activeCount = banners.filter((b) => b.active).length;

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Banner | null>(null);
  const [form, setForm] = useState<BannerForm>(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [deleteTarget, setDeleteTarget] = useState<Banner | null>(null);

  const openAdd = () => {
    setEditing(null);
    setForm({ ...emptyForm, order: banners.length + 1 });
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (banner: Banner) => {
    setEditing(banner);
    setForm({
      badge: banner.badge,
      title: banner.title,
      subtitle: banner.subtitle,
      primaryLabel: banner.primaryLabel,
      primaryLink: banner.primaryLink,
      secondaryLabel: banner.secondaryLabel,
      secondaryLink: banner.secondaryLink,
      image: banner.image,
      active: banner.active,
      order: banner.order,
    });
    setErrors({});
    setModalOpen(true);
  };

  const updateField = <K extends keyof BannerForm>(field: K, value: BannerForm[K]) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const next: Record<string, string> = {};
    if (form.badge.trim().length < 3) next.badge = 'برچسب بالای بنر را وارد کنید (حداقل ۳ کاراکتر).';
    if (form.title.trim().length < 10) next.title = 'عنوان بنر را کامل‌تر بنویسید (حداقل ۱۰ کاراکتر).';
    if (form.subtitle.trim().length < 20) next.subtitle = 'توضیح بنر را کامل‌تر بنویسید (حداقل ۲۰ کاراکتر).';
    if (form.primaryLabel.trim().length < 3) next.primaryLabel = 'متن دکمه اصلی را وارد کنید.';
    if (!form.primaryLink.trim().startsWith('/')) next.primaryLink = 'لینک دکمه اصلی باید با / شروع شود (مثلاً /products).';
    if (form.secondaryLabel.trim().length < 3) next.secondaryLabel = 'متن دکمه دوم را وارد کنید.';
    if (!form.secondaryLink.trim().startsWith('/')) next.secondaryLink = 'لینک دکمه دوم باید با / شروع شود (مثلاً /quote).';
    if (!Number.isFinite(form.order) || form.order < 0) next.order = 'ترتیب نمایش باید صفر یا بزرگ‌تر باشد.';
    const cleaned = Object.fromEntries(Object.entries(next).filter(([, value]) => value));
    if (Object.keys(cleaned).length > 0) {
      setErrors(cleaned);
      return;
    }
    const data = {
      badge: form.badge.trim(),
      title: form.title.trim(),
      subtitle: form.subtitle.trim(),
      primaryLabel: form.primaryLabel.trim(),
      primaryLink: form.primaryLink.trim(),
      secondaryLabel: form.secondaryLabel.trim(),
      secondaryLink: form.secondaryLink.trim(),
      image: form.image || undefined,
      active: form.active,
      order: Math.floor(Number(form.order)),
    };
    if (editing) {
      updateBanner(editing.id, data);
      toast.success('بنر ویرایش شد.');
    } else {
      addBanner(data);
      toast.success('بنر جدید اضافه شد.');
    }
    setModalOpen(false);
    setEditing(null);
  };

  const handleToggle = (banner: Banner) => {
    updateBanner(banner.id, { active: !banner.active });
    toast.success(banner.active ? 'بنر غیرفعال شد.' : 'بنر فعال شد.');
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    deleteBanner(deleteTarget.id);
    toast.success('بنر حذف شد.');
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 className="text-[20px] font-black leading-[1.7] text-navy sm:text-[23px]">مدیریت بنرها</h2>
          <p className="mt-1.5 text-[12.5px] leading-6 text-muted">
            بنرهای بخش هیرو صفحه اصلی را مدیریت کنید. فقط بنرهای فعال (به ترتیب شماره ترتیب) در صفحه اصلی نمایش داده می‌شوند و در صورت وجود بیش از یک بنر، کنترل‌های جابه‌جایی فعال می‌شود.
          </p>
        </div>
        <button type="button" onClick={openAdd} className="btn btn-accent btn-sm self-start lg:self-auto">
          <Plus className="h-4 w-4" aria-hidden="true" />
          افزودن بنر جدید
        </button>
      </div>

      <div className="flex items-start gap-2.5 rounded-xl border border-warning-100 bg-warning-50 px-3.5 py-3 text-[11.5px] leading-6 text-warning-700">
        <span className="mt-0.5 text-[13px] font-black" aria-hidden="true">!</span>
        <span>
          {activeCount === 0
            ? 'در حال حاضر هیچ بنر فعالی وجود ندارد؛ صفحه اصلی به‌صورت خودکار بنر پیش‌فرض داخلی را نمایش می‌دهد. برای نمایش محتوای دلخواه، حداقل یک بنر را فعال کنید.'
            : `${formatNumber(activeCount)} بنر فعال است. لینک دکمه‌ها باید مسیر داخلی معتبر باشد (مانند /products، /quote، /products?category=gearbox یا /articles).`}
        </span>
      </div>

      {banners.length === 0 ? (
        <div className="glass-soft rounded-[26px] border-dashed p-10 text-center">
          <p className="text-sm font-bold text-ink">هنوز بنری ثبت نشده است</p>
          <p className="mt-1.5 text-[12px] text-muted">با افزودن بنر، می‌توانید پیام اصلی صفحه اصلی را مدیریت کنید.</p>
          <button type="button" onClick={openAdd} className="btn btn-accent btn-sm mt-4">
            <Plus className="h-4 w-4" aria-hidden="true" />
            افزودن بنر
          </button>
        </div>
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          {banners.map((banner) => (
            <article key={banner.id} className={cn('card overflow-hidden', !banner.active && 'opacity-75')}>
              <div className="relative overflow-hidden bg-[linear-gradient(135deg,#17408A_0%,#0D295A_55%,#081B3C_100%)] p-4 text-white sm:p-5">
                {banner.image ? (
                  <>
                    <img src={banner.image} alt="" className="absolute inset-0 h-full w-full object-cover" />
                    <div className="absolute inset-0 bg-[#081B3C]/70" aria-hidden="true" />
                  </>
                ) : null}
                <div className="pattern-grid-dark absolute inset-0 opacity-70" aria-hidden="true" />
                <div className="absolute -left-10 -top-10 h-36 w-36 rounded-full bg-accent/10 blur-2xl" aria-hidden="true" />
                <div className="relative">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-1 text-[10.5px] text-white/80">
                      <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
                      {banner.badge}
                    </span>
                    <span className="badge bg-white/10 text-white/80">ترتیب {formatNumber(banner.order)}</span>
                  </div>
                  <h3 className="mt-3 text-[17px] font-black leading-8">{banner.title}</h3>
                  <p className="mt-2 line-clamp-2 text-[12px] leading-6 text-white/65">{banner.subtitle}</p>
                  <div className="mt-3.5 flex flex-wrap gap-2">
                    <span className="rounded-md bg-accent px-2.5 py-1.5 text-[10.5px] font-bold text-navy">{banner.primaryLabel}</span>
                    <span className="rounded-md border border-white/20 px-2.5 py-1.5 text-[10.5px] text-white/85">{banner.secondaryLabel}</span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 border-t border-white/10 pt-2.5 font-mono text-[10px] text-white/45" dir="ltr">
                    <span>{banner.primaryLink}</span>
                    <span>{banner.secondaryLink}</span>
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 p-3.5">
                <button
                  type="button"
                  role="switch"
                  aria-checked={banner.active}
                  onClick={() => handleToggle(banner)}
                  className="inline-flex items-center gap-2 rounded-lg px-1 py-1 text-[11.5px] font-bold"
                >
                  <span className={cn('relative h-5 w-9 rounded-full transition-colors', banner.active ? 'bg-success-500' : 'bg-slate-300')} aria-hidden="true">
                    <span className={cn('absolute top-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-all', banner.active ? 'right-[18px]' : 'right-0.5')} />
                  </span>
                  <span className={banner.active ? 'text-success-700' : 'text-muted'}>{banner.active ? 'فعال در صفحه اصلی' : 'غیرفعال'}</span>
                </button>
                <div className="flex items-center gap-1.5">
                  <button type="button" onClick={() => openEdit(banner)} className="btn btn-outline btn-sm px-2.5">
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    ویرایش
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(banner)}
                    className="icon-btn h-9 w-9 text-danger-600 hover:bg-danger-50 hover:text-danger-700"
                    aria-label={`حذف بنر ${banner.title}`}
                    title="حذف بنر"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => { setModalOpen(false); setEditing(null); }}
        title={editing ? 'ویرایش بنر صفحه اصلی' : 'افزودن بنر جدید'}
        description="متن‌ها و لینک‌های دو دکمه بنر را مشخص کنید. لینک‌ها باید مسیر داخلی معتبر باشند."
        size="lg"
      >
        <form onSubmit={handleSubmit} noValidate className="grid gap-3.5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="banner-badge" className="label">برچسب بالای عنوان <span className="text-danger-500">*</span></label>
            <input id="banner-badge" type="text" value={form.badge} onChange={(event) => updateField('badge', event.target.value)} className="input" placeholder="مثلاً تأمین تخصصی الکتروموتور صنعتی" aria-invalid={Boolean(errors.badge)} />
            {errors.badge ? <p role="alert" className="mt-1.5 text-[11.5px] font-medium text-danger-600">{errors.badge}</p> : null}
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="banner-title" className="label">عنوان اصلی بنر <span className="text-danger-500">*</span></label>
            <input id="banner-title" type="text" value={form.title} onChange={(event) => updateField('title', event.target.value)} className="input" placeholder="عنوان اصلی (H1 صفحه اصلی)" aria-invalid={Boolean(errors.title)} />
            {errors.title ? <p role="alert" className="mt-1.5 text-[11.5px] font-medium text-danger-600">{errors.title}</p> : null}
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="banner-subtitle" className="label">توضیح بنر <span className="text-danger-500">*</span></label>
            <textarea id="banner-subtitle" value={form.subtitle} onChange={(event) => updateField('subtitle', event.target.value)} className="textarea min-h-[5rem]" placeholder="توضیح کوتاه و حرفه‌ای درباره ارزش پیشنهادی" aria-invalid={Boolean(errors.subtitle)} />
            {errors.subtitle ? <p role="alert" className="mt-1.5 text-[11.5px] font-medium text-danger-600">{errors.subtitle}</p> : null}
          </div>
          <div>
            <label htmlFor="banner-primary-label" className="label">متن دکمه اصلی <span className="text-danger-500">*</span></label>
            <input id="banner-primary-label" type="text" value={form.primaryLabel} onChange={(event) => updateField('primaryLabel', event.target.value)} className="input" placeholder="مشاهده محصولات" aria-invalid={Boolean(errors.primaryLabel)} />
            {errors.primaryLabel ? <p role="alert" className="mt-1.5 text-[11.5px] font-medium text-danger-600">{errors.primaryLabel}</p> : null}
          </div>
          <div>
            <label htmlFor="banner-primary-link" className="label">لینک دکمه اصلی <span className="text-danger-500">*</span></label>
            <input id="banner-primary-link" type="text" value={form.primaryLink} onChange={(event) => updateField('primaryLink', event.target.value)} className="input font-mono text-[12px]" placeholder="/products" dir="ltr" aria-invalid={Boolean(errors.primaryLink)} />
            {errors.primaryLink ? <p role="alert" className="mt-1.5 text-[11.5px] font-medium leading-5 text-danger-600">{errors.primaryLink}</p> : null}
          </div>
          <div>
            <label htmlFor="banner-secondary-label" className="label">متن دکمه دوم <span className="text-danger-500">*</span></label>
            <input id="banner-secondary-label" type="text" value={form.secondaryLabel} onChange={(event) => updateField('secondaryLabel', event.target.value)} className="input" placeholder="درخواست استعلام قیمت" aria-invalid={Boolean(errors.secondaryLabel)} />
            {errors.secondaryLabel ? <p role="alert" className="mt-1.5 text-[11.5px] font-medium text-danger-600">{errors.secondaryLabel}</p> : null}
          </div>
          <div>
            <label htmlFor="banner-secondary-link" className="label">لینک دکمه دوم <span className="text-danger-500">*</span></label>
            <input id="banner-secondary-link" type="text" value={form.secondaryLink} onChange={(event) => updateField('secondaryLink', event.target.value)} className="input font-mono text-[12px]" placeholder="/quote" dir="ltr" aria-invalid={Boolean(errors.secondaryLink)} />
            {errors.secondaryLink ? <p role="alert" className="mt-1.5 text-[11.5px] font-medium leading-5 text-danger-600">{errors.secondaryLink}</p> : null}
          </div>
          <div className="sm:col-span-2">
            <ImageUpload
              label="تصویر بنر (اختیاری)"
              value={form.image}
              onChange={(value) => updateField('image', value)}
              hint="در صورت آپلود، تصویر در بخش اصلی صفحه اصلی (هیرو) به‌جای تصویر محصول منتخب نمایش داده می‌شود. نسبت پیشنهادی ۱:۱ یا ۴:۳."
              maxDimension={1400}
              quality={0.78}
              aspectClass="aspect-[16/9]"
            />
          </div>
          <div>
            <label htmlFor="banner-order" className="label">ترتیب نمایش</label>
            <input
              id="banner-order"
              type="number"
              min={0}
              step={1}
              value={String(form.order)}
              onChange={(event) => updateField('order', event.target.value === '' ? 0 : Number(event.target.value))}
              className="input"
              aria-invalid={Boolean(errors.order)}
            />
            {errors.order ? <p role="alert" className="mt-1.5 text-[11.5px] font-medium text-danger-600">{errors.order}</p> : null}
          </div>
          <div className="flex items-end">
            <label className="flex w-full cursor-pointer items-center gap-2 rounded-lg border border-white/60 bg-white/45 px-3.5 py-3 text-[12.5px] font-medium text-ink">
              <input type="checkbox" checked={form.active} onChange={(event) => updateField('active', event.target.checked)} className="h-4 w-4 rounded border-line accent-navy" />
              نمایش این بنر در صفحه اصلی
            </label>
          </div>
          <div className="rounded-2xl bg-white/45 px-3.5 py-3 text-[10.5px] leading-5 text-muted sm:col-span-2">
            مسیرهای پرکاربرد: <span className="font-mono" dir="ltr">/products</span>، <span className="font-mono" dir="ltr">/quote</span>، <span className="font-mono" dir="ltr">/products?category=explosion-proof</span>، <span className="font-mono" dir="ltr">/contact?type=consultation</span>، <span className="font-mono" dir="ltr">/articles</span>
          </div>
          <div className="flex flex-col-reverse gap-2 border-t border-navy/[0.06] pt-4 sm:col-span-2 sm:flex-row sm:justify-end">
            <button type="button" onClick={() => { setModalOpen(false); setEditing(null); }} className="btn btn-outline">انصراف</button>
            <button type="submit" className="btn btn-accent">{editing ? 'ذخیره تغییرات بنر' : 'افزودن بنر'}</button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="حذف بنر"
        size="md"
        footer={
          <>
            <button type="button" onClick={() => setDeleteTarget(null)} className="btn btn-outline btn-sm">انصراف</button>
            <button type="button" onClick={handleDelete} className="btn btn-danger btn-sm">
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              حذف بنر
            </button>
          </>
        }
      >
        <p className="text-sm leading-7 text-muted">
          آیا از حذف بنر «<strong className="font-bold text-ink">{deleteTarget?.title}</strong>» مطمئن هستید؟ این عملیات قابل بازگشت نیست.
        </p>
      </Modal>
    </div>
  );
}
