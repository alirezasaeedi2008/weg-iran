import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { cn } from '../../lib/cn';
import { formatNumber, normalizeSearch, salesModeLabels } from '../../lib/format';
import { categoryOptionLabel, flattenCategoryTree, getCategoryDescendantIds } from '../../lib/categories';
import type { Product } from '../../types';
import { Modal } from '../../components/ui/Modal';
import { EmptyState } from '../../components/ui/Primitives';
import { MotorVisual } from '../../components/visuals/MotorVisual';
import { salesModeBadge } from '../../components/products/ProductCard';

export default function AdminProducts() {
  const { db, updateProduct, deleteProduct } = useData();
  const toast = useToast();
  const threshold = db.settings.lowStockThreshold;
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [modeFilter, setModeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);

  const brands = db.brands;
  const categories = db.categories;
  const flatCategories = flattenCategoryTree(categories);

  const filtered = useMemo(() => {
    const q = normalizeSearch(query);
    const allowedCategoryIds = categoryFilter === 'all' ? null : new Set(getCategoryDescendantIds(categories, categoryFilter));
    return db.products
      .slice()
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .filter((product) => {
        const brand = db.brands.find((b) => b.id === product.brandId);
        const matchesQuery =
          !q || normalizeSearch(`${product.name} ${product.model} ${product.sku} ${brand?.name ?? ''} ${brand?.englishName ?? ''}`).includes(q);
        if (!matchesQuery) return false;
        if (allowedCategoryIds && !allowedCategoryIds.has(product.categoryId)) return false;
        if (modeFilter !== 'all' && product.salesMode !== modeFilter) return false;
        if (statusFilter === 'active' && !product.active) return false;
        if (statusFilter === 'inactive' && product.active) return false;
        return true;
      });
  }, [db.products, db.brands, categories, query, categoryFilter, modeFilter, statusFilter]);

  const hasFilters = Boolean(query.trim()) || categoryFilter !== 'all' || modeFilter !== 'all' || statusFilter !== 'all';

  const clearFilters = () => {
    setQuery('');
    setCategoryFilter('all');
    setModeFilter('all');
    setStatusFilter('all');
  };

  const handleToggleActive = (product: Product) => {
    updateProduct(product.id, { active: !product.active });
    toast.success(product.active ? `«${product.name}» از فروشگاه غیرفعال شد.` : `«${product.name}» در فروشگاه فعال شد.`);
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    deleteProduct(deleteTarget.id);
    toast.success(`محصول «${deleteTarget.name}» حذف شد.`);
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 className="text-[20px] font-black leading-[1.7] text-navy sm:text-[23px]">مدیریت محصولات</h2>
          <p className="mt-1.5 text-[12.5px] leading-6 text-muted">
            محصولات کاتالوگ را جستجو، ویرایش، فعال/غیرفعال یا حذف کنید. قیمت، حالت فروش و مشخصات فنی از فرم ویرایش قابل تغییر است.
          </p>
        </div>
        <Link to="/admin/products/new" className="btn btn-accent btn-sm self-start lg:self-auto">
          <Plus className="h-4 w-4" aria-hidden="true" />
          افزودن محصول جدید
        </Link>
      </div>

      <div className="card p-3.5">
        <div className="grid gap-2.5 md:grid-cols-2 xl:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <label className="relative">
            <span className="sr-only">جستجوی محصول</span>
            <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="input h-11 pr-9 text-[12.5px]"
              placeholder="جستجو با نام، مدل، کد کالا یا برند…"
            />
          </label>
          <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)} className="select h-11 text-[12.5px]" aria-label="فیلتر دسته‌بندی">
            <option value="all">همه دسته‌بندی‌ها</option>
            {flatCategories.map(({ category, depth }) => (
              <option key={category.id} value={category.id}>{categoryOptionLabel(category, depth)}</option>
            ))}
          </select>
          <select value={modeFilter} onChange={(event) => setModeFilter(event.target.value)} className="select h-11 text-[12.5px]" aria-label="فیلتر حالت فروش">
            <option value="all">همه حالت‌های فروش</option>
            <option value="fixed">{salesModeLabels.fixed}</option>
            <option value="quote">{salesModeLabels.quote}</option>
            <option value="both">{salesModeLabels.both}</option>
          </select>
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="select h-11 text-[12.5px]" aria-label="فیلتر وضعیت نمایش">
            <option value="all">همه وضعیت‌ها</option>
            <option value="active">فعال در فروشگاه</option>
            <option value="inactive">غیرفعال</option>
          </select>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-navy/[0.06] pt-3 text-[11.5px] text-muted">
          <span>
            نمایش <strong className="font-bold text-ink">{formatNumber(filtered.length)}</strong> از {formatNumber(db.products.length)} محصول
          </span>
          {hasFilters ? (
            <button type="button" onClick={clearFilters} className="font-bold text-accent-700 hover:text-accent-800">
              حذف فیلترها
            </button>
          ) : null}
        </div>
      </div>

      {db.products.length === 0 ? (
        <EmptyState
          icon={<Plus className="h-6 w-6" aria-hidden="true" />}
          title="هنوز محصولی ثبت نشده است"
          description="اولین محصول کاتالوگ نمایشی را اضافه کنید."
          action={<Link to="/admin/products/new" className="btn btn-accent">افزودن محصول جدید</Link>}
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Search className="h-6 w-6" aria-hidden="true" />}
          title="محصولی با این فیلترها پیدا نشد"
          description="عبارت جستجو یا فیلترها را تغییر دهید."
          action={<button type="button" onClick={clearFilters} className="btn btn-navy">حذف فیلترها</button>}
        />
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table min-w-[1020px]">
            <thead>
              <tr>
                <th>محصول</th>
                <th>دسته‌بندی</th>
                <th>قیمت نمایشی</th>
                <th>حالت فروش</th>
                <th>موجودی</th>
                <th>وضعیت نمایش</th>
                <th>عملیات</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((product) => {
                const brand = brands.find((b) => b.id === product.brandId);
                const category = categories.find((c) => c.id === product.categoryId);
                const modeBadge = salesModeBadge(product.salesMode);
                return (
                  <tr key={product.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <span className="flex h-14 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/70 bg-[#F0F4F8] p-1">
                          {product.image ? (
                            <img src={product.image} alt="" className="h-full w-full object-contain" />
                          ) : (
                            <MotorVisual categorySlug={category?.slug} brandSlug={brand?.slug} model={product.model} brandName={brand?.englishName} className="h-full w-full" />
                          )}
                        </span>
                        <div className="min-w-0">
                          <p className="line-clamp-2 max-w-[270px] text-[12.5px] font-bold leading-5 text-ink">{product.name}</p>
                          <p className="mt-1 text-[10.5px] text-muted">
                            {brand?.name} · <span className="font-mono" dir="ltr">{product.model}</span> · <span className="font-mono" dir="ltr">{product.sku}</span>
                          </p>
                          {product.featured ? <span className="badge badge-accent mt-1.5">ویژه</span> : null}
                        </div>
                      </div>
                    </td>
                    <td className="text-[12px] text-muted">{category?.name ?? '—'}</td>
                    <td>
                      {product.price !== null && product.salesMode !== 'quote' ? (
                        <span className="whitespace-nowrap text-[12px] font-bold text-navy">{formatNumber(product.price)} تومان</span>
                      ) : (
                        <span className="text-[12px] font-bold text-accent-700">استعلامی</span>
                      )}
                    </td>
                    <td><span className={cn('badge', modeBadge.className)}>{modeBadge.label}</span></td>
                    <td>
                      <span className={cn('badge', product.stock === 0 ? 'badge-danger' : product.stock <= threshold ? 'badge-warning' : 'badge-success')}>
                        {product.stock === 0 ? 'ناموجود' : `${formatNumber(product.stock)} عدد`}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={product.active}
                        onClick={() => handleToggleActive(product)}
                        className="inline-flex items-center gap-2 rounded-lg px-1 py-1 text-[11.5px] font-bold"
                      >
                        <span className={cn('relative h-5 w-9 rounded-full transition-colors', product.active ? 'bg-success-500' : 'bg-slate-300')} aria-hidden="true">
                          <span className={cn('absolute top-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-all', product.active ? 'right-[18px]' : 'right-0.5')} />
                        </span>
                        <span className={product.active ? 'text-success-700' : 'text-muted'}>{product.active ? 'فعال' : 'غیرفعال'}</span>
                      </button>
                    </td>
                    <td>
                      <div className="flex items-center gap-1.5">
                        <Link to={`/admin/products/${product.id}/edit`} className="btn btn-outline btn-sm px-2.5" aria-label={`ویرایش ${product.name}`}>
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          ویرایش
                        </Link>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(product)}
                          className="icon-btn h-9 w-9 text-danger-600 hover:bg-danger-50 hover:text-danger-700"
                          aria-label={`حذف ${product.name}`}
                          title="حذف محصول"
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
      )}

      <p className="text-[11px] leading-6 text-muted">
        توجه: حذف محصول، اسنپ‌شات سفارش‌ها و استعلام‌های قبلی را تغییر نمی‌دهد؛ اما محصول از کاتالوگ و لیست انتخاب استعلام حذف می‌شود. غیرفعال‌سازی، محصول را از فروشگاه پنهان می‌کند.
      </p>

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="حذف محصول"
        size="md"
        footer={
          <>
            <button type="button" onClick={() => setDeleteTarget(null)} className="btn btn-outline btn-sm">
              انصراف
            </button>
            <button type="button" onClick={handleDelete} className="btn btn-danger btn-sm">
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              حذف محصول
            </button>
          </>
        }
      >
        <p className="text-sm leading-7 text-muted">
          آیا از حذف محصول «<strong className="font-bold text-ink">{deleteTarget?.name}</strong>» مطمئن هستید؟ این محصول از کاتالوگ فروشگاه و فهرست انتخاب استعلام حذف می‌شود و قابل بازگشت نیست.
        </p>
        <p className="mt-3 rounded-lg bg-warning-50 px-3 py-2.5 text-[11.5px] leading-6 text-warning-700">
          اسنپ‌شات اقلام در سفارش‌ها و استعلام‌های ثبت‌شده حفظ می‌شود؛ اما این محصول از کاتالوگ و فهرست انتخاب استعلام حذف می‌شود.
        </p>
      </Modal>
    </div>
  );
}
