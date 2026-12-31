import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Info, LayoutGrid, List, Search, SlidersHorizontal, X } from 'lucide-react';
import { useData } from '../context/DataContext';
import { POWER_BUCKETS, PRODUCT_PAGE_SIZE } from '../data/constants';
import { cn } from '../lib/cn';
import {
  formatNumber,
  normalizeSearch,
  phaseLabels,
  salesModeLabels,
  toEnglishDigits,
} from '../lib/format';
import { flattenCategoryTree, getCategoryDescendantIds } from '../lib/categories';
import type { Product, ProductFilterState } from '../types';
import { ProductCard } from '../components/products/ProductCard';
import { ProductFilters, type ArrayFilterField } from '../components/products/ProductFilters';
import { Modal } from '../components/ui/Modal';
import { Breadcrumbs, EmptyState, Pagination } from '../components/ui/Primitives';

const URL_KEYS: Record<ArrayFilterField, string> = {
  brands: 'brand',
  powers: 'power',
  rpms: 'rpm',
  voltages: 'voltage',
  phases: 'phase',
  ipRatings: 'ip',
  efficiencies: 'eff',
  mountings: 'mount',
};

type SortKey = 'newest' | 'popular' | 'price-asc' | 'price-desc';

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'newest', label: 'جدیدترین محصولات' },
  { value: 'popular', label: 'محبوب‌ترین محصولات' },
  { value: 'price-asc', label: 'ارزان‌ترین (قیمت نمایشی)' },
  { value: 'price-desc', label: 'گران‌ترین (قیمت نمایشی)' },
];

function parseList(value: string | null): string[] {
  return value ? value.split(',').map((item) => item.trim()).filter(Boolean) : [];
}

type ActiveChip = { key: string; label: string; param: string };

export default function ProductsPage() {
  const { db } = useData();
  const [searchParams, setSearchParams] = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [queryInput, setQueryInput] = useState(searchParams.get('q') ?? '');

  const query = searchParams.get('q') ?? '';
  const sort = (searchParams.get('sort') as SortKey) || 'newest';
  const view = searchParams.get('view') === 'list' ? 'list' : 'grid';
  const page = Math.max(1, parseInt(toEnglishDigits(searchParams.get('page') ?? '1'), 10) || 1);

  const filters: ProductFilterState = {
    category: searchParams.get('category') ?? '',
    brands: parseList(searchParams.get('brand')),
    powers: parseList(searchParams.get('power')),
    rpms: parseList(searchParams.get('rpm')),
    voltages: parseList(searchParams.get('voltage')),
    phases: parseList(searchParams.get('phase')),
    ipRatings: parseList(searchParams.get('ip')),
    efficiencies: parseList(searchParams.get('eff')),
    mountings: parseList(searchParams.get('mount')),
    priceMin: searchParams.get('min') ?? '',
    priceMax: searchParams.get('max') ?? '',
    inStockOnly: searchParams.get('stock') === '1',
  };

  useEffect(() => {
    setQueryInput(query);
  }, [query]);

  const activeProducts = useMemo(() => db.products.filter((p) => p.active), [db.products]);
  const categories = useMemo(() => db.categories.slice().sort((a, b) => a.order - b.order), [db.categories]);
  const flatCategories = useMemo(() => flattenCategoryTree(categories), [categories]);
  const brands = useMemo(() => db.brands.slice().sort((a, b) => a.order - b.order), [db.brands]);
  const brandOptions = useMemo(
    () =>
      brands.map((b) => ({
        value: b.slug,
        label: b.name,
        count: activeProducts.filter((p) => p.brandId === b.id).length,
      })),
    [brands, activeProducts],
  );
  const category = categories.find((c) => c.slug === filters.category);

  const updateParams = (mutator: (params: URLSearchParams) => void, resetPage = true) => {
    const next = new URLSearchParams(searchParams);
    mutator(next);
    if (resetPage) next.delete('page');
    setSearchParams(next, { replace: true });
  };

  const toggleArrayFilter = (field: ArrayFilterField, value: string) => {
    const current = filters[field];
    const next = current.includes(value) ? current.filter((item) => item !== value) : [...current, value];
    updateParams((params) => {
      if (next.length > 0) params.set(URL_KEYS[field], next.join(','));
      else params.delete(URL_KEYS[field]);
    });
  };

  const setCategory = (slug: string) => {
    updateParams((params) => {
      if (slug) params.set('category', slug);
      else params.delete('category');
    });
  };

  const setSort = (value: string) => {
    updateParams((params) => {
      if (value === 'newest') params.delete('sort');
      else params.set('sort', value);
    });
  };

  const setView = (value: 'grid' | 'list') => {
    updateParams((params) => {
      if (value === 'grid') params.delete('view');
      else params.set('view', value);
    }, false);
  };

  const setPage = (value: number) => {
    updateParams((params) => {
      if (value <= 1) params.delete('page');
      else params.set('page', String(value));
    }, false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePriceApply = (min: string, max: string) => {
    updateParams((params) => {
      if (min) params.set('min', min);
      else params.delete('min');
      if (max) params.set('max', max);
      else params.delete('max');
    });
  };

  const setStock = (checked: boolean) => {
    updateParams((params) => {
      if (checked) params.set('stock', '1');
      else params.delete('stock');
    });
  };

  const clearAllFilters = () => {
    const next = new URLSearchParams();
    const currentSort = searchParams.get('sort');
    const currentView = searchParams.get('view');
    if (currentSort) next.set('sort', currentSort);
    if (currentView) next.set('view', currentView);
    setSearchParams(next, { replace: true });
    setQueryInput('');
  };

  const handleSearchSubmit = (event: FormEvent) => {
    event.preventDefault();
    updateParams((params) => {
      const trimmed = queryInput.trim();
      if (trimmed) params.set('q', trimmed);
      else params.delete('q');
    });
  };

  const filtered = useMemo(() => {
    const brandIds = new Set(brands.filter((b) => filters.brands.includes(b.slug)).map((b) => b.id));
    const selectedBuckets = POWER_BUCKETS.filter((bucket) => filters.powers.includes(bucket.key));
    const rpmValues = new Set(filters.rpms.map((value) => Number(value)));
    const voltageValues = new Set(filters.voltages.map((value) => Number(value)));
    const normalizedQuery = normalizeSearch(query);
    const minPrice = filters.priceMin ? Number(filters.priceMin) : null;
    const maxPrice = filters.priceMax ? Number(filters.priceMax) : null;
    const categoryIds = category ? new Set(getCategoryDescendantIds(categories, category.id)) : null;

    const list = activeProducts.filter((product) => {
      if (filters.category && categoryIds && !categoryIds.has(product.categoryId)) return false;
      if (filters.category && !categoryIds) return false;
      if (brandIds.size > 0 && !brandIds.has(product.brandId)) return false;
      if (selectedBuckets.length > 0) {
        const inBucket = selectedBuckets.some((bucket) => product.powerKw >= bucket.min && product.powerKw <= bucket.max);
        if (!inBucket) return false;
      }
      if (rpmValues.size > 0 && !rpmValues.has(product.rpm)) return false;
      if (voltageValues.size > 0 && !voltageValues.has(product.voltage)) return false;
      if (filters.phases.length > 0 && !filters.phases.includes(product.phase)) return false;
      if (filters.ipRatings.length > 0 && !filters.ipRatings.includes(product.ipRating)) return false;
      if (filters.efficiencies.length > 0 && !filters.efficiencies.includes(product.efficiencyClass)) return false;
      if (filters.mountings.length > 0 && !filters.mountings.includes(product.mounting)) return false;
      if (minPrice !== null || maxPrice !== null) {
        if (product.price === null) return false;
        if (minPrice !== null && product.price < minPrice) return false;
        if (maxPrice !== null && product.price > maxPrice) return false;
      }
      if (filters.inStockOnly && product.stock <= 0) return false;
      if (normalizedQuery) {
        const brand = brands.find((b) => b.id === product.brandId);
        const cat = categories.find((c) => c.id === product.categoryId);
        const haystack = normalizeSearch(
          `${product.name} ${product.model} ${product.sku} ${brand?.name ?? ''} ${brand?.englishName ?? ''} ${cat?.name ?? ''} ${product.shortDescription} ${salesModeLabels[product.salesMode]}`,
        );
        if (!haystack.includes(normalizedQuery)) return false;
      }
      return true;
    });

    return list.slice().sort((a, b) => {
      switch (sort) {
        case 'popular':
          return b.popularity - a.popularity;
        case 'price-asc': {
          const pa = a.price ?? Number.POSITIVE_INFINITY;
          const pb = b.price ?? Number.POSITIVE_INFINITY;
          return pa - pb;
        }
        case 'price-desc': {
          const pa = a.price ?? Number.NEGATIVE_INFINITY;
          const pb = b.price ?? Number.NEGATIVE_INFINITY;
          return pb - pa;
        }
        case 'newest':
        default:
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
    });
  }, [
    activeProducts, brands, categories, category, filters.brands, filters.category, filters.efficiencies,
    filters.inStockOnly, filters.ipRatings, filters.mountings, filters.phases, filters.powers, filters.priceMax,
    filters.priceMin, filters.rpms, filters.voltages, query, sort,
  ]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PRODUCT_PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * PRODUCT_PAGE_SIZE, safePage * PRODUCT_PAGE_SIZE);

  const sidebarFilterCount =
    filters.brands.length + filters.powers.length + filters.rpms.length + filters.voltages.length +
    filters.phases.length + filters.ipRatings.length + filters.efficiencies.length + filters.mountings.length +
    (filters.priceMin || filters.priceMax ? 1 : 0) + (filters.inStockOnly ? 1 : 0);

  const chips: ActiveChip[] = [];
  if (query) chips.push({ key: 'q', label: `جستجو: «${query}»`, param: 'q' });
  if (filters.category) chips.push({ key: 'category', label: `دسته: ${category?.name ?? filters.category}`, param: 'category' });
  const chipFieldConfig: { field: ArrayFilterField; label: string; resolve?: (value: string) => string }[] = [
    { field: 'brands', label: 'برند', resolve: (value) => brands.find((b) => b.slug === value)?.name ?? value },
    { field: 'powers', label: 'توان', resolve: (value) => POWER_BUCKETS.find((b) => b.key === value)?.label ?? value },
    { field: 'rpms', label: 'دور', resolve: (value) => `${formatNumber(Number(value))} دور` },
    { field: 'voltages', label: 'ولتاژ', resolve: (value) => `${formatNumber(Number(value))} ولت` },
    { field: 'phases', label: 'فاز', resolve: (value) => phaseLabels[value as keyof typeof phaseLabels] ?? value },
    { field: 'ipRatings', label: 'IP', resolve: (value) => value },
    { field: 'efficiencies', label: 'راندمان', resolve: (value) => value },
    { field: 'mountings', label: 'نصب', resolve: (value) => value },
  ];
  chipFieldConfig.forEach(({ field, label, resolve }) => {
    filters[field].forEach((value) => {
      chips.push({ key: `${field}-${value}`, label: `${label}: ${resolve ? resolve(value) : value}`, param: URL_KEYS[field] });
    });
  });
  if (filters.priceMin || filters.priceMax) {
    const from = filters.priceMin ? formatNumber(Number(filters.priceMin)) : 'بدون حداقل';
    const to = filters.priceMax ? formatNumber(Number(filters.priceMax)) : 'بدون حداکثر';
    chips.push({ key: 'price', label: `قیمت: از ${from} تا ${to} تومان`, param: 'price' });
  }
  if (filters.inStockOnly) chips.push({ key: 'stock', label: 'فقط کالاهای موجود', param: 'stock' });

  const handleRemoveChip = (chip: ActiveChip) => {
    updateParams((params) => {
      if (chip.param === 'price') {
        params.delete('min');
        params.delete('max');
      } else {
        params.delete(chip.param);
      }
    });
  };

  const panelActiveCount = sidebarFilterCount + (query ? 1 : 0) + (filters.category ? 1 : 0);

  const filterPanel = (hideHeader = false) => (
    <ProductFilters
      filters={filters}
      activeProducts={activeProducts}
      brandOptions={brandOptions}
      onToggle={toggleArrayFilter}
      onPriceApply={handlePriceApply}
      onStockChange={setStock}
      onClear={clearAllFilters}
      activeCount={panelActiveCount}
      hideHeader={hideHeader}
    />
  );

  return (
    <div className="container-page py-7 lg:py-9">
      <Breadcrumbs items={[{ label: 'محصولات' }]} />

      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <span className="section-eyebrow">کاتالوگ محصولات</span>
          <h1 className="page-title">الکتروموتور و گیربکس صنعتی</h1>
          <p className="page-lead mt-2.5">
            محصولات را بر اساس برند، توان، دور و مشخصات فنی مقایسه و فیلتر کنید؛ برای محصولات استعلامی می‌توانید درخواست پیش‌فاکتور ثبت کنید.
          </p>
        </div>
        <p className="inline-flex items-center gap-2 self-start text-[11px] text-muted/85 lg:self-auto">
          <Info className="h-3.5 w-3.5 shrink-0 text-accent-600" aria-hidden="true" />
          قیمت‌ها، موجودی و مشخصات فنی نمایشی است.
        </p>
      </div>

      <div className="no-scrollbar -mx-4 mt-7 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0" role="group" aria-label="فیلتر سریع دسته‌بندی">
        <button
          type="button"
          onClick={() => setCategory('')}
          aria-pressed={!filters.category}
          className={cn(
            'shrink-0 rounded-full px-4 py-2 text-[12px] transition-all duration-300',
            !filters.category
              ? 'bg-brand font-semibold text-white shadow-[0_10px_24px_-14px_rgba(13,41,90,0.82)]'
              : 'glass-soft font-medium text-ink/75 hover:bg-white/65 hover:text-navy',
          )}
        >
          همه دسته‌ها
        </button>
        {flatCategories.map(({ category: item, depth }) => {
          const active = filters.category === item.slug;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setCategory(item.slug)}
              aria-pressed={active}
              className={cn(
                'shrink-0 rounded-full transition-all duration-300',
                depth === 0 ? 'px-4 py-2 text-[12px]' : 'px-3.5 py-1.5 text-[11.5px]',
                active
                  ? 'bg-brand font-semibold text-white shadow-[0_10px_24px_-14px_rgba(13,41,90,0.82)]'
                  : 'glass-soft font-medium text-ink/75 hover:bg-white/65 hover:text-navy',
              )}
            >
              {depth > 0 ? <span className="me-1 inline-block h-1 w-1 rounded-full bg-current align-middle opacity-60" aria-hidden="true" /> : null}
              {item.name}
            </button>
          );
        })}
      </div>

      <div className="glass mt-4 rounded-[26px] p-3">
        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
          <form onSubmit={handleSearchSubmit} className="relative min-w-0 flex-1" role="search">
            <label htmlFor="catalog-search" className="sr-only">جستجو در محصولات</label>
            <input
              id="catalog-search"
              type="search"
              value={queryInput}
              onChange={(event) => setQueryInput(event.target.value)}
              placeholder="جستجو در محصولات، مدل، کد کالا یا برند…"
              className="input h-11 pe-12 ps-4 text-[12.5px]"
            />
            <button
              type="submit"
              className="absolute left-1.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-brand text-white transition-colors hover:bg-brand-700"
              aria-label="اعمال جستجو"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>

          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="catalog-sort" className="sr-only">ترتیب نمایش</label>
            <select
              id="catalog-sort"
              value={sort}
              onChange={(event) => setSort(event.target.value)}
              className="select h-11 w-full text-[12.5px] sm:w-60 sm:flex-none"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>

            <div className="inline-flex h-11 shrink-0 items-center rounded-full border border-white/65 bg-white/40 p-1 backdrop-blur-xl" role="group" aria-label="نوع نمایش محصولات">
              <button
                type="button"
                onClick={() => setView('grid')}
                aria-pressed={view === 'grid'}
                aria-label="نمایش شبکه‌ای"
                title="نمایش شبکه‌ای"
                className={cn('inline-flex h-9 w-9 items-center justify-center rounded-full transition-all duration-300', view === 'grid' ? 'bg-brand text-white shadow-sm' : 'text-navy/55 hover:bg-white/65 hover:text-navy')}
              >
                <LayoutGrid className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setView('list')}
                aria-pressed={view === 'list'}
                aria-label="نمایش فهرستی"
                title="نمایش فهرستی"
                className={cn('inline-flex h-9 w-9 items-center justify-center rounded-full transition-all duration-300', view === 'list' ? 'bg-brand text-white shadow-sm' : 'text-navy/55 hover:bg-white/65 hover:text-navy')}
              >
                <List className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => setFiltersOpen(true)}
              className="btn btn-outline h-11 flex-1 px-4 text-xs sm:flex-none lg:hidden"
            >
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              فیلترها
              {sidebarFilterCount > 0 ? (
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-black text-navy">
                  {formatNumber(sidebarFilterCount)}
                </span>
              ) : null}
            </button>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[248px_minmax(0,1fr)] xl:grid-cols-[260px_minmax(0,1fr)] xl:gap-8">
        <aside className="hidden lg:block" aria-label="فیلترهای محصولات">
          <div className="glass modal-scroll sticky top-[96px] max-h-[calc(100vh-116px)] overflow-y-auto rounded-[26px] p-4">
            {filterPanel()}
          </div>
        </aside>

        <section aria-label="نتایج محصولات" className="min-w-0">
          {chips.length > 0 ? (
            <div className="mb-4 flex flex-wrap items-center gap-2">
              {chips.map((chip) => (
                <button
                  key={chip.key}
                  type="button"
                  onClick={() => handleRemoveChip(chip)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/65 bg-white/50 px-3 py-1.5 text-[11.5px] font-medium text-navy backdrop-blur-xl transition-colors hover:bg-white/80"
                  aria-label={`حذف فیلتر ${chip.label}`}
                >
                  {chip.label}
                  <X className="h-3 w-3 text-navy/45" aria-hidden="true" />
                </button>
              ))}
              <button type="button" onClick={clearAllFilters} className="rounded-full px-2.5 py-1.5 text-[11.5px] font-semibold text-accent-700 transition-colors hover:bg-white/50">
                حذف همه
              </button>
            </div>
          ) : null}

          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 px-1">
            <p className="text-[12px] text-muted">
              {filtered.length === 0 ? (
                'هیچ محصولی مطابق شرایط فعلی پیدا نشد.'
              ) : (
                <>
                  نمایش <strong className="font-semibold text-navy">{formatNumber((safePage - 1) * PRODUCT_PAGE_SIZE + 1)}</strong> تا{' '}
                  <strong className="font-semibold text-navy">{formatNumber(Math.min(safePage * PRODUCT_PAGE_SIZE, filtered.length))}</strong> از{' '}
                  <strong className="font-semibold text-navy">{formatNumber(filtered.length)}</strong> محصول
                  {category ? <> در «{category.name}»</> : null}
                </>
              )}
            </p>
            <p className="text-[10.5px] text-muted/75">داده‌های نمایشی</p>
          </div>

          {paged.length === 0 ? (
            <EmptyState
              icon={<Search className="h-6 w-6" aria-hidden="true" />}
              title="محصولی با این مشخصات پیدا نشد"
              description="فیلترها یا عبارت جستجو را تغییر دهید تا محصولات بیشتری را ببینید."
              action={
                <button type="button" onClick={clearAllFilters} className="btn btn-accent">
                  حذف فیلترها و نمایش همه محصولات
                </button>
              }
            />
          ) : view === 'grid' ? (
            <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3 xl:gap-5">
              {paged.map((product: Product) => (
                <ProductCard key={product.id} product={product} view="grid" />
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {paged.map((product: Product) => (
                <ProductCard key={product.id} product={product} view="list" />
              ))}
            </div>
          )}

          <Pagination page={safePage} totalPages={totalPages} onChange={setPage} />
        </section>
      </div>

      <Modal
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        title="فیلتر محصولات"
        description="فیلترها به‌صورت زنده روی نتایج اعمال می‌شوند."
        variant="sheet"
        size="lg"
        footer={
          <>
            <button type="button" onClick={clearAllFilters} className="btn btn-ghost btn-sm">
              حذف همه فیلترها
            </button>
            <button type="button" onClick={() => setFiltersOpen(false)} className="btn btn-accent">
              مشاهده {formatNumber(filtered.length)} محصول
            </button>
          </>
        }
      >
        {filterPanel(true)}
      </Modal>
    </div>
  );
}
