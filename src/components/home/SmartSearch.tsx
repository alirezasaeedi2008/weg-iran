import { useMemo, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronDown, Search } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { POWER_BUCKETS } from '../../data/constants';
import { formatNumber } from '../../lib/format';
import { categoryOptionLabel, flattenCategoryTree } from '../../lib/categories';

export function SmartSearch() {
  const { db } = useData();
  const navigate = useNavigate();
  const [category, setCategory] = useState('');
  const [power, setPower] = useState('');
  const [rpm, setRpm] = useState('');

  const categories = flattenCategoryTree(db.categories);
  const rpmOptions = useMemo(
    () => Array.from(new Set(db.products.filter((p) => p.active).map((p) => p.rpm))).sort((a, b) => a - b),
    [db.products],
  );

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const params = new URLSearchParams();
    if (category) params.set('category', category);
    if (power) params.set('power', power);
    if (rpm) params.set('rpm', rpm);
    const query = params.toString();
    navigate(`/products${query ? `?${query}` : ''}`);
  };

  const fieldClass =
    'relative min-w-0 flex-1 px-4 py-3 transition-colors duration-300 focus-within:bg-white/45 sm:px-5 lg:py-2.5';

  return (
    <section className="container-page relative z-10 mt-7 lg:mt-9" aria-label="جستجوی هوشمند محصول">
      <form onSubmit={handleSubmit} className="glass rounded-[28px] p-2">
        <div className="flex flex-col divide-y divide-navy/[0.06] lg:flex-row lg:items-center lg:divide-y-0">
          <div className={fieldClass}>
            <label htmlFor="smart-category" className="mb-1 block text-[10.5px] font-medium text-muted">
              دسته‌بندی محصول
            </label>
            <div className="relative">
              <select
                id="smart-category"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className="w-full appearance-none bg-transparent pl-6 text-[13px] font-semibold text-navy focus:outline-none"
              >
                <option value="">همه دسته‌بندی‌ها</option>
                {categories.map(({ category: item, depth }) => (
                  <option key={item.id} value={item.slug}>
                    {categoryOptionLabel(item, depth)}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute left-0 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-navy/40" aria-hidden="true" />
            </div>
          </div>

          <div className={fieldClass}>
            <label htmlFor="smart-power" className="mb-1 block text-[10.5px] font-medium text-muted">
              محدوده توان
            </label>
            <div className="relative">
              <select
                id="smart-power"
                value={power}
                onChange={(event) => setPower(event.target.value)}
                className="w-full appearance-none bg-transparent pl-6 text-[13px] font-semibold text-navy focus:outline-none"
              >
                <option value="">هر محدوده‌ای</option>
                {POWER_BUCKETS.map((bucket) => (
                  <option key={bucket.key} value={bucket.key}>
                    {bucket.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute left-0 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-navy/40" aria-hidden="true" />
            </div>
          </div>

          <div className={fieldClass}>
            <label htmlFor="smart-rpm" className="mb-1 block text-[10.5px] font-medium text-muted">
              دور بر دقیقه
            </label>
            <div className="relative">
              <select
                id="smart-rpm"
                value={rpm}
                onChange={(event) => setRpm(event.target.value)}
                className="w-full appearance-none bg-transparent pl-6 text-[13px] font-semibold text-navy focus:outline-none"
              >
                <option value="">هر دوری</option>
                {rpmOptions.map((value) => (
                  <option key={value} value={String(value)}>
                    {formatNumber(value)} دور{value <= 200 ? ' (خروجی گیربکس)' : ''}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute left-0 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-navy/40" aria-hidden="true" />
            </div>
          </div>

          <button type="submit" className="btn btn-accent m-1.5 h-12 shrink-0 px-6 lg:ms-2">
            <Search className="h-[18px] w-[18px]" aria-hidden="true" />
            جستجوی محصولات
          </button>
        </div>
      </form>
    </section>
  );
}
