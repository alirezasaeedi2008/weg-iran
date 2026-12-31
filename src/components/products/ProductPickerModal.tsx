import { useMemo, useState } from 'react';
import { Plus, Search, ShoppingCart } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useStore } from '../../context/StoreContext';
import { useToast } from '../../context/ToastContext';
import { formatNumber, normalizeSearch, salesModeLabels } from '../../lib/format';
import { categoryOptionLabel, flattenCategoryTree, getCategoryDescendantIds } from '../../lib/categories';
import { Modal } from '../ui/Modal';
import { EmptyState } from '../ui/Primitives';
import { MotorVisual } from '../visuals/MotorVisual';

export function ProductPickerModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { db } = useData();
  const { quoteDraft, addToQuote } = useStore();
  const toast = useToast();
  const [query, setQuery] = useState('');
  const [categoryId, setCategoryId] = useState('all');

  const flatCategories = useMemo(() => flattenCategoryTree(db.categories), [db.categories]);

  const filtered = useMemo(() => {
    const q = normalizeSearch(query);
    const allowedCategoryIds = categoryId === 'all' ? null : new Set(getCategoryDescendantIds(db.categories, categoryId));
    return db.products
      .filter((p) => p.active)
      .filter((p) => (allowedCategoryIds ? allowedCategoryIds.has(p.categoryId) : true))
      .filter((p) => {
        if (!q) return true;
        const brand = db.brands.find((b) => b.id === p.brandId);
        return normalizeSearch(`${p.name} ${p.model} ${p.sku} ${brand?.name ?? ''}`).includes(q);
      })
      .sort((a, b) => b.popularity - a.popularity);
  }, [db.products, db.brands, db.categories, query, categoryId]);

  const handleAdd = (productId: string, name: string) => {
    const result = addToQuote(productId, 1);
    toast.success(result === 'updated' ? `تعداد «${name}» در لیست استعلام افزایش یافت.` : `«${name}» به لیست استعلام اضافه شد.`);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="افزودن محصول به درخواست استعلام"
      description="محصولات موردنیاز را انتخاب کنید؛ تعداد هر قلم را می‌توانید در لیست استعلام تنظیم کنید."
      size="lg"
      footer={
        <button type="button" onClick={onClose} className="btn btn-accent">
          بستن و مشاهده لیست
        </button>
      }
    >
      <div className="mb-4 flex flex-col gap-2.5 sm:flex-row">
        <label className="relative flex-1">
          <span className="sr-only">جستجوی محصول</span>
          <Search className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="input h-11 pe-4 ps-10 text-[12.5px]"
            placeholder="جستجو با نام، مدل، کد کالا یا برند…"
          />
        </label>
        <select
          value={categoryId}
          onChange={(event) => setCategoryId(event.target.value)}
          className="select h-11 text-[12.5px] sm:w-52"
          aria-label="فیلتر دسته‌بندی"
        >
          <option value="all">همه دسته‌بندی‌ها</option>
          {flatCategories.map(({ category, depth }) => (
            <option key={category.id} value={category.id}>
              {categoryOptionLabel(category, depth)}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="محصولی با این مشخصات پیدا نشد"
          description="عبارت جستجو یا فیلتر دسته‌بندی را تغییر دهید."
          className="py-10"
        />
      ) : (
        <ul className="space-y-2">
          {filtered.map((product) => {
            const brand = db.brands.find((b) => b.id === product.brandId);
            const category = db.categories.find((c) => c.id === product.categoryId);
            const draftLine = quoteDraft.find((line) => line.productId === product.id);
            return (
              <li key={product.id} className="flex items-center gap-3 rounded-[20px] border border-white/55 bg-white/35 p-2.5 transition-colors hover:bg-white/55">
                <div className="glass-stage flex h-16 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl p-1.5">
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
                </div>
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-1 text-[12.5px] font-semibold text-navy">{product.name}</p>
                  <p className="mt-1 text-[10.5px] text-muted">
                    {brand?.name} · <span className="font-mono" dir="ltr">{product.model}</span> · {formatNumber(product.powerKw)} کیلووات · {salesModeLabels[product.salesMode]}
                  </p>
                  {product.price !== null && product.salesMode !== 'quote' ? (
                    <p className="mt-1 text-[11.5px] font-bold text-navy">{formatNumber(product.price)} تومان</p>
                  ) : (
                    <p className="mt-1 text-[11.5px] font-semibold text-accent-700">قیمت استعلامی</p>
                  )}
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1.5">
                  {draftLine ? (
                    <span className="badge badge-success">در لیست: {formatNumber(draftLine.qty)}</span>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => handleAdd(product.id, product.name)}
                    className="btn btn-outline-navy btn-sm h-9 px-3 text-[11px]"
                    aria-label={`افزودن ${product.name} به استعلام`}
                  >
                    {draftLine ? <ShoppingCart className="h-3.5 w-3.5" aria-hidden="true" /> : <Plus className="h-3.5 w-3.5" aria-hidden="true" />}
                    افزودن
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Modal>
  );
}
