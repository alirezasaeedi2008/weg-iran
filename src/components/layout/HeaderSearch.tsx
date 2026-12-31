import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Search, X } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { formatNumber, normalizeSearch } from '../../lib/format';
import { CategoryIcon } from '../visuals/CategoryIcon';
import { MotorVisual } from '../visuals/MotorVisual';

export function HeaderSearch({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { db } = useData();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 40);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  const normalized = normalizeSearch(query);
  const categories = useMemo(() => db.categories.slice().sort((a, b) => a.order - b.order), [db.categories]);

  const suggestions = useMemo(() => {
    if (normalized.length < 2) return [];
    return db.products
      .filter((product) => product.active)
      .map((product) => {
        const brand = db.brands.find((b) => b.id === product.brandId);
        const category = db.categories.find((c) => c.id === product.categoryId);
        const haystack = normalizeSearch(
          `${product.name} ${product.model} ${product.sku} ${brand?.name ?? ''} ${brand?.englishName ?? ''} ${category?.name ?? ''}`,
        );
        return { product, brand, category, haystack };
      })
      .filter((item) => item.haystack.includes(normalized))
      .slice(0, 6);
  }, [db.products, db.brands, db.categories, normalized]);

  if (!open) return null;

  const goToResults = () => {
    const trimmed = query.trim();
    onClose();
    navigate(trimmed ? `/products?q=${encodeURIComponent(trimmed)}` : '/products');
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    goToResults();
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[125] flex justify-center bg-navy/15 px-3 pt-[9vh] backdrop-blur-md sm:px-6 sm:pt-[13vh]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="glass-strong h-fit w-full max-w-2xl overflow-hidden rounded-[28px] animate-modal-in" role="dialog" aria-modal="true" aria-label="جستجوی محصولات">
        <form onSubmit={handleSubmit} className="flex items-center gap-3 px-5 py-4" role="search">
          <Search className="h-5 w-5 shrink-0 text-navy/45" aria-hidden="true" />
          <label htmlFor="global-search" className="sr-only">
            جستجوی محصولات
          </label>
          <input
            ref={inputRef}
            id="global-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="جستجوی محصول، مدل یا کد کالا…"
            className="h-9 min-w-0 flex-1 bg-transparent text-[15px] font-medium text-navy placeholder:font-normal placeholder:text-muted/70 focus:outline-none"
            autoComplete="off"
          />
          <button
            type="button"
            onClick={onClose}
            className="hidden rounded-lg border border-navy/10 bg-white/55 px-2 py-1 text-[10px] font-medium text-muted transition-colors hover:text-navy sm:inline-flex"
            aria-label="بستن جستجو"
          >
            ESC
          </button>
          <button type="button" onClick={onClose} className="icon-btn h-9 w-9 sm:hidden" aria-label="بستن جستجو">
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </form>

        <div className="mx-5 h-px bg-navy/[0.07]" />

        <div className="modal-scroll max-h-[58vh] overflow-y-auto p-2.5">
          {normalized.length < 2 ? (
            <div className="p-3 sm:p-4">
              <p className="mb-3 text-[11.5px] font-medium text-muted">دسته‌بندی‌ها را مرور کنید</p>
              <div className="flex flex-wrap gap-2">
                {categories.map((category) => (
                  <Link
                    key={category.id}
                    to={`/products?category=${category.slug}`}
                    onClick={onClose}
                    className="inline-flex items-center gap-2 rounded-full border border-white/65 bg-white/45 px-3.5 py-2 text-[12px] font-medium text-navy transition-all duration-300 hover:bg-white/80"
                  >
                    <CategoryIcon icon={category.icon} className="h-3.5 w-3.5 text-navy/50" />
                    {category.name}
                  </Link>
                ))}
              </div>
              <p className="mt-4 text-[11px] leading-6 text-muted/80">
                برای دیدن همه محصولات، عبارت جستجو را وارد کنید یا کل کاتالوگ را مرور کنید.
              </p>
            </div>
          ) : suggestions.length === 0 ? (
            <div className="px-4 py-10 text-center">
              <p className="text-[14px] font-bold text-navy">محصولی با این عبارت پیدا نشد</p>
              <p className="mt-1.5 text-[12px] leading-6 text-muted">نام محصول، مدل یا کد کالا را بررسی کنید.</p>
              <button type="button" onClick={goToResults} className="btn btn-outline btn-sm mt-4">
                مشاهده همه محصولات
              </button>
            </div>
          ) : (
            <>
              <ul>
                {suggestions.map(({ product, brand, category }) => (
                  <li key={product.id}>
                    <Link
                      to={`/products/${product.slug}`}
                      onClick={onClose}
                      className="flex items-center gap-3 rounded-[20px] p-2.5 transition-colors hover:bg-white/65"
                    >
                      <span className="glass-stage flex h-12 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl p-1">
                        {product.image ? (
                          <img src={product.image} alt="" className="h-full w-full object-contain" />
                        ) : (
                          <MotorVisual
                            categorySlug={category?.slug}
                            brandSlug={brand?.slug}
                            model={product.model}
                            brandName={brand?.englishName}
                            className="h-full w-full"
                          />
                        )}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13px] font-semibold text-navy">{product.name}</span>
                        <span className="mt-0.5 block text-[11px] text-muted">
                          {brand?.name} · <span className="font-mono" dir="ltr">{product.model}</span>
                        </span>
                      </span>
                      <span className="shrink-0 text-left">
                        {product.price !== null && product.salesMode !== 'quote' ? (
                          <span className="block text-[12px] font-bold text-navy">{formatNumber(product.price)} تومان</span>
                        ) : (
                          <span className="block text-[12px] font-semibold text-accent-700">استعلامی</span>
                        )}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={goToResults}
                className="mt-1.5 flex w-full items-center justify-between rounded-[20px] bg-white/45 px-4 py-3 text-[12px] font-semibold text-navy transition-colors hover:bg-white/80"
              >
                <span>مشاهده همه نتایج برای «{query.trim()}»</span>
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </button>
            </>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
