import { Link, useNavigate } from 'react-router-dom';
import {
  Check,
  FileText,
  GitCompareArrows,
  Heart,
  ShoppingCart,
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../context/ToastContext';
import { cn } from '../../lib/cn';
import { formatNumber, phaseLabels } from '../../lib/format';
import type { Product } from '../../types';
import { MotorVisual } from '../visuals/MotorVisual';

export function salesModeBadge(mode: Product['salesMode']): { label: string; className: string } {
  if (mode === 'fixed') return { label: 'قیمت ثابت', className: 'badge-navy' };
  if (mode === 'quote') return { label: 'استعلام قیمت', className: 'badge-accent' };
  return { label: 'قیمت + استعلام', className: 'badge-accent' };
}

export function canBuyProduct(product: Product): boolean {
  return product.active && product.price !== null && product.salesMode !== 'quote';
}

export function canQuoteProduct(product: Product): boolean {
  return product.active && product.salesMode !== 'fixed';
}

export function ProductCard({
  product,
  view = 'grid',
}: {
  product: Product;
  view?: 'grid' | 'list';
}) {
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
  const navigate = useNavigate();

  const brand = db.brands.find((b) => b.id === product.brandId);
  const category = db.categories.find((c) => c.id === product.categoryId);
  const wishlisted = isWishlisted(product.id);
  const compared = isCompared(product.id);
  const purchasable = canBuyProduct(product);
  const quotable = canQuoteProduct(product);
  const inStock = product.stock > 0;
  const detailPath = `/products/${product.slug}`;
  const priceVisible = product.price !== null && product.salesMode !== 'quote';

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
    const result = addToCart(product.id, 1, product.stock);
    if (!result.ok) {
      toast.error('موجودی نمایشی این محصول کافی نیست یا محصول ناموجود است.');
      return;
    }
    if (result.limited) {
      toast.warning(`فقط تا سقف موجودی نمایشی (${formatNumber(result.qty)} عدد) به سبد اضافه شد.`);
    } else {
      toast.success(`«${product.name}» به سبد خرید اضافه شد.`);
    }
  };

  const handleAddToQuote = () => {
    const result = addToQuote(product.id, 1);
    if (result === 'updated') toast.info('تعداد این محصول در لیست استعلام افزایش یافت.');
    else toast.success('محصول به لیست درخواست استعلام اضافه شد.');
    navigate('/quote');
  };

  const renderOverlayActions = (alwaysVisible: boolean) => (
    <div
      className={cn(
        'absolute left-3 top-3 z-10 flex gap-1.5 transition-opacity duration-300 sm:flex-col sm:group-focus-within:opacity-100 sm:group-hover:opacity-100',
        alwaysVisible ? 'opacity-100' : 'opacity-100 sm:opacity-0',
      )}
    >
      <button
        type="button"
        onClick={handleWishlist}
        className={cn(
          'inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/70 bg-white/75 text-navy shadow-card backdrop-blur-xl transition-all duration-300 hover:bg-white',
          wishlisted && 'text-danger-500',
        )}
        aria-label={wishlisted ? 'حذف از علاقه‌مندی‌ها' : 'افزودن به علاقه‌مندی‌ها'}
        aria-pressed={wishlisted}
      >
        <Heart className={cn('h-4 w-4', wishlisted && 'fill-current')} aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={handleCompare}
        className={cn(
          'inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/70 bg-white/75 text-navy shadow-card backdrop-blur-xl transition-all duration-300 hover:bg-white',
          compared && 'border-navy bg-navy text-white hover:bg-navy-800',
        )}
        aria-label={compared ? 'حذف از جدول مقایسه' : 'افزودن به جدول مقایسه'}
        aria-pressed={compared}
      >
        {compared ? <Check className="h-4 w-4" aria-hidden="true" /> : <GitCompareArrows className="h-4 w-4" aria-hidden="true" />}
      </button>
    </div>
  );

  const quickAction = purchasable ? (
    <button
      type="button"
      onClick={handleAddToCart}
      disabled={!inStock}
      className="inline-flex h-[2.3rem] w-[2.3rem] shrink-0 items-center justify-center rounded-full bg-accent text-navy shadow-[0_10px_22px_-12px_rgba(242,140,40,0.85)] transition-all duration-300 hover:bg-accent-400 active:scale-95 disabled:pointer-events-none disabled:opacity-35 disabled:shadow-none"
      aria-label={`افزودن ${product.name} به سبد خرید`}
      title={inStock ? 'افزودن به سبد خرید' : 'ناموجود در انبار نمایشی'}
    >
      <ShoppingCart className="h-4 w-4" aria-hidden="true" />
    </button>
  ) : quotable ? (
    <button
      type="button"
      onClick={handleAddToQuote}
      className="inline-flex h-[2.3rem] w-[2.3rem] shrink-0 items-center justify-center rounded-full bg-navy text-white shadow-[0_10px_22px_-14px_rgba(20,40,63,0.8)] transition-all duration-300 hover:bg-navy-800 active:scale-95"
      aria-label={`افزودن ${product.name} به درخواست استعلام`}
      title="افزودن به درخواست استعلام"
    >
      <FileText className="h-4 w-4" aria-hidden="true" />
    </button>
  ) : null;

  const detailsButton = (className?: string) => (
    <Link to={detailPath} className={cn('btn btn-outline btn-sm h-[2.3rem] flex-1 px-3 text-[11.5px]', className)}>
      مشاهده جزئیات
    </Link>
  );

  const priceBlock = (
    <>
      {priceVisible && product.price !== null ? (
        <>
          <div className="flex flex-wrap items-baseline gap-1">
            <span className="text-[17px] font-black leading-7 text-navy">{formatNumber(product.price)}</span>
            <span className="text-[10.5px] font-medium text-muted">تومان</span>
          </div>
          <p className="mt-0.5 text-[10px] text-muted/80">
            قیمت نمایشی{product.salesMode === 'both' ? ' · امکان استعلام سازمانی' : ''}
          </p>
        </>
      ) : (
        <>
          <div className="text-[14px] font-extrabold leading-6 text-navy">استعلام قیمت</div>
          <p className="mt-0.5 text-[10px] text-muted/80">قیمت پس از بررسی درخواست اعلام می‌شود</p>
        </>
      )}
    </>
  );

  const availability = (
    <p className={cn('inline-flex items-center gap-1.5 text-[10.5px] font-medium', inStock ? 'text-success-700' : 'text-danger-600')}>
      <span className={cn('h-1.5 w-1.5 rounded-full', inStock ? 'bg-success-500' : 'bg-danger-500')} aria-hidden="true" />
      {inStock ? 'موجود (نمایشی)' : 'ناموجود (نمایشی)'}
    </p>
  );

  if (view === 'list') {
    return (
      <article className="glass-soft group overflow-hidden rounded-[28px] p-3 transition-all duration-500 ease-apple hover:bg-white/65 hover:shadow-glass sm:flex sm:items-stretch sm:gap-2 sm:p-4">
        <div className="glass-stage relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-[22px] sm:aspect-auto sm:w-60 lg:w-64">
          <Link to={detailPath} className="block h-full w-full p-4" aria-label={`مشاهده جزئیات ${product.name}`}>
            <MotorVisual
              categorySlug={category?.slug}
              brandSlug={brand?.slug}
              model={product.model}
              sku={product.sku}
              brandName={brand?.englishName}
              powerKw={product.powerKw}
              className="h-full w-full transition-transform duration-700 ease-apple group-hover:scale-[1.04]"
            />
          </Link>
          {renderOverlayActions(true)}
        </div>

        <div className="flex min-w-0 flex-1 flex-col px-1 pb-1 pt-4 sm:px-2 sm:py-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-muted">
            <span className="font-semibold text-navy/75">{brand?.name}</span>
            <span className="h-1 w-1 rounded-full bg-navy/15" aria-hidden="true" />
            <span>{category?.name}</span>
          </div>
          <h3 className="mt-1.5 text-[16px] font-bold leading-8 text-navy sm:text-[17px]">
            <Link to={detailPath} className="transition-colors hover:text-navy-700">
              {product.name}
            </Link>
          </h3>
          <p className="mt-1 text-[11.5px] text-muted">
            مدل: <span className="font-mono text-[11px] text-ink/80" dir="ltr">{product.model}</span>
            <span className="mx-2 text-navy/15" aria-hidden="true">|</span>
            کد کالا: <span className="font-mono text-[11px] text-ink/80" dir="ltr">{product.sku}</span>
          </p>
          <p className="mt-2.5 line-clamp-2 max-w-2xl text-[12.5px] leading-7 text-muted">{product.shortDescription}</p>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11.5px] text-navy/75">
            <span>{formatNumber(product.powerKw)} کیلووات</span>
            <span>{formatNumber(product.rpm)} دور</span>
            <span>{phaseLabels[product.phase]}</span>
            <span>{product.ipRating}</span>
            <span>{product.efficiencyClass}</span>
          </div>

          <div className="mt-auto flex flex-col gap-3 pt-4 md:flex-row md:items-end md:justify-between">
            <div className="min-w-0">
              {priceBlock}
              <div className="mt-2">{availability}</div>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              {detailsButton('flex-none px-4')}
              {quickAction}
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="glass-soft group relative flex h-full flex-col overflow-hidden rounded-[26px] p-3 transition-all duration-500 ease-apple hover:-translate-y-1 hover:bg-white/65 hover:shadow-glass-lg">
      <div className="glass-stage relative aspect-[4/3] overflow-hidden rounded-[20px]">
        <Link
          to={detailPath}
          className="relative block h-full w-full p-3 sm:p-4"
          aria-label={`مشاهده جزئیات ${product.name}`}
        >
          <MotorVisual
            categorySlug={category?.slug}
            brandSlug={brand?.slug}
            model={product.model}
            sku={product.sku}
            brandName={brand?.englishName}
            powerKw={product.powerKw}
            className="h-full w-full transition-transform duration-700 ease-apple group-hover:scale-[1.05]"
          />
        </Link>
        {renderOverlayActions(false)}
      </div>

      <div className="flex flex-1 flex-col px-1 pb-1 pt-4 sm:px-1.5">
        <div className="flex items-center justify-between gap-2 text-[10.5px]">
          <span className="font-semibold text-navy/70">{brand?.name}</span>
          <span className="truncate text-muted/80">{category?.name}</span>
        </div>

        <h3 className="mt-2 line-clamp-2 min-h-[2.9rem] text-[13.5px] font-bold leading-7 text-navy sm:text-[14.5px]">
          <Link to={detailPath} className="transition-colors hover:text-navy-700">
            {product.name}
          </Link>
        </h3>

        <p className="mt-1 truncate text-[10.5px] text-muted">
          مدل: <span className="font-mono text-[10.5px] text-ink/75" dir="ltr">{product.model}</span>
        </p>

        <div className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-navy/70">
          <span>{formatNumber(product.powerKw)} کیلووات</span>
          <span className="h-1 w-1 rounded-full bg-navy/15" aria-hidden="true" />
          <span>{formatNumber(product.rpm)} دور</span>
        </div>

        <div className="mt-2.5">{availability}</div>

        <div className="mt-auto pt-3">
          {priceBlock}
          <div className="mt-3 flex items-center gap-1.5">
            {detailsButton()}
            {quickAction}
          </div>
        </div>
      </div>
    </article>
  );
}
