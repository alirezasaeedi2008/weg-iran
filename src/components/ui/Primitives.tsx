import type { ReactNode } from 'react';
import { ChevronLeft, ChevronRight, Home, Inbox } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '../../lib/cn';
import { formatNumber } from '../../lib/format';
import {
  ORDER_STATUS_LABELS,
  QUOTE_STATUS_LABELS,
  TICKET_STATUS_LABELS,
} from '../../data/constants';
import type { OrderStatus, QuoteStatus, TicketStatus } from '../../types';

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('glass-soft flex flex-col items-center justify-center rounded-[28px] px-6 py-14 text-center', className)}>
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-white/60 text-navy shadow-card backdrop-blur-xl">
        {icon ?? <Inbox className="h-6 w-6" strokeWidth={1.7} aria-hidden="true" />}
      </div>
      <h3 className="text-[17px] font-black text-navy">{title}</h3>
      {description ? <p className="mt-2 max-w-md text-[13px] leading-7 text-muted">{description}</p> : null}
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}

const orderTone: Record<OrderStatus, string> = {
  pending: 'badge-warning',
  confirmed: 'badge-info',
  processing: 'badge-navy',
  shipped: 'badge-accent',
  delivered: 'badge-success',
  cancelled: 'badge-danger',
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return <span className={cn('badge', orderTone[status])}>{ORDER_STATUS_LABELS[status]}</span>;
}

const quoteTone: Record<QuoteStatus, string> = {
  pending: 'badge-warning',
  reviewing: 'badge-info',
  sent: 'badge-navy',
  accepted: 'badge-success',
  rejected: 'badge-danger',
};

export function QuoteStatusBadge({ status }: { status: QuoteStatus }) {
  return <span className={cn('badge', quoteTone[status])}>{QUOTE_STATUS_LABELS[status]}</span>;
}

const ticketTone: Record<TicketStatus, string> = {
  submitted: 'badge-navy',
  reviewing: 'badge-warning',
  answered: 'badge-success',
};

export function TicketStatusBadge({ status }: { status: TicketStatus }) {
  return <span className={cn('badge', ticketTone[status])}>{TICKET_STATUS_LABELS[status]}</span>;
}

export function StockBadge({ stock, showCount = false }: { stock: number; showCount?: boolean }) {
  const inStock = stock > 0;
  return (
    <span className={cn('badge', inStock ? 'badge-success' : 'badge-danger')} title="موجودی نمایشی">
      <span className={cn('h-1.5 w-1.5 rounded-full', inStock ? 'bg-success-500' : 'bg-danger-500')} aria-hidden="true" />
      {inStock ? (showCount ? `موجودی نمایشی: ${formatNumber(stock)} عدد` : 'موجود (نمایشی)') : 'ناموجود در انبار نمایشی'}
    </span>
  );
}

export function Breadcrumbs({ items }: { items: { label: string; to?: string }[] }) {
  return (
    <nav aria-label="مسیر صفحه" className="mb-6">
      <ol className="flex flex-wrap items-center gap-1 text-[11.5px] text-muted/85">
        <li>
          <Link
            to="/"
            className="inline-flex h-7 w-7 items-center justify-center rounded-full transition-colors hover:bg-white/60 hover:text-navy"
            aria-label="صفحه اصلی"
          >
            <Home className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </li>
        {items.map((item, index) => (
          <li key={`${item.label}-${index}`} className="inline-flex items-center gap-1">
            <ChevronLeft className="h-3.5 w-3.5 text-navy/20" aria-hidden="true" />
            {item.to && index < items.length - 1 ? (
              <Link to={item.to} className="rounded-full px-1.5 py-0.5 transition-colors hover:text-navy">
                {item.label}
              </Link>
            ) : (
              <span
                className={index === items.length - 1 ? 'px-1 font-medium text-ink/80' : 'px-1'}
                aria-current={index === items.length - 1 ? 'page' : undefined}
              >
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function Pagination({
  page,
  totalPages,
  onChange,
}: {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}) {
  if (totalPages <= 1) return null;
  const pages: (number | 'ellipsis')[] = [];
  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i += 1) pages.push(i);
  } else {
    pages.push(1);
    if (page > 3) pages.push('ellipsis');
    for (let i = Math.max(2, page - 1); i <= Math.min(totalPages - 1, page + 1); i += 1) pages.push(i);
    if (page < totalPages - 2) pages.push('ellipsis');
    pages.push(totalPages);
  }

  return (
    <nav aria-label="صفحه‌بندی محصولات" className="mt-10 flex flex-wrap items-center justify-center gap-1.5">
      <button
        type="button"
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
        className="btn btn-outline btn-sm disabled:opacity-40"
        aria-label="صفحه قبلی"
      >
        <ChevronRight className="h-4 w-4" aria-hidden="true" />
        قبلی
      </button>
      {pages.map((item, index) =>
        item === 'ellipsis' ? (
          <span key={`e-${index}`} className="px-1.5 text-sm text-muted" aria-hidden="true">
            …
          </span>
        ) : (
          <button
            key={item}
            type="button"
            onClick={() => onChange(item)}
            aria-current={item === page ? 'page' : undefined}
            className={cn(
              'inline-flex h-10 min-w-10 items-center justify-center rounded-full px-3 text-[13px] font-semibold transition-all duration-300',
              item === page
                ? 'bg-brand text-white shadow-[0_10px_24px_-14px_rgba(13,41,90,0.82)]'
                : 'border border-white/65 bg-white/40 text-navy backdrop-blur-xl hover:bg-white/75',
            )}
          >
            {formatNumber(item)}
          </button>
        ),
      )}
      <button
        type="button"
        onClick={() => onChange(page + 1)}
        disabled={page >= totalPages}
        className="btn btn-outline btn-sm disabled:opacity-40"
        aria-label="صفحه بعدی"
      >
        بعدی
        <ChevronLeft className="h-4 w-4" aria-hidden="true" />
      </button>
    </nav>
  );
}

export function QuantityStepper({
  value,
  onChange,
  min = 1,
  max,
  label = 'تعداد',
  size = 'md',
}: {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  label?: string;
  size?: 'sm' | 'md';
}) {
  const canDecrease = value > min;
  const canIncrease = max === undefined || value < max;
  const btnSize = size === 'sm' ? 'h-7 w-7' : 'h-8 w-8';
  return (
    <div
      className="inline-flex items-center rounded-full border border-white/70 bg-white/55 p-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] backdrop-blur-xl"
      role="group"
      aria-label={label}
    >
      <button
        type="button"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={!canDecrease}
        className={cn(
          'inline-flex items-center justify-center rounded-full text-navy transition-colors hover:bg-white/85 disabled:cursor-not-allowed disabled:opacity-30',
          btnSize,
        )}
        aria-label="کاهش تعداد"
      >
        <span className="text-lg leading-none" aria-hidden="true">−</span>
      </button>
      <span className={cn('min-w-8 select-none text-center text-[13px] font-bold text-navy', size === 'sm' ? 'px-1' : 'px-1.5')} aria-live="polite">
        {formatNumber(value)}
      </span>
      <button
        type="button"
        onClick={() => onChange(Math.min(max ?? Number.POSITIVE_INFINITY, value + 1))}
        disabled={!canIncrease}
        className={cn(
          'inline-flex items-center justify-center rounded-full text-navy transition-colors hover:bg-white/85 disabled:cursor-not-allowed disabled:opacity-30',
          btnSize,
        )}
        aria-label="افزایش تعداد"
      >
        <span className="text-lg leading-none" aria-hidden="true">+</span>
      </button>
    </div>
  );
}
