import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  CheckCircle2,
  Download,
  FileText,
  GitCompareArrows,
  Heart,
  Info,
  Package,
  ShieldCheck,
  ShoppingCart,
} from 'lucide-react';
import { useData } from '../context/DataContext';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';
import { cn } from '../lib/cn';
import {
  formatDate,
  formatNumber,
  formatPower,
  formatPrice,
  formatRpm,
  formatVoltage,
  phaseLabels,
  salesModeDescription,
  salesModeLabels,
} from '../lib/format';
import type { Product } from '../types';
import { ProductCard } from '../components/products/ProductCard';
import { Breadcrumbs, EmptyState, QuantityStepper } from '../components/ui/Primitives';
import { BrandMark } from '../components/visuals/BrandMark';
import { MotorVisual } from '../components/visuals/MotorVisual';

type GalleryView = 'main' | 'side' | 'nameplate';

const GALLERY_VIEWS: { key: GalleryView; label: string }[] = [
  { key: 'main', label: 'نمای اصلی' },
  { key: 'side', label: 'نقشه ابعادی' },
  { key: 'nameplate', label: 'پلاک مشخصات' },
];

export default function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { db } = useData();
  const {
    addToCart,
    addToQuote,
    isWishlisted,
    toggleWishlist,
    isCompared,
    toggleCompare,
  } = useStore();
  const toast = useToast();

  const product = db.products.find((p) => p.slug === slug && p.active);
  const brand = product ? db.brands.find((b) => b.id === product.brandId) : undefined;
  const category = product ? db.categories.find((c) => c.id === product.categoryId) : undefined;

  const [view, setView] = useState<GalleryView>('main');
  const [qty, setQty] = useState(1);

  useEffect(() => {
    setView('main');
    setQty(1);
  }, [product?.id]);

  const related = useMemo(() => {
    if (!product) return [];
    const active = db.products.filter((p) => p.active && p.id !== product.id);
    const sameCategory = active
      .filter((p) => p.categoryId === product.categoryId)
      .sort((a, b) => b.popularity - a.popularity);
    const others = active
      .filter((p) => p.categoryId !== product.categoryId)
      .sort((a, b) => b.popularity - a.popularity);
    return [...sameCategory, ...others].slice(0, 4);
  }, [db.products, product]);

  if (!product) {
    return (
      <div className="container-page py-10">
        <Breadcrumbs items={[{ label: 'محصولات', to: '/products' }, { label: 'محصول پیدا نشد' }]} />
        <EmptyState
          icon={<Package className="h-6 w-6" aria-hidden="true" />}
          title="محصول موردنظر پیدا نشد"
          description="ممکن است این محصول حذف شده باشد یا در حال حاضر در کاتالوگ نمایشی فعال نباشد."
          action={<Link to="/products" className="btn btn-accent">بازگشت به کاتالوگ محصولات</Link>}
        />
      </div>
    );
  }

  const purchasable = product.price !== null && product.salesMode !== 'quote';
  const quotable = product.salesMode !== 'fixed' || product.price === null;
  const inStock = product.stock > 0;
  const priceVisible = product.price !== null && product.salesMode !== 'quote';
  const wishlisted = isWishlisted(product.id);
  const compared = isCompared(product.id);
  const maxQty = purchasable ? Math.max(1, product.stock) : undefined;
  const showQty = Boolean((quotable && !purchasable) || (purchasable && inStock));

  const handleWishlist = () => {
    const added = toggleWishlist(product.id);
    if (added) toast.success('به فهرست علاقه‌مندی‌ها اضافه شد.');
    else toast.info('از فهرست علاقه‌مندی‌ها حذف شد.');
  };

  const handleCompare = () => {
    const result = toggleCompare(product.id);
    if (result === 'added') toast.success('به جدول مقایسه اضافه شد (حداکثر ۴ محصول).');
    else if (result === 'removed') toast.info('از جدول مقایسه حذف شد.');
    else toast.warning('حداکثر ۴ محصول را می‌توانید هم‌زمان مقایسه کنید.');
  };

  const handleAddToCart = () => {
    if (!purchasable) return;
    const result = addToCart(product.id, qty, product.stock);
    if (!result.ok) {
      toast.error('موجودی نمایشی کافی نیست؛ تعداد کمتری انتخاب کنید.');
      return;
    }
    if (result.limited) toast.warning(`فقط تا سقف موجودی نمایشی (${formatNumber(result.qty)} عدد) به سبد اضافه شد.`);
    else toast.success(`${formatNumber(result.qty)} عدد «${product.name}» به سبد خرید اضافه شد.`);
  };

  const handleAddToQuote = () => {
    if (!quotable) return;
    const result = addToQuote(product.id, Math.max(1, qty));
    if (result === 'updated') toast.info('تعداد این محصول در لیست استعلام افزایش یافت.');
    else toast.success('محصول به لیست درخواست استعلام اضافه شد.');
    navigate('/quote');
  };

  const handleDatasheet = () => {
    const lines = [
      'WEG Iran — برگه داده فنی (نسخه نمایشی)',
      'توجه: تمامی مقادیر این برگه نمایشی است و مبنای خرید واقعی نیست.',
      '',
      `نام محصول: ${product.name}`,
      `برند: ${brand?.name ?? '—'} (${brand?.englishName ?? '—'})`,
      `دسته‌بندی: ${category?.name ?? '—'}`,
      `مدل: ${product.model}`,
      `کد کالا (SKU): ${product.sku}`,
      `توان: ${formatPower(product.powerKw, product.powerHp)}`,
      `دور نامی: ${formatRpm(product.rpm)}`,
      `ولتاژ نامی: ${formatVoltage(product.voltage)}`,
      `نوع فاز: ${phaseLabels[product.phase]}`,
      `سطح حفاظت: ${product.ipRating}`,
      `کلاس راندمان: ${product.efficiencyClass}`,
      `نوع نصب: ${product.mounting}`,
      `حالت فروش: ${salesModeLabels[product.salesMode]}`,
      `قیمت نمایشی: ${priceVisible ? formatPrice(product.price) : 'استعلامی'}`,
      `موجودی نمایشی: ${inStock ? `${formatNumber(product.stock)} عدد` : 'ناموجود'}`,
      `گارانتی نمایشی: ${formatNumber(product.warrantyMonths)} ماه`,
      '',
      'مشخصات تکمیلی (نمایشی):',
      ...product.extraSpecs.map((spec) => `- ${spec.label}: ${spec.value}`),
      '',
      'ویژگی‌ها:',
      ...product.features.map((feature) => `- ${feature}`),
      '',
      `تاریخ تولید برگه: ${formatDate(new Date().toISOString())}`,
      'این فایل به‌صورت خودکار در مرورگر ساخته شده و فاقد ارزش فنی یا حقوقی واقعی است.',
    ];
    const blob = new Blob([`\ufeff${lines.join('\r\n')}`], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `datasheet-${product.model}-demo.txt`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    toast.success('برگه داده نمایشی دانلود شد.');
  };

  const specGroups: { label: string; value: string; ltr?: boolean; mono?: boolean }[] = [
    { label: 'برند', value: `${brand?.name ?? '—'} (${brand?.englishName ?? '—'})` },
    { label: 'مدل', value: product.model, ltr: true, mono: true },
    { label: 'کد کالا (SKU)', value: product.sku, ltr: true, mono: true },
    { label: 'دسته‌بندی', value: category?.name ?? '—' },
    { label: 'توان نامی', value: `${formatNumber(product.powerKw)} کیلووات` },
    { label: 'توان معادل', value: `${formatNumber(product.powerHp)} اسب بخار` },
    { label: 'دور نامی', value: `${formatNumber(product.rpm)} دور بر دقیقه` },
    { label: 'ولتاژ نامی', value: `${formatNumber(product.voltage)} ولت` },
    { label: 'نوع فاز', value: phaseLabels[product.phase] },
    { label: 'سطح حفاظت IP', value: product.ipRating, ltr: true, mono: true },
    { label: 'کلاس راندمان', value: product.efficiencyClass, ltr: true, mono: true },
    { label: 'نوع نصب', value: product.mounting, ltr: true, mono: true },
    { label: 'حالت فروش', value: salesModeLabels[product.salesMode] },
    { label: 'گارانتی نمایشی', value: `${formatNumber(product.warrantyMonths)} ماه` },
  ];

  const descriptionParagraphs = product.description.split('\n\n').filter(Boolean);
  const allSpecs: { label: string; value: string; ltr?: boolean; mono?: boolean }[] = [
    ...specGroups,
    ...product.extraSpecs.map((spec) => ({ label: spec.label, value: spec.value })),
  ];
  const inStockTone = inStock ? 'text-success-700' : product.salesMode === 'quote' ? 'text-warning-700' : 'text-danger-600';
  const stockText = inStock
    ? `موجودی نمایشی: ${formatNumber(product.stock)} عدد`
    : product.salesMode === 'quote'
      ? 'موجودی: استعلامی'
      : 'ناموجود در انبار نمایشی';

  return (
    <div className="container-page py-7 lg:py-9">
      <Breadcrumbs
        items={[
          { label: 'محصولات', to: '/products' },
          ...(category ? [{ label: category.name, to: `/products?category=${category.slug}` }] : []),
          { label: product.name },
        ]}
      />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.06fr)_minmax(0,0.94fr)] lg:gap-8 xl:gap-10">
        <section aria-label="گالری تصاویر محصول" className="lg:sticky lg:top-[96px]">
          <div className="glass rounded-[32px] p-3 sm:p-4">
            <div className="glass-stage relative aspect-[4/3] overflow-hidden rounded-[26px]">
              <MotorVisual
                categorySlug={category?.slug}
                brandSlug={brand?.slug}
                view={view}
                model={product.model}
                sku={product.sku}
                brandName={brand?.englishName}
                powerKw={product.powerKw}
                powerHp={product.powerHp}
                rpm={product.rpm}
                voltage={product.voltage}
                phase={product.phase}
                ipRating={product.ipRating}
                efficiencyClass={product.efficiencyClass}
                mounting={product.mounting}
                className="relative h-full w-full p-4 sm:p-9"
              />
              <span className="absolute right-4 top-4 rounded-full border border-white/65 bg-white/65 px-3 py-1.5 text-[10.5px] font-medium text-navy backdrop-blur-xl">
                داده نمایشی
              </span>
              <span className="absolute bottom-4 left-4 text-[10px] text-muted/75">تصویر شماتیک نمایشی</span>
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2">
              {GALLERY_VIEWS.map((item) => {
                const active = view === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setView(item.key)}
                    aria-pressed={active}
                    className={cn(
                      'group rounded-[18px] border p-2 text-center transition-all duration-300',
                      active
                        ? 'border-white/80 bg-white/70 shadow-card'
                        : 'border-transparent bg-white/25 hover:bg-white/55',
                    )}
                  >
                    <span className="glass-stage block h-16 overflow-hidden rounded-xl sm:h-20">
                      <MotorVisual
                        categorySlug={category?.slug}
                        brandSlug={brand?.slug}
                        view={item.key}
                        model={product.model}
                        sku={product.sku}
                        brandName={brand?.englishName}
                        powerKw={product.powerKw}
                        powerHp={product.powerHp}
                        rpm={product.rpm}
                        voltage={product.voltage}
                        phase={product.phase}
                        ipRating={product.ipRating}
                        efficiencyClass={product.efficiencyClass}
                        mounting={product.mounting}
                        className="h-full w-full p-1"
                      />
                    </span>
                    <span className={cn('mt-1.5 block text-[10.5px] font-medium', active ? 'text-navy' : 'text-muted group-hover:text-navy')}>
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        <section aria-label="اطلاعات و خرید محصول">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            {brand ? <BrandMark englishName={brand.englishName} color="#14283F" size="sm" /> : null}
            <span className="h-1 w-1 rounded-full bg-navy/20" aria-hidden="true" />
            <span className="text-[12px] font-medium text-muted">{category?.name}</span>
          </div>

          <h1 className="mt-3.5 text-balance text-[25px] font-black leading-[1.55] text-navy sm:text-[32px] sm:leading-[1.5]">
            {product.name}
          </h1>

          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[11.5px] text-muted">
            <span>
              مدل: <span className="font-mono text-[11px] font-medium text-ink/80" dir="ltr">{product.model}</span>
            </span>
            <span>
              کد کالا: <span className="font-mono text-[11px] font-medium text-ink/80" dir="ltr">{product.sku}</span>
            </span>
          </div>

          <p className="mt-4 text-[13.5px] leading-8 text-muted">{product.shortDescription}</p>

          <div className="glass mt-6 rounded-[28px] p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                {priceVisible && product.price !== null ? (
                  <>
                    <p className="text-[11px] font-medium text-muted">قیمت نمایشی (تومان)</p>
                    <p className="mt-1.5 flex flex-wrap items-baseline gap-2">
                      <span className="text-[32px] font-black leading-tight text-navy sm:text-[36px]">{formatNumber(product.price)}</span>
                      <span className="text-xs font-medium text-muted">تومان</span>
                    </p>
                  </>
                ) : (
                  <>
                    <p className="text-[11px] font-medium text-accent-700">نحوه فروش</p>
                    <p className="mt-1.5 text-[26px] font-black leading-tight text-navy">قیمت استعلامی</p>
                  </>
                )}
              </div>
              <span className="badge bg-white/60 text-navy backdrop-blur-xl">{salesModeLabels[product.salesMode]}</span>
            </div>

            <p className="mt-2.5 text-[11.5px] leading-6 text-muted">{salesModeDescription(product.salesMode)}</p>

            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-navy/[0.06] pt-4 text-[11.5px]">
              <span className={cn('inline-flex items-center gap-1.5 font-medium', inStockTone)}>
                <span className={cn('h-1.5 w-1.5 rounded-full', inStock ? 'bg-success-500' : product.salesMode === 'quote' ? 'bg-warning-500' : 'bg-danger-500')} aria-hidden="true" />
                {stockText}
              </span>
              <span className="text-muted">گارانتی نمایشی {formatNumber(product.warrantyMonths)} ماه</span>
              <span className="text-muted">ارسال: محاسبه در مرحله سفارش</span>
            </div>

            {showQty ? (
              <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
                <span className="text-[12px] font-semibold text-navy">تعداد</span>
                <QuantityStepper value={qty} onChange={setQty} min={1} max={maxQty} label="تعداد محصول" />
                <span className="text-[11px] text-muted">
                  {purchasable ? `حداکثر موجودی نمایشی: ${formatNumber(product.stock)} عدد` : 'تعداد درخواستی؛ در فرم استعلام نیز قابل ویرایش است.'}
                </span>
              </div>
            ) : null}

            <div className={cn('mt-5 grid gap-2.5', purchasable && quotable ? 'sm:grid-cols-2' : 'grid-cols-1')}>
              {purchasable ? (
                <button type="button" onClick={handleAddToCart} disabled={!inStock} className="btn btn-accent btn-lg w-full">
                  <ShoppingCart className="h-[18px] w-[18px]" aria-hidden="true" />
                  {inStock ? 'افزودن به سبد خرید' : 'ناموجود در انبار نمایشی'}
                </button>
              ) : null}
              {quotable ? (
                <button
                  type="button"
                  onClick={handleAddToQuote}
                  className={cn('btn btn-lg w-full', purchasable ? 'btn-outline-navy' : 'btn-accent')}
                >
                  <FileText className="h-[18px] w-[18px]" aria-hidden="true" />
                  درخواست استعلام قیمت
                </button>
              ) : null}
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={handleWishlist}
                aria-pressed={wishlisted}
                className={cn(
                  'inline-flex h-9 items-center gap-2 rounded-full px-3 text-[11.5px] font-medium text-navy/70 transition-colors hover:bg-white/60 hover:text-navy',
                  wishlisted && 'text-danger-600',
                )}
              >
                <Heart className={cn('h-4 w-4', wishlisted && 'fill-current')} aria-hidden="true" />
                {wishlisted ? 'در فهرست علاقه‌مندی‌ها' : 'علاقه‌مندی‌ها'}
              </button>
              <button
                type="button"
                onClick={handleCompare}
                aria-pressed={compared}
                className={cn(
                  'inline-flex h-9 items-center gap-2 rounded-full px-3 text-[11.5px] font-medium text-navy/70 transition-colors hover:bg-white/60 hover:text-navy',
                  compared && 'bg-white/70 text-navy',
                )}
              >
                <GitCompareArrows className="h-4 w-4" aria-hidden="true" />
                {compared ? 'در جدول مقایسه' : 'افزودن به مقایسه'}
              </button>
              <button
                type="button"
                onClick={handleDatasheet}
                className="inline-flex h-9 items-center gap-2 rounded-full px-3 text-[11.5px] font-medium text-navy/70 transition-colors hover:bg-white/60 hover:text-navy"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                برگه داده نمایشی
              </button>
            </div>

            <p className="mt-3 flex items-start gap-2 border-t border-navy/[0.06] pt-4 text-[10.5px] leading-5 text-muted/80">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              قیمت، موجودی، مدل و مشخصات فنی این محصول نمایشی است و مبنای خرید واقعی نیست.
            </p>
          </div>
        </section>
      </div>

      <div className="mt-8 grid items-start gap-5 lg:grid-cols-[1.08fr_0.92fr]">
        <section id="specs" className="glass rounded-[28px] p-5 sm:p-6" aria-labelledby="specs-title">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <h2 id="specs-title" className="text-[18px] font-black text-navy">مشخصات فنی</h2>
            <span className="text-[10.5px] text-muted">مقادیر نمایشی — نیازمند تأیید سازنده</span>
          </div>
          <div className="mt-4 grid gap-x-8 sm:grid-cols-2">
            {allSpecs.map((spec) => (
              <div key={spec.label} className="flex items-center justify-between gap-4 border-b border-navy/[0.05] py-3.5 text-[12px]">
                <span className="shrink-0 text-muted">{spec.label}</span>
                <span
                  className={cn('text-left font-semibold text-navy', spec.mono && 'font-mono text-[11.5px]')}
                  dir={spec.ltr ? 'ltr' : undefined}
                >
                  {spec.value}
                </span>
              </div>
            ))}
          </div>
          <p className="mt-4 rounded-[18px] border border-white/50 bg-white/30 px-3.5 py-3 text-[10.5px] leading-5 text-muted/85">
            این جدول برای نمایش ساختار اطلاعات فنی است؛ برای انتخاب نهایی، برگه فنی سازنده و پیش‌فاکتور رسمی را ملاک قرار دهید.
          </p>
        </section>

        <section className="glass rounded-[28px] p-5 sm:p-6" aria-labelledby="description-title">
          <h2 id="description-title" className="text-[18px] font-black text-navy">درباره این محصول</h2>
          <div className="mt-4 space-y-3.5">
            {descriptionParagraphs.map((paragraph, index) => (
              <p key={index} className="text-[12.5px] leading-8 text-muted">{paragraph}</p>
            ))}
          </div>

          {product.features.length > 0 ? (
            <>
              <h3 className="mt-6 text-[12.5px] font-semibold text-navy">ویژگی‌ها و نکات فنی (نمایشی)</h3>
              <ul className="mt-3 grid gap-2.5">
                {product.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2 text-[12px] leading-6 text-ink/80">
                    <CheckCircle2 className="mt-1 h-3.5 w-3.5 shrink-0 text-accent-600" aria-hidden="true" />
                    {feature}
                  </li>
                ))}
              </ul>
            </>
          ) : null}

          <div className="mt-6 rounded-[22px] border border-white/55 bg-white/35 p-4 backdrop-blur-xl">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/65 text-navy">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-[12.5px] font-bold text-navy">{formatNumber(product.warrantyMonths)} ماه گارانتی نمایشی</p>
                <p className="mt-0.5 text-[10.5px] text-muted">جزئیات نهایی باید در پیش‌فاکتور رسمی درج شود.</p>
              </div>
            </div>
            <button type="button" onClick={handleDatasheet} className="btn btn-outline btn-sm mt-4 w-full">
              <Download className="h-4 w-4" aria-hidden="true" />
              دریافت برگه داده فنی (نمایشی)
            </button>
          </div>
        </section>
      </div>

      <section className="mt-10" aria-labelledby="related-title">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="section-eyebrow">پیشنهادهای مشابه</span>
            <h2 id="related-title" className="text-[22px] font-black text-navy sm:text-[26px]">محصولات مرتبط</h2>
          </div>
          <Link to={category ? `/products?category=${category.slug}` : '/products'} className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-[12px] font-semibold text-navy transition-colors hover:bg-white/55">
            مشاهده دسته‌بندی
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:gap-5">
          {related.map((item: Product) => (
            <ProductCard key={item.id} product={item} />
          ))}
        </div>
      </section>
    </div>
  );
}
