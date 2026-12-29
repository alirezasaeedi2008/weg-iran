import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '../../lib/cn';

export function AdminPageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div className="min-w-0">
        <h2 className="text-[21px] font-black leading-[1.6] text-navy sm:text-[25px]">{title}</h2>
        {description ? <p className="mt-1.5 max-w-3xl text-[12.5px] leading-7 text-muted">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}

const metricTones = {
  navy: 'bg-white/65 text-navy',
  accent: 'bg-accent/15 text-accent-700',
  success: 'bg-success-50 text-success-700',
  warning: 'bg-warning-50 text-warning-700',
  danger: 'bg-danger-50 text-danger-600',
  info: 'bg-info-50 text-info-700',
} as const;

export type MetricTone = keyof typeof metricTones;

export function MetricCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = 'navy',
  badge,
}: {
  label: string;
  value: string;
  hint?: string;
  icon: LucideIcon;
  tone?: MetricTone;
  badge?: ReactNode;
}) {
  return (
    <div className="card p-4 sm:p-[18px]">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11.5px] font-medium leading-5 text-muted">{label}</p>
          <p className="mt-2 break-words text-[21px] font-black leading-8 text-navy sm:text-[23px]">{value}</p>
        </div>
        <span className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl', metricTones[tone])}>
          <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
        </span>
      </div>
      <div className="mt-2.5 flex flex-wrap items-center gap-2">
        {badge}
        {hint ? <p className="text-[10.5px] leading-5 text-muted">{hint}</p> : null}
      </div>
    </div>
  );
}
