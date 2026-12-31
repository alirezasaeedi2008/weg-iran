import { useMemo, useState } from 'react';
import { AlertTriangle, Minus, Plus, Save, Search, Warehouse } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { cn } from '../../lib/cn';
import { formatNumber, normalizeSearch } from '../../lib/format';
import { MotorVisual } from '../../components/visuals/MotorVisual';
import { EmptyState } from '../../components/ui/Primitives';

function stockBadge(stock: number, threshold: number): { label: string; className: string } {
  if (stock === 0) return { label: 'ناموجود', className: 'badge-danger' };
  if (stock <= threshold) return { label: 'موجودی کم', className: 'badge-warning' };
  return { label: 'موجود', className: 'badge-success' };
}

export default function AdminInventory() {
  const { db, updateProduct } = useData();
  const toast = useToast();
  const threshold = db.settings.lowStockThreshold;
  const [query, setQuery] = useState('');
  const [lowOnly, setLowOnly] = useState(false);
  const [drafts, setDrafts] = useState<Record<string, string>>({});

  const filtered = useMemo(() => {
    const q = normalizeSearch(query);
    return db.products
      .slice()
      .sort((a, b) => a.stock - b.stock)
      .filter((product) => {
        const brand = db.brands.find((b) => b.id === product.brandId);
        const matchesQuery = !q || normalizeSearch(`${product.name} ${product.model} ${product.sku} ${brand?.name ?? ''}`).includes(q);
        if (!matchesQuery) return false;
        if (lowOnly && product.stock > threshold) return false;
        return true;
      });
  }, [db.products, db.brands, query, lowOnly, threshold]);

  const totalUnits = db.products.reduce((sum, product) => sum + Math.max(0, product.stock), 0);
  const outOfStock = db.products.filter((product) => product.stock === 0).length;
  const lowStock = db.products.filter((product) => product.stock > 0 && product.stock <= threshold).length;

  const applyStock = (productId: string, name: string, rawValue: string | number) => {
    const numeric = typeof rawValue === 'number' ? rawValue : Number(rawValue);
    if (!Number.isFinite(numeric) || numeric < 0) {
      toast.error('موجودی باید عددی صفر یا بزرگ‌تر باشد.');
      return;
    }
    const nextStock = Math.floor(numeric);
    updateProduct(productId, { stock: nextStock });
    setDrafts((prev) => {
      const next = { ...prev };
      delete next[productId];
      return next;
    });
    toast.success(`موجودی «${name}» به ${formatNumber(nextStock)} عدد تغییر کرد.`);
  };

  const quickAdjust = (productId: string, name: string, currentStock: number, delta: number) => {
    const next = Math.max(0, currentStock + delta);
    if (next === currentStock) return;
    applyStock(productId, name, next);
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-[20px] font-black leading-[1.7] text-navy sm:text-[23px]">مدیریت موجودی</h2>
        <p className="mt-1.5 text-[12.5px] leading-6 text-muted">
          موجودی نمایشی محصولات را به‌صورت مستقیم افزایش یا کاهش دهید. تغییرات بلافاصله در کاتالوگ و صفحه محصول اعمال می‌شود.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3.5 xl:grid-cols-4">
        {[
          { label: 'تعداد محصولات', value: db.products.length, Icon: Warehouse, tone: 'bg-navy-50 text-navy' },
          { label: 'مجموع واحدهای موجود', value: totalUnits, Icon: Save, tone: 'bg-success-50 text-success-700' },
          { label: 'محصولات ناموجود', value: outOfStock, Icon: AlertTriangle, tone: outOfStock > 0 ? 'bg-danger-50 text-danger-600' : 'bg-slate-100 text-slate-600' },
          { label: `موجودی کم (≤ ${formatNumber(threshold)})`, value: lowStock, Icon: AlertTriangle, tone: lowStock > 0 ? 'bg-warning-50 text-warning-700' : 'bg-slate-100 text-slate-600' },
        ].map((stat) => (
          <div key={stat.label} className="card flex items-center gap-3 p-4">
            <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${stat.tone}`}>
              <stat.Icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xl font-black text-navy">{formatNumber(stat.value)}</p>
              <p className="mt-0.5 text-[11px] text-muted">{stat.label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="card p-3.5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <label className="relative w-full sm:max-w-md">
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
          <label className="flex cursor-pointer items-center gap-2 text-[12px] font-medium text-ink">
            <input type="checkbox" checked={lowOnly} onChange={(event) => setLowOnly(event.target.checked)} className="h-4 w-4 rounded border-line accent-navy" />
            فقط محصولات ناموجود یا کم‌موجودی
          </label>
        </div>
        <p className="mt-3 border-t border-navy/[0.06] pt-3 text-[11.5px] text-muted">
          نمایش <strong className="font-bold text-ink">{formatNumber(filtered.length)}</strong> از {formatNumber(db.products.length)} محصول · موجودی‌ها نمایشی است
        </p>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Warehouse className="h-6 w-6" aria-hidden="true" />}
          title="محصولی با این شرایط پیدا نشد"
          description="عبارت جستجو را تغییر دهید یا فیلتر «فقط محصولات کم‌موجودی» را بردارید."
          action={
            <button type="button" onClick={() => { setQuery(''); setLowOnly(false); }} className="btn btn-navy">
              نمایش همه محصولات
            </button>
          }
        />
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table min-w-[900px]">
            <thead>
              <tr>
                <th>محصول</th>
                <th>کد کالا</th>
                <th>موجودی فعلی (نمایشی)</th>
                <th>وضعیت</th>
                <th>تغییر سریع / ثبت مقدار جدید</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((product) => {
                const brand = db.brands.find((b) => b.id === product.brandId);
                const category = db.categories.find((c) => c.id === product.categoryId);
                const badge = stockBadge(product.stock, threshold);
                const draft = drafts[product.id];
                const draftValue = draft !== undefined ? draft : String(product.stock);
                const isDirty = draft !== undefined && Number(draft) !== product.stock;
                return (
                  <tr key={product.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <span className="flex h-12 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/70 bg-[#F0F4F8] p-1">
                          {product.image ? (
                            <img src={product.image} alt="" className="h-full w-full object-contain" />
                          ) : (
                            <MotorVisual categorySlug={category?.slug} brandSlug={brand?.slug} model={product.model} brandName={brand?.englishName} className="h-full w-full" />
                          )}
                        </span>
                        <div className="min-w-0">
                          <p className="line-clamp-2 max-w-[250px] text-[12.5px] font-bold leading-5 text-ink">{product.name}</p>
                          <p className="mt-1 text-[10.5px] text-muted">
                            {brand?.name} · {product.active ? 'فعال در فروشگاه' : 'غیرفعال در فروشگاه'}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="font-mono text-[11.5px]" dir="ltr">{product.sku}</td>
                    <td>
                      <span className="text-[14px] font-black text-navy">{formatNumber(product.stock)}</span>
                      <span className="ms-1 text-[10.5px] text-muted">عدد</span>
                    </td>
                    <td><span className={cn('badge', badge.className)}>{badge.label}</span></td>
                    <td>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => quickAdjust(product.id, product.name, product.stock, -1)}
                          disabled={product.stock <= 0}
                          className="icon-btn h-9 w-9 bg-white/50 text-ink hover:bg-white/85 disabled:cursor-not-allowed disabled:opacity-40"
                          aria-label={`کاهش یک عدد از موجودی ${product.name}`}
                          title="کاهش یک عدد"
                        >
                          <Minus className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => quickAdjust(product.id, product.name, product.stock, 1)}
                          className="icon-btn h-9 w-9 bg-white/50 text-ink hover:bg-white/85"
                          aria-label={`افزایش یک عدد به موجودی ${product.name}`}
                          title="افزایش یک عدد"
                        >
                          <Plus className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <span className="mx-1 h-6 w-px bg-line" aria-hidden="true" />
                        <label htmlFor={`stock-${product.id}`} className="sr-only">
                          موجودی جدید {product.name}
                        </label>
                        <input
                          id={`stock-${product.id}`}
                          type="number"
                          min={0}
                          step={1}
                          value={draftValue}
                          onChange={(event) => setDrafts((prev) => ({ ...prev, [product.id]: event.target.value }))}
                          onKeyDown={(event) => {
                            if (event.key === 'Enter') applyStock(product.id, product.name, draftValue);
                          }}
                          className="input h-9 w-20 px-2 text-center text-[12px]"
                        />
                        <button
                          type="button"
                          onClick={() => applyStock(product.id, product.name, draftValue)}
                          disabled={!isDirty}
                          className={cn('btn btn-sm h-9 px-3', isDirty ? 'btn-accent' : 'btn-outline opacity-50')}
                        >
                          <Save className="h-3.5 w-3.5" aria-hidden="true" />
                          ثبت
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

      <p className="rounded-xl border border-warning-100 bg-warning-50 px-4 py-3 text-[11.5px] leading-6 text-warning-700">
        موجودی‌ها در این نسخه نمایشی است و به انبار واقعی متصل نیست. با صفر شدن موجودی، محصول در فروشگاه «ناموجود» نمایش داده می‌شود؛ اما امکان ثبت استعلام قیمت برای آن باقی می‌ماند.
      </p>
    </div>
  );
}
