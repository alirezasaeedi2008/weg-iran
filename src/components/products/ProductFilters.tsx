import { useEffect, useMemo, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { POWER_BUCKETS } from '../../data/constants';
import { formatNumber, phaseLabels, toEnglishDigits } from '../../lib/format';
import type { Product, ProductFilterState } from '../../types';

export type ArrayFilterField =
  | 'brands'
  | 'powers'
  | 'rpms'
  | 'voltages'
  | 'phases'
  | 'ipRatings'
  | 'efficiencies'
  | 'mountings';

interface ProductFiltersProps {
  filters: ProductFilterState;
  activeProducts: Product[];
  brandOptions: { value: string; label: string; count?: number }[];
  onToggle: (field: ArrayFilterField, value: string) => void;
  onPriceApply: (min: string, max: string) => void;
  onStockChange: (checked: boolean) => void;
  onClear: () => void;
  activeCount: number;
  hideHeader?: boolean;
}

function OptionRow({
  label,
  checked,
  count,
  onToggle,
}: {
  label: string;
  checked: boolean;
  count?: number;
  onToggle: () => void;
}) {
  return (
    <label className="group flex cursor-pointer items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-[12px] text-ink/85 transition-colors duration-300 hover:bg-white/55 hover:text-navy">
      <span className="flex min-w-0 items-center gap-2.5">
        <input type="checkbox" checked={checked} onChange={onToggle} className="peer sr-only" />
        <span
          className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-[6px] border transition-all duration-300 ${
            checked ? 'border-brand bg-brand text-white' : 'border-brand/20 bg-white/55 group-hover:border-brand/40'
          } peer-focus-visible:ring-2 peer-focus-visible:ring-accent/50 peer-focus-visible:ring-offset-2`}
          aria-hidden="true"
        >
          {checked ? <Check className="h-3 w-3" strokeWidth={3} /> : null}
        </span>
        <span className="truncate">{label}</span>
      </span>
      {count !== undefined ? (
        <span className="shrink-0 text-[10px] tabular-nums text-muted/65">{formatNumber(count)}</span>
      ) : null}
    </label>
  );
}

function FilterGroup({
  title,
  options,
  selected,
  onToggle,
  defaultOpen = false,
}: {
  title: string;
  options: { value: string; label: string; count?: number }[];
  selected: string[];
  onToggle: (value: string) => void;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen || selected.length > 0);

  useEffect(() => {
    if (selected.length > 0) setOpen(true);
  }, [selected.length]);

  if (options.length === 0) return null;

  return (
    <div className="border-b border-navy/[0.05] last:border-b-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-2 py-3.5 text-start text-[12.5px] font-semibold text-navy"
      >
        <span className="flex items-center gap-2">
          {title}
          {selected.length > 0 ? (
            <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[9px] font-black leading-none text-navy">
              {formatNumber(selected.length)}
            </span>
          ) : null}
        </span>
        <ChevronDown className={`h-3.5 w-3.5 shrink-0 text-navy/35 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
      {open ? (
        <div className="space-y-0.5 pb-3.5">
          {options.map((option) => (
            <OptionRow
              key={option.value}
              label={option.label}
              count={option.count}
              checked={selected.includes(option.value)}
              onToggle={() => onToggle(option.value)}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function ProductFilters({
  filters,
  activeProducts,
  brandOptions,
  onToggle,
  onPriceApply,
  onStockChange,
  onClear,
  activeCount,
  hideHeader = false,
}: ProductFiltersProps) {
  const [minInput, setMinInput] = useState(filters.priceMin);
  const [maxInput, setMaxInput] = useState(filters.priceMax);
  const [priceError, setPriceError] = useState('');

  useEffect(() => {
    setMinInput(filters.priceMin);
    setMaxInput(filters.priceMax);
  }, [filters.priceMin, filters.priceMax]);

  const options = useMemo(() => {
    const countBy = (values: Array<string | number>) => {
      const map = new Map<string, number>();
      values.forEach((value) => map.set(String(value), (map.get(String(value)) ?? 0) + 1));
      return map;
    };

    const rpmCounts = countBy(activeProducts.map((p) => p.rpm));
    const rpmValues = Array.from(new Set(activeProducts.map((p) => p.rpm))).sort((a, b) => a - b);

    const voltageCounts = countBy(activeProducts.map((p) => p.voltage));
    const voltageValues = Array.from(new Set(activeProducts.map((p) => p.voltage))).sort((a, b) => a - b);

    const phaseCounts = countBy(activeProducts.map((p) => p.phase));

    const ipCounts = countBy(activeProducts.map((p) => p.ipRating));
    const ipValues = Array.from(new Set(activeProducts.map((p) => p.ipRating))).sort();

    const effCounts = countBy(activeProducts.map((p) => p.efficiencyClass));
    const effValues = Array.from(new Set(activeProducts.map((p) => p.efficiencyClass))).sort();

    const mountingCounts = countBy(activeProducts.map((p) => p.mounting));
    const mountingValues = Array.from(new Set(activeProducts.map((p) => p.mounting))).sort();

    return {
      brands: brandOptions,
      powers: POWER_BUCKETS.map((bucket) => ({
        value: bucket.key,
        label: bucket.label,
        count: activeProducts.filter((p) => p.powerKw >= bucket.min && p.powerKw <= bucket.max).length,
      })),
      rpms: rpmValues.map((value) => ({
        value: String(value),
        label: `${formatNumber(value)} دور${value <= 200 ? ' (خروجی گیربکس)' : ''}`,
        count: rpmCounts.get(String(value)) ?? 0,
      })),
      voltages: voltageValues.map((value) => ({
        value: String(value),
        label: `${formatNumber(value)} ولت`,
        count: voltageCounts.get(String(value)) ?? 0,
      })),
      phases: (['single', 'three'] as const).map((value) => ({
        value,
        label: phaseLabels[value],
        count: phaseCounts.get(value) ?? 0,
      })),
      ipRatings: ipValues.map((value) => ({ value, label: value, count: ipCounts.get(value) ?? 0 })),
      efficiencies: effValues.map((value) => ({ value, label: value, count: effCounts.get(value) ?? 0 })),
      mountings: mountingValues.map((value) => ({ value, label: value, count: mountingCounts.get(value) ?? 0 })),
    };
  }, [activeProducts, brandOptions]);

  const handleApplyPrice = () => {
    const min = toEnglishDigits(minInput).replace(/[^\d]/g, '');
    const max = toEnglishDigits(maxInput).replace(/[^\d]/g, '');
    if (min && max && Number(min) > Number(max)) {
      setPriceError('حداقل قیمت نباید بیشتر از حداکثر باشد.');
      return;
    }
    setPriceError('');
    onPriceApply(min, max);
  };

  return (
    <div>
      {!hideHeader ? (
        <div className="flex items-center justify-between gap-2 px-1 pb-3">
          <h2 className="text-[14px] font-black text-navy">فیلترها</h2>
          <button
            type="button"
            onClick={onClear}
            disabled={activeCount === 0}
            className="rounded-full px-2 py-1 text-[11px] font-medium text-muted transition-colors hover:bg-white/55 hover:text-navy disabled:cursor-default disabled:opacity-35"
          >
            پاک کردن
          </button>
        </div>
      ) : null}

      <div className="border-t border-navy/[0.05]">
        <FilterGroup title="برند" options={options.brands} selected={filters.brands} onToggle={(value) => onToggle('brands', value)} defaultOpen />
        <FilterGroup title="محدوده توان" options={options.powers} selected={filters.powers} onToggle={(value) => onToggle('powers', value)} defaultOpen />
        <FilterGroup title="دور بر دقیقه" options={options.rpms} selected={filters.rpms} onToggle={(value) => onToggle('rpms', value)} />
        <FilterGroup title="ولتاژ" options={options.voltages} selected={filters.voltages} onToggle={(value) => onToggle('voltages', value)} />
        <FilterGroup title="نوع فاز" options={options.phases} selected={filters.phases} onToggle={(value) => onToggle('phases', value)} />
        <FilterGroup title="سطح حفاظت IP" options={options.ipRatings} selected={filters.ipRatings} onToggle={(value) => onToggle('ipRatings', value)} />
        <FilterGroup title="کلاس راندمان" options={options.efficiencies} selected={filters.efficiencies} onToggle={(value) => onToggle('efficiencies', value)} />
        <FilterGroup title="نوع نصب" options={options.mountings} selected={filters.mountings} onToggle={(value) => onToggle('mountings', value)} />
      </div>

      <div className="mt-3 rounded-[20px] border border-white/55 bg-white/30 p-3.5 backdrop-blur-xl">
        <h3 className="mb-2.5 text-[12px] font-semibold text-navy">محدوده قیمت (تومان)</h3>
        <div className="flex items-center gap-2">
          <div className="min-w-0 flex-1">
            <label htmlFor="price-min" className="sr-only">حداقل قیمت</label>
            <input
              id="price-min"
              type="text"
              inputMode="numeric"
              value={minInput}
              onChange={(event) => setMinInput(event.target.value)}
              onKeyDown={(event) => { if (event.key === 'Enter') handleApplyPrice(); }}
              placeholder="حداقل"
              className="input px-3 py-2 text-[11.5px] placeholder:text-[11px]"
            />
          </div>
          <span className="text-[10px] text-muted" aria-hidden="true">تا</span>
          <div className="min-w-0 flex-1">
            <label htmlFor="price-max" className="sr-only">حداکثر قیمت</label>
            <input
              id="price-max"
              type="text"
              inputMode="numeric"
              value={maxInput}
              onChange={(event) => setMaxInput(event.target.value)}
              onKeyDown={(event) => { if (event.key === 'Enter') handleApplyPrice(); }}
              placeholder="حداکثر"
              className="input px-3 py-2 text-[11.5px] placeholder:text-[11px]"
            />
          </div>
        </div>
        {priceError ? (
          <p className="mt-2 text-[10.5px] font-medium leading-5 text-danger-600" role="alert">{priceError}</p>
        ) : null}
        <button type="button" onClick={handleApplyPrice} className="btn btn-outline btn-sm mt-3 h-9 w-full text-[11px]">
          اعمال محدوده قیمت
        </button>
      </div>

      <div className="mt-2 border-t border-navy/[0.05] pt-2">
        <OptionRow
          label="فقط محصولات موجود (نمایشی)"
          checked={filters.inStockOnly}
          onToggle={() => onStockChange(!filters.inStockOnly)}
        />
      </div>
    </div>
  );
}
