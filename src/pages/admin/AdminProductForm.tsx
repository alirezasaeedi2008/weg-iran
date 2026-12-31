import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, Plus, Save, Trash2 } from 'lucide-react';
import { emptyProductInput, useData, type ProductInput } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { cn } from '../../lib/cn';
import { formatNumber, toEnglishDigits } from '../../lib/format';
import { categoryOptionLabel, flattenCategoryTree, getCategoryPath } from '../../lib/categories';
import type { Phase, Product, SalesMode, SpecRow } from '../../types';
import { EmptyState } from '../../components/ui/Primitives';
import { ImageUpload } from '../../components/admin/ImageUpload';

type ProductFormState = Omit<ProductInput, 'features' | 'extraSpecs' | 'price'> & {
  priceInput: string;
  featuresText: string;
  extraSpecs: SpecRow[];
};

const SKU_PATTERN = /^[A-Z0-9_-]+$/;

const IP_OPTIONS = ['IP54', 'IP55', 'IP65', 'IP66', 'IP67', 'IP68'];
const EFFICIENCY_OPTIONS = ['IE1', 'IE2', 'IE3', 'IE4'];
const MOUNTING_OPTIONS = ['B3', 'B5', 'B35', 'B14', 'B34'];

function buildInitial(product: Product | undefined, defaultCategoryId: string, defaultBrandId: string): ProductFormState {
  if (product) {
    return {
      name: product.name,
      categoryId: product.categoryId,
      brandId: product.brandId,
      model: product.model,
      sku: product.sku,
      powerKw: product.powerKw,
      powerHp: product.powerHp,
      rpm: product.rpm,
      voltage: product.voltage,
      phase: product.phase,
      ipRating: product.ipRating,
      efficiencyClass: product.efficiencyClass,
      mounting: product.mounting,
      salesMode: product.salesMode,
      priceInput: product.price !== null ? String(product.price) : '',
      stock: product.stock,
      warrantyMonths: product.warrantyMonths,
      shortDescription: product.shortDescription,
      description: product.description,
      featuresText: product.features.join('\n'),
      extraSpecs: product.extraSpecs.map((spec) => ({ ...spec })),
      image: product.image,
      featured: product.featured,
      active: product.active,
      popularity: product.popularity,
    };
  }
  const empty = emptyProductInput(defaultCategoryId, defaultBrandId);
  return {
    name: empty.name,
    categoryId: empty.categoryId,
    brandId: empty.brandId,
    model: empty.model,
    sku: empty.sku,
    powerKw: empty.powerKw,
    powerHp: empty.powerHp,
    rpm: empty.rpm,
    voltage: empty.voltage,
    phase: empty.phase,
    ipRating: empty.ipRating,
    efficiencyClass: empty.efficiencyClass,
    mounting: empty.mounting,
    salesMode: empty.salesMode,
    stock: empty.stock,
    warrantyMonths: empty.warrantyMonths,
    shortDescription: empty.shortDescription,
    description: empty.description,
    image: empty.image,
    featured: empty.featured,
    active: empty.active,
    popularity: empty.popularity,
    priceInput: '10000000',
    featuresText: '',
    extraSpecs: [],
  };
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="mt-1.5 text-[11.5px] font-medium leading-5 text-danger-600">
      {message}
    </p>
  );
}

export default function AdminProductForm() {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const toast = useToast();
  const { db, createProduct, updateProduct } = useData();

  const categories = db.categories.slice().sort((a, b) => a.order - b.order);
  const flatCategories = flattenCategoryTree(categories);
  const brands = db.brands.slice().sort((a, b) => a.order - b.order);
  const existing = id ? db.products.find((product) => product.id === id) : undefined;
  const defaultCategoryId = categories.find((c) => c.slug === 'three-phase')?.id ?? categories[0]?.id ?? '';
  const defaultBrandId = brands[0]?.id ?? '';

  const [form, setForm] = useState<ProductFormState>(() => buildInitial(existing, defaultCategoryId, defaultBrandId));
  const [errors, setErrors] = useState<Record<string, string>>({});

  const update = <K extends keyof ProductFormState>(field: K, value: ProductFormState[K]) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const handleCategoryChange = (categoryId: string) => {
    const path = getCategoryPath(categories, categoryId);
    const phase: Phase = path.some((item) => item.slug === 'single-phase') ? 'single' : 'three';
    setForm((prev) => ({ ...prev, categoryId, phase }));
    setErrors((prev) => ({ ...prev, categoryId: '' }));
  };

  const handleSkuChange = (rawValue: string) => {
    const converted = toEnglishDigits(rawValue).toUpperCase();
    const cleaned = converted.replace(/[^A-Z0-9_-]/g, '');
    setForm((prev) => ({ ...prev, sku: cleaned }));
    setErrors((prev) => ({
      ...prev,
      sku: converted !== cleaned ? 'کد کالا فقط می‌تواند شامل حروف و اعداد انگلیسی، خط تیره و زیرخط باشد.' : '',
    }));
  };

  const addSpecRow = () => {
    setForm((prev) => ({ ...prev, extraSpecs: [...prev.extraSpecs, { label: '', value: '' }] }));
    setErrors((prev) => ({ ...prev, extraSpecs: '' }));
  };

  const updateSpecRow = (index: number, field: keyof SpecRow, value: string) => {
    setForm((prev) => ({
      ...prev,
      extraSpecs: prev.extraSpecs.map((row, rowIndex) => (rowIndex === index ? { ...row, [field]: value } : row)),
    }));
    setErrors((prev) => ({ ...prev, extraSpecs: '' }));
  };

  const removeSpecRow = (index: number) => {
    setForm((prev) => ({ ...prev, extraSpecs: prev.extraSpecs.filter((_, rowIndex) => rowIndex !== index) }));
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const next: Record<string, string> = {};
    const skuConverted = toEnglishDigits(form.sku).trim().toUpperCase();
    const skuClean = skuConverted.replace(/[^A-Z0-9_-]/g, '');
    const priceClean = Number(toEnglishDigits(form.priceInput).replace(/[^\d]/g, ''));

    if (form.name.trim().length < 3) next.name = 'نام محصول را کامل وارد کنید (حداقل ۳ کاراکتر).';
    if (!form.categoryId) next.categoryId = 'دسته‌بندی محصول را انتخاب کنید.';
    if (!form.brandId) next.brandId = 'برند محصول را انتخاب کنید.';
    if (form.model.trim().length < 2) next.model = 'مدل محصول را وارد کنید.';
    if (skuConverted !== skuClean || (skuClean && !SKU_PATTERN.test(skuClean))) {
      next.sku = 'کد کالا باید فقط با حروف و اعداد انگلیسی (بدون حروف فارسی) و خط تیره وارد شود.';
    } else if (skuClean.length < 2) next.sku = 'کد کالا (SKU) را وارد کنید.';
    else if (db.products.some((p) => p.sku.toUpperCase() === skuClean && p.id !== id)) next.sku = 'این کد کالا قبلاً برای محصول دیگری ثبت شده است.';
    if (form.shortDescription.trim().length < 10) next.shortDescription = 'توضیح کوتاه را کامل‌تر بنویسید (حداقل ۱۰ کاراکتر).';
    if (form.description.trim().length < 20) next.description = 'توضیحات کامل را وارد کنید (حداقل ۲۰ کاراکتر).';
    if (!(form.powerKw > 0)) next.powerKw = 'توان (کیلووات) باید بزرگ‌تر از صفر باشد.';
    if (!(form.powerHp > 0)) next.powerHp = 'توان (اسب بخار) باید بزرگ‌تر از صفر باشد.';
    if (!(form.rpm > 0)) next.rpm = 'دور نامی باید بزرگ‌تر از صفر باشد.';
    if (!(form.voltage > 0)) next.voltage = 'ولتاژ نامی باید بزرگ‌تر از صفر باشد.';
    if (form.salesMode !== 'quote' && !(priceClean > 0)) next.priceInput = 'برای حالت فروش قیمت‌ثابت یا ترکیبی، قیمت نمایشی بزرگ‌تر از صفر وارد کنید.';
    if (!Number.isFinite(form.stock) || form.stock < 0) next.stock = 'موجودی باید صفر یا بزرگ‌تر باشد.';
    if (!Number.isFinite(form.warrantyMonths) || form.warrantyMonths < 0) next.warrantyMonths = 'مدت گارانتی نمی‌تواند منفی باشد.';
    if (!Number.isFinite(form.popularity) || form.popularity < 0) next.popularity = 'امتیاز محبوبیت باید صفر یا بزرگ‌تر باشد.';

    const incompleteSpec = form.extraSpecs.some((row) => (row.label.trim() && !row.value.trim()) || (!row.label.trim() && row.value.trim()));
    if (incompleteSpec) next.extraSpecs = 'عنوان و مقدار همه ردیف‌های مشخصات تکمیلی را کامل کنید یا ردیف ناقص را حذف کنید.';

    const cleanedErrors = Object.fromEntries(Object.entries(next).filter(([, value]) => value));
    if (Object.keys(cleanedErrors).length > 0) {
      setErrors(cleanedErrors);
      toast.error('لطفاً خطاهای فرم را برطرف کنید.');
      window.setTimeout(() => {
        const firstInvalid = document.querySelector<HTMLElement>('[aria-invalid="true"]');
        firstInvalid?.focus();
        firstInvalid?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 60);
      return;
    }

    const input: ProductInput = {
      name: form.name.trim(),
      categoryId: form.categoryId,
      brandId: form.brandId,
      model: form.model.trim(),
      sku: skuClean,
      powerKw: Number(form.powerKw),
      powerHp: Number(form.powerHp),
      rpm: Number(form.rpm),
      voltage: Number(form.voltage),
      phase: form.phase,
      ipRating: form.ipRating,
      efficiencyClass: form.efficiencyClass,
      mounting: form.mounting,
      price: form.salesMode === 'quote' ? null : priceClean,
      salesMode: form.salesMode,
      stock: Math.max(0, Math.floor(Number(form.stock))),
      warrantyMonths: Math.max(0, Math.floor(Number(form.warrantyMonths))),
      shortDescription: form.shortDescription.trim(),
      description: form.description.trim(),
      features: form.featuresText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean),
      extraSpecs: form.extraSpecs
        .map((row) => ({ label: row.label.trim(), value: row.value.trim() }))
        .filter((row) => row.label && row.value),
      image: form.image || undefined,
      featured: form.featured,
      active: form.active,
      popularity: Math.min(100, Math.max(0, Math.round(Number(form.popularity)))),
    };

    if (isEdit && existing) {
      updateProduct(existing.id, input);
      toast.success(`محصول «${input.name}» با موفقیت ویرایش شد.`);
    } else {
      createProduct(input);
      toast.success(`محصول «${input.name}» به کاتالوگ اضافه شد.`);
    }
    navigate('/admin/products');
  };

  if (isEdit && !existing) {
    return (
      <EmptyState
        icon={<Save className="h-6 w-6" aria-hidden="true" />}
        title="محصول موردنظر پیدا نشد"
        description="ممکن است این محصول حذف شده باشد. به فهرست محصولات بازگردید و دوباره تلاش کنید."
        action={<Link to="/admin/products" className="btn btn-navy">بازگشت به مدیریت محصولات</Link>}
      />
    );
  }

  const inputClass = (field: string, base = 'input') => cn(base, errors[field] && 'border-danger-500');

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-[20px] font-black leading-[1.7] text-navy sm:text-[23px]">{isEdit ? 'ویرایش محصول' : 'افزودن محصول جدید'}</h2>
          <p className="mt-1.5 text-[12.5px] leading-6 text-muted">
            {isEdit
              ? 'مشخصات فنی، قیمت نمایشی، حالت فروش و موجودی محصول را ویرایش کنید. تغییرات بلافاصله در فروشگاه اعمال می‌شود.'
              : 'اطلاعات محصول جدید را تکمیل کنید. محصول پس از ذخیره در کاتالوگ نمایشی قابل مشاهده خواهد بود.'}
          </p>
        </div>
        <Link to="/admin/products" className="btn btn-outline btn-sm self-start sm:self-auto">
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
          بازگشت به فهرست محصولات
        </Link>
      </div>

      {categories.length === 0 || brands.length === 0 ? (
        <div className="rounded-xl border border-danger-100 bg-danger-50 px-4 py-3 text-[12px] leading-6 text-danger-700">
          برای ثبت محصول، حداقل یک دسته‌بندی و یک برند لازم است.
          {categories.length === 0 ? <> <Link to="/admin/categories" className="font-bold underline">افزودن دسته‌بندی</Link></> : null}
          {brands.length === 0 ? <> <Link to="/admin/brands" className="font-bold underline">افزودن برند</Link></> : null}
        </div>
      ) : null}

      <section className="card p-4 sm:p-5" aria-labelledby="product-basic-title">
        <h3 id="product-basic-title" className="text-[14px] font-black text-navy">۱. اطلاعات پایه محصول</h3>
        <div className="mt-4 grid gap-3.5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="product-name" className="label">نام محصول <span className="text-danger-500">*</span></label>
            <input
              id="product-name"
              type="text"
              value={form.name}
              onChange={(event) => update('name', event.target.value)}
              className={inputClass('name')}
              placeholder="مثلاً الکتروموتور سه فاز ۷.۵ کیلووات ۱۵۰۰ دور"
              aria-invalid={Boolean(errors.name)}
            />
            <FieldError message={errors.name} />
          </div>

          <div className="sm:col-span-2">
            <ImageUpload
              label="تصویر محصول"
              value={form.image}
              onChange={(value) => update('image', value)}
              hint="تصویر روی کارت محصول، صفحه محصول و بخش منتخب نمایش داده می‌شود. تصویر به‌صورت خودکار فشرده می‌شود؛ در نسخه واقعی در Supabase Storage ذخیره خواهد شد."
              maxDimension={1000}
              quality={0.78}
              aspectClass="aspect-[4/3]"
              fit="contain"
            />
          </div>

          <div>
            <label htmlFor="product-category" className="label">دسته‌بندی <span className="text-danger-500">*</span></label>
            <select
              id="product-category"
              value={form.categoryId}
              onChange={(event) => handleCategoryChange(event.target.value)}
              className={inputClass('categoryId', 'select')}
              aria-invalid={Boolean(errors.categoryId)}
            >
              <option value="">انتخاب دسته‌بندی</option>
              {flatCategories.map(({ category, depth }) => (
                <option key={category.id} value={category.id}>{categoryOptionLabel(category, depth)}</option>
              ))}
            </select>
            <FieldError message={errors.categoryId} />
          </div>

          <div>
            <label htmlFor="product-brand" className="label">برند <span className="text-danger-500">*</span></label>
            <select
              id="product-brand"
              value={form.brandId}
              onChange={(event) => update('brandId', event.target.value)}
              className={inputClass('brandId', 'select')}
              aria-invalid={Boolean(errors.brandId)}
            >
              <option value="">انتخاب برند</option>
              {brands.map((brand) => (
                <option key={brand.id} value={brand.id}>{brand.name} ({brand.englishName})</option>
              ))}
            </select>
            <FieldError message={errors.brandId} />
          </div>

          <div>
            <label htmlFor="product-model" className="label">مدل محصول <span className="text-danger-500">*</span></label>
            <input
              id="product-model"
              type="text"
              value={form.model}
              onChange={(event) => update('model', event.target.value)}
              className={cn(inputClass('model'), 'font-mono text-[12.5px]')}
              placeholder="مثلاً WI-SF75-4"
              dir="ltr"
              aria-invalid={Boolean(errors.model)}
            />
            <FieldError message={errors.model} />
          </div>

          <div>
            <label htmlFor="product-sku" className="label">کد کالا (SKU) <span className="text-danger-500">*</span></label>
            <input
              id="product-sku"
              type="text"
              value={form.sku}
              onChange={(event) => handleSkuChange(event.target.value)}
              className={cn(inputClass('sku'), 'font-mono text-[12.5px]')}
              placeholder="مثلاً WI-1001"
              dir="ltr"
              inputMode="text"
              autoCapitalize="characters"
              spellCheck={false}
              aria-invalid={Boolean(errors.sku)}
            />
            <p className="mt-1.5 text-[10.5px] text-muted">فقط حروف و اعداد انگلیسی، خط تیره و زیرخط مجاز است.</p>
            <FieldError message={errors.sku} />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="product-short" className="label">توضیح کوتاه <span className="text-danger-500">*</span></label>
            <textarea
              id="product-short"
              value={form.shortDescription}
              onChange={(event) => update('shortDescription', event.target.value)}
              className={cn(inputClass('shortDescription'), 'textarea min-h-[4.5rem]')}
              placeholder="یک یا دو جمله درباره کاربرد محصول (در کارت محصول نمایش داده می‌شود)."
              aria-invalid={Boolean(errors.shortDescription)}
            />
            <FieldError message={errors.shortDescription} />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="product-description" className="label">توضیحات کامل <span className="text-danger-500">*</span></label>
            <textarea
              id="product-description"
              value={form.description}
              onChange={(event) => update('description', event.target.value)}
              className={cn(inputClass('description'), 'textarea min-h-[8rem]')}
              placeholder="توضیحات فنی و کاربردی محصول. برای پاراگراف جدید، یک خط خالی بین متن‌ها بگذارید."
              aria-invalid={Boolean(errors.description)}
            />
            <FieldError message={errors.description} />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="product-features" className="label">ویژگی‌ها و نکات فنی (هر خط یک ویژگی)</label>
            <textarea
              id="product-features"
              value={form.featuresText}
              onChange={(event) => update('featuresText', event.target.value)}
              className="textarea min-h-[6.5rem]"
              placeholder={'بدنه چدنی با پره‌های خنک‌کننده\nمناسب کارکرد پیوسته صنعتی'}
            />
            <p className="mt-1.5 text-[10.5px] leading-5 text-muted">این موارد در صفحه محصول زیر عنوان «ویژگی‌ها و نکات فنی» نمایش داده می‌شوند.</p>
          </div>
        </div>
      </section>

      <section className="card p-4 sm:p-5" aria-labelledby="product-specs-title">
        <h3 id="product-specs-title" className="text-[14px] font-black text-navy">۲. مشخصات فنی</h3>
        <div className="mt-4 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="product-kw" className="label">توان (کیلووات) <span className="text-danger-500">*</span></label>
            <input
              id="product-kw"
              type="number"
              min={0}
              step="any"
              value={form.powerKw === 0 ? '' : String(form.powerKw)}
              onChange={(event) => update('powerKw', event.target.value === '' ? 0 : Number(event.target.value))}
              className={inputClass('powerKw')}
              placeholder="۷.۵"
              aria-invalid={Boolean(errors.powerKw)}
            />
            <FieldError message={errors.powerKw} />
          </div>

          <div>
            <label htmlFor="product-hp" className="label">توان (اسب بخار) <span className="text-danger-500">*</span></label>
            <input
              id="product-hp"
              type="number"
              min={0}
              step="any"
              value={form.powerHp === 0 ? '' : String(form.powerHp)}
              onChange={(event) => update('powerHp', event.target.value === '' ? 0 : Number(event.target.value))}
              className={inputClass('powerHp')}
              placeholder="۱۰"
              aria-invalid={Boolean(errors.powerHp)}
            />
            <FieldError message={errors.powerHp} />
          </div>

          <div>
            <label htmlFor="product-rpm" className="label">دور نامی (دور بر دقیقه) <span className="text-danger-500">*</span></label>
            <input
              id="product-rpm"
              type="number"
              min={0}
              step="any"
              value={form.rpm === 0 ? '' : String(form.rpm)}
              onChange={(event) => update('rpm', event.target.value === '' ? 0 : Number(event.target.value))}
              className={inputClass('rpm')}
              placeholder="۱۵۰۰"
              aria-invalid={Boolean(errors.rpm)}
            />
            <FieldError message={errors.rpm} />
          </div>

          <div>
            <label htmlFor="product-voltage" className="label">ولتاژ نامی (ولت) <span className="text-danger-500">*</span></label>
            <input
              id="product-voltage"
              type="number"
              min={0}
              step="any"
              value={form.voltage === 0 ? '' : String(form.voltage)}
              onChange={(event) => update('voltage', event.target.value === '' ? 0 : Number(event.target.value))}
              className={inputClass('voltage')}
              placeholder="۴۰۰"
              aria-invalid={Boolean(errors.voltage)}
            />
            <FieldError message={errors.voltage} />
          </div>

          <div>
            <label htmlFor="product-phase" className="label">نوع فاز</label>
            <select id="product-phase" value={form.phase} onChange={(event) => update('phase', event.target.value as Phase)} className="select">
              <option value="three">سه فاز</option>
              <option value="single">تک فاز</option>
            </select>
            <p className="mt-1.5 text-[10.5px] text-muted">با تغییر دسته‌بندی، نوع فاز به‌صورت خودکار تنظیم می‌شود و قابل تغییر است.</p>
          </div>

          <div>
            <label htmlFor="product-ip" className="label">سطح حفاظت IP</label>
            <select id="product-ip" value={form.ipRating} onChange={(event) => update('ipRating', event.target.value)} className="select">
              {Array.from(new Set([...IP_OPTIONS, form.ipRating])).map((value) => (
                <option key={value} value={value}>{value}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="product-eff" className="label">کلاس راندمان</label>
            <select id="product-eff" value={form.efficiencyClass} onChange={(event) => update('efficiencyClass', event.target.value)} className="select">
              {Array.from(new Set([...EFFICIENCY_OPTIONS, form.efficiencyClass])).map((value) => (
                <option key={value} value={value}>{value}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="product-mount" className="label">نوع نصب</label>
            <select id="product-mount" value={form.mounting} onChange={(event) => update('mounting', event.target.value)} className="select">
              {Array.from(new Set([...MOUNTING_OPTIONS, form.mounting])).map((value) => (
                <option key={value} value={value}>{value}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-5 border-t border-navy/[0.06] pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="text-[12.5px] font-bold text-navy">مشخصات تکمیلی (جدول صفحه محصول)</h4>
              <p className="mt-0.5 text-[10.5px] text-muted">می‌توانید ردیف‌های دلخواه مانند نوع کاربری، جهت چرخش یا شرایط محیطی اضافه کنید.</p>
            </div>
            <button type="button" onClick={addSpecRow} className="btn btn-outline btn-sm">
              <Plus className="h-4 w-4" aria-hidden="true" />
              افزودن مشخصه
            </button>
          </div>
          {form.extraSpecs.length === 0 ? (
            <p className="mt-3 rounded-2xl bg-white/45 px-3 py-2.5 text-[11.5px] text-muted">هنوز مشخصه تکمیلی اضافه نشده است.</p>
          ) : (
            <div className="mt-3 space-y-2">
              {form.extraSpecs.map((row, index) => (
                <div key={index} className="grid gap-2 sm:grid-cols-[1fr_1.5fr_auto]">
                  <input
                    type="text"
                    value={row.label}
                    onChange={(event) => updateSpecRow(index, 'label', event.target.value)}
                    className="input h-10 text-[12px]"
                    placeholder="عنوان مشخصه (مثلاً نوع کاربری)"
                    aria-label={`عنوان مشخصه ${formatNumber(index + 1)}`}
                  />
                  <input
                    type="text"
                    value={row.value}
                    onChange={(event) => updateSpecRow(index, 'value', event.target.value)}
                    className="input h-10 text-[12px]"
                    placeholder="مقدار مشخصه (نمایشی)"
                    aria-label={`مقدار مشخصه ${formatNumber(index + 1)}`}
                  />
                  <button
                    type="button"
                    onClick={() => removeSpecRow(index)}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-danger-600 transition-colors hover:bg-danger-50"
                    aria-label={`حذف مشخصه ${formatNumber(index + 1)}`}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          )}
          <FieldError message={errors.extraSpecs} />
        </div>
      </section>

      <section className="card p-4 sm:p-5" aria-labelledby="product-sales-title">
        <h3 id="product-sales-title" className="text-[14px] font-black text-navy">۳. فروش، قیمت و موجودی</h3>
        <div className="mt-4 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="product-mode" className="label">حالت فروش <span className="text-danger-500">*</span></label>
            <select id="product-mode" value={form.salesMode} onChange={(event) => update('salesMode', event.target.value as SalesMode)} className="select">
              <option value="fixed">قیمت ثابت (نمایش قیمت)</option>
              <option value="quote">استعلامی (فقط درخواست قیمت)</option>
              <option value="both">ترکیبی (قیمت ثابت + استعلام)</option>
            </select>
            <p className="mt-1.5 text-[10.5px] leading-5 text-muted">
              {form.salesMode === 'fixed' && 'قیمت نمایشی در فروشگاه نمایش داده می‌شود و دکمه استعلام در صفحه محصول نمایش داده نمی‌شود.'}
              {form.salesMode === 'quote' && 'قیمت در فروشگاه نمایش داده نمی‌شود و خرید فقط از طریق استعلام قیمت است.'}
              {form.salesMode === 'both' && 'هم خرید با قیمت ثابت و هم ثبت درخواست استعلام سازمانی فعال است.'}
            </p>
          </div>

          <div>
            <label htmlFor="product-price" className="label">
              قیمت نمایشی (تومان) {form.salesMode !== 'quote' ? <span className="text-danger-500">*</span> : null}
            </label>
            <input
              id="product-price"
              type="text"
              inputMode="numeric"
              value={form.priceInput}
              onChange={(event) => update('priceInput', event.target.value)}
              disabled={form.salesMode === 'quote'}
              className={cn(inputClass('priceInput'), 'disabled:bg-slate-50 disabled:text-muted')}
              placeholder="مثلاً 68500000"
              aria-invalid={Boolean(errors.priceInput)}
            />
            {form.salesMode === 'quote' ? (
              <p className="mt-1.5 text-[10.5px] leading-5 text-muted">در حالت استعلامی، قیمت نمایشی ذخیره نمی‌شود (مقدار null).</p>
            ) : (
              <p className="mt-1.5 text-[10.5px] text-muted">فقط رقم وارد کنید؛ جداکننده هزارگان لازم نیست.</p>
            )}
            <FieldError message={errors.priceInput} />
          </div>

          <div>
            <label htmlFor="product-stock" className="label">موجودی نمایشی (عدد) <span className="text-danger-500">*</span></label>
            <input
              id="product-stock"
              type="number"
              min={0}
              step={1}
              value={String(form.stock)}
              onChange={(event) => update('stock', event.target.value === '' ? 0 : Number(event.target.value))}
              className={inputClass('stock')}
              aria-invalid={Boolean(errors.stock)}
            />
            <FieldError message={errors.stock} />
          </div>

          <div>
            <label htmlFor="product-warranty" className="label">گارانتی نمایشی (ماه)</label>
            <input
              id="product-warranty"
              type="number"
              min={0}
              max={60}
              step={1}
              value={String(form.warrantyMonths)}
              onChange={(event) => update('warrantyMonths', event.target.value === '' ? 0 : Number(event.target.value))}
              className={inputClass('warrantyMonths')}
              aria-invalid={Boolean(errors.warrantyMonths)}
            />
            <FieldError message={errors.warrantyMonths} />
          </div>

          <div>
            <label htmlFor="product-popularity" className="label">امتیاز محبوبیت (۰ تا ۱۰۰)</label>
            <input
              id="product-popularity"
              type="number"
              min={0}
              max={100}
              step={1}
              value={String(form.popularity)}
              onChange={(event) => update('popularity', event.target.value === '' ? 0 : Number(event.target.value))}
              className={inputClass('popularity')}
              aria-invalid={Boolean(errors.popularity)}
            />
            <p className="mt-1.5 text-[10.5px] text-muted">در مرتب‌سازی «محبوب‌ترین» استفاده می‌شود.</p>
            <FieldError message={errors.popularity} />
          </div>

          <div className="flex flex-wrap items-center gap-3 sm:col-span-2 lg:col-span-3 lg:pt-7">
            <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-white/60 bg-white/45 px-3.5 py-3 text-[12.5px] font-medium text-ink">
              <input type="checkbox" checked={form.active} onChange={(event) => update('active', event.target.checked)} className="h-4 w-4 rounded border-line accent-navy" />
              فعال و قابل نمایش در فروشگاه
            </label>
            <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-white/60 bg-white/45 px-3.5 py-3 text-[12.5px] font-medium text-ink">
              <input type="checkbox" checked={form.featured} onChange={(event) => update('featured', event.target.checked)} className="h-4 w-4 rounded border-line accent-navy" />
              نمایش در بخش محصولات ویژه صفحه اصلی
            </label>
          </div>
        </div>
      </section>

      <div className="card flex flex-col-reverse gap-2 p-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[11px] leading-6 text-muted">
          {isEdit ? 'شناسه محصول و نامک (Slug) ثابت می‌ماند تا لینک‌های قبلی حفظ شوند.' : 'نامک (Slug) به‌صورت خودکار از مدل و کد کالا ساخته می‌شود.'}
        </p>
        <div className="flex flex-col-reverse gap-2 sm:flex-row">
          <Link to="/admin/products" className="btn btn-outline">انصراف</Link>
          <button type="submit" className="btn btn-accent">
            <Save className="h-4 w-4" aria-hidden="true" />
            {isEdit ? 'ذخیره تغییرات محصول' : 'افزودن محصول به کاتالوگ'}
          </button>
        </div>
      </div>
    </form>
  );
}
