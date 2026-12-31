import { Link } from 'react-router-dom';
import { Check, GitCompareArrows, Heart } from 'lucide-react';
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

export function canQuoteProduct(product: Product): boolean {
  return product.active;
}

export function ProductCard({
  product,
  view = 'grid',
}: {
  product: Product;
  view?: 'grid' | 'list';
}) {
  const { db } = useData();
  const { isWishlisted, toggleWishlist, isCompared, toggleCompare } = useStore();
  const toast = useToast();

  const brand = db.brands.find((b) => b.id === product.brandId);
  const category = db.categories.find((c) => c.id === product.categoryId);
  const wishlisted = isWishlisted(product.id);
  const compared = isCompared(product.id);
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

  const overlayActions = (alwaysVisible: boolean) => (
    <div
      className={cn(
        'absolute left-2.5 top-2.5 z-10 flex gap-1 transition-opacity duration-300 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100',
        alwaysVisible ? 'opacity-100' : 'opacity-100 sm:opacity-0',
      )}
    >
      <button
        type="button"
        onClick={handleWishlist}
        className={cn(
          'inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/70 bg-white/75 text-navy shadow-card backdrop-blur-xl transition-all duration-300 hover:bg-white',
          wishlisted && 'text-danger-500',
        )}
        aria-label={wishlisted ? 'حذف از علاقه‌مندی‌ها' : 'افزودن به علاقه‌مندی‌ها'}
        aria-pressed={wishlisted}
      >
        <Heart className={cn('h-3.5 w-3.5', wishlisted && 'fill-current')} aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={handleCompare}
        className={cn(
          'inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/70 bg-white/75 text-navy shadow-card backdrop-blur-xl transition-all duration-300 hover:bg-white',
          compared && 'border-brand bg-brand text-white hover:bg-brand-700',
        )}
        aria-label={compared ? 'حذف از جدول مقایسه' : 'افزودن به جدول مقایسه'}
        aria-pressed={compared}
      >
        {compared ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <GitCompareArrows className="h-3.5 w-3.5" aria-hidden="true" />}
      </button>
    </div>
  );

  const priceBlock = priceVisible && product.price !== null ? (
    <p className="flex flex-wrap items-baseline gap-1">
      <span className="text-[16px] font-black leading-7 text-navy sm:text-[17px]">{formatNumber(product.price)}</span>
      <span className="text-[10px] font-medium text-muted">تومان</span>
    </p>
  ) : (
    <p className="text-[13px] font-extrabold leading-7 text-navy sm:text-[14px]">استعلام قیمت</p>
  );

  const stockPill = (
    <span className="pointer-events-none absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-full border border-white/70 bg-white/75 px-2 py-0.5 text-[9.5px] font-medium text-navy backdrop-blur-xl">
      <span className={cn('h-1.5 w-1.5 rounded-full', inStock ? 'bg-success-500' : 'bg-danger-500')} aria-hidden="true" />
      {inStock ? 'موجود' : 'ناموجود'}
    </span>
  );

  if (view === 'list') {
    return (
      <article className="glass-soft group overflow-hidden rounded-[28px] p-3 transition-all duration-500 ease-apple hover:bg-white/65 hover:shadow-glass sm:flex sm:items-stretch sm:gap-2 sm:p-4">
        <div className="glass-stage relative aspect-[4/3] w-full shrink-0 overflow-hidden rounded-[22px] sm:aspect-auto sm:w-60 lg:w-64">
          <Link to={detailPath} className="block h-full w-full p-4" aria-label={`مشاهده جزئیات ${product.name}`}>
            {product.image ? (
              <img
                src={product.image}
                alt={product.name}
                loading="lazy"
                className="h-full w-full object-contain transition-transform duration-700 ease-apple group-hover:scale-[1.04]"
              />
            ) : (
              <MotorVisual
                categorySlug={category?.slug}
                brandSlug={brand?.slug}
                model={product.model}
                sku={product.sku}
                brandName={brand?.englishName}
                powerKw={product.powerKw}
                className="h-full w-full transition-transform duration-700 ease-apple group-hover:scale-[1.04]"
              />
            )}
          </Link>
          {overlayActions(true)}
          {stockPill}
        </div>

        <div className="flex min-w-0 flex-1 flex-col px-1 pb-1 pt-4 sm:px-2 sm:py-1">
          <p className="truncate text-[11px] font-medium text-muted">
            {brand?.name}
            <span className="mx-1.5 text-navy/20" aria-hidden="true">·</span>
            {category?.name}
          </p>
          <h3 className="mt-1.5 text-[16px] font-bold leading-8 text-navy sm:text-[17px]">
            <Link to={detailPath} className="transition-colors hover:text-navy-700">
              {product.name}
            </Link>
          </h3>
          <p className="mt-2 line-clamp-2 max-w-2xl text-[12.5px] leading-7 text-muted">{product.shortDescription}</p>

          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] text-muted">
            <span>{formatNumber(product.powerKw)} کیلووات</span>
            <span>{formatNumber(product.rpm)} دور</span>
            <span>{phaseLabels[product.phase]}</span>
            <span>{product.ipRating}</span>
            <span>{product.efficiencyClass}</span>
          </div>

          <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-4">
            {priceBlock}
            <Link to={detailPath} className="btn btn-outline btn-sm h-10 px-5 text-[12px]">
              مشاهده جزئیات
            </Link>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="glass-soft group relative flex h-full flex-col overflow-hidden rounded-[26px] p-2.5 transition-all duration-500 ease-apple hover:-translate-y-1 hover:bg-white/65 hover:shadow-glass-lg sm:p-3">
      <div className="glass-stage relative aspect-[4/3] overflow-hidden rounded-[20px]">
        <Link to={detailPath} className="relative block h-full w-full p-3 sm:p-4" aria-label={`مشاهده جزئیات ${product.name}`}>
          {product.image ? (
            <img
              src={product.image}
              alt={product.name}
              loading="lazy"
              className="h-full w-full object-contain transition-transform duration-700 ease-apple group-hover:scale-[1.05]"
            />
          ) : (
            <MotorVisual
              categorySlug={category?.slug}
              brandSlug={brand?.slug}
              model={product.model}
              sku={product.sku}
              brandName={brand?.englishName}
              powerKw={product.powerKw}
              className="h-full w-full transition-transform duration-700 ease-apple group-hover:scale-[1.05]"
            />
          )}
        </Link>
        {overlayActions(false)}
        {stockPill}
      </div>

      <div className="flex flex-1 flex-col px-1 pb-1 pt-3.5 sm:px-1.5">
        <p className="truncate text-[10.5px] font-medium text-muted">
          {brand?.name}
          <span className="mx-1 text-navy/20" aria-hidden="true">·</span>
          {category?.name}
        </p>

        <h3 className="mt-1.5 line-clamp-2 min-h-[2.75rem] text-[13px] font-bold leading-6 text-navy sm:text-[14px]">
          <Link to={detailPath} className="transition-colors hover:text-navy-700">
            {product.name}
          </Link>
        </h3>

        <div className="mt-auto pt-3.5">
          {priceBlock}
          <Link to={detailPath} className="btn btn-outline btn-sm mt-2.5 h-10 w-full text-[11.5px]">
            مشاهده جزئیات
          </Link>
        </div>
      </div>
    </article>
  );
}
