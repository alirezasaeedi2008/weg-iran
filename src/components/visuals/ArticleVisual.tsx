import type { LucideIcon } from 'lucide-react';
import {
  Cable,
  Gauge,
  ListChecks,
  ShieldCheck,
  SlidersHorizontal,
  Wrench,
} from 'lucide-react';
import type { ArticleIconKey } from '../../types';
import { cn } from '../../lib/cn';

export const ARTICLE_ICON_OPTIONS: { key: ArticleIconKey; label: string }[] = [
  { key: 'selection', label: 'انتخاب محصول (چک‌لیست)' },
  { key: 'efficiency', label: 'بهره‌وری انرژی (گیج)' },
  { key: 'drive', label: 'درایو و کنترل (تنظیمات)' },
  { key: 'maintenance', label: 'نگهداری (آچار)' },
  { key: 'protection', label: 'ایمنی و استاندارد (سپر)' },
  { key: 'wiring', label: 'سیم‌کشی و اتصال (کابل)' },
];

const ICONS: Record<ArticleIconKey, LucideIcon> = {
  selection: ListChecks,
  efficiency: Gauge,
  drive: SlidersHorizontal,
  maintenance: Wrench,
  protection: ShieldCheck,
  wiring: Cable,
};

const TONES: Record<ArticleIconKey, { bg: string; icon: string; orb: string }> = {
  selection: { bg: 'from-[#E8EFF8] via-[#DDE8F4] to-[#CADAEC]', icon: 'text-navy', orb: 'bg-white/55' },
  efficiency: { bg: 'from-[#E2F1ED] via-[#D4E8E3] to-[#C0DCD5]', icon: 'text-[#1F5A52]', orb: 'bg-[#F4FBF8]/70' },
  drive: { bg: 'from-[#EAEBF8] via-[#DEE1F3] to-[#CBD1EB]', icon: 'text-[#35407C]', orb: 'bg-white/50' },
  maintenance: { bg: 'from-[#F6EEE5] via-[#F0E3D3] to-[#E5D0B7]', icon: 'text-[#7A4E22]', orb: 'bg-[#FFF9F1]/70' },
  protection: { bg: 'from-[#EFEBF7] via-[#E5DEF1] to-[#D4C9E7]', icon: 'text-[#523A78]', orb: 'bg-white/50' },
  wiring: { bg: 'from-[#E7F1EC] via-[#DBEAE3] to-[#C7DFD3]', icon: 'text-[#225745]', orb: 'bg-[#F5FBF8]/70' },
};

export function ArticleVisual({
  icon,
  image,
  className,
}: {
  icon: ArticleIconKey;
  image?: string;
  category?: string;
  readTime?: number;
  className?: string;
}) {
  if (image) {
    return (
      <div className={cn('relative isolate overflow-hidden bg-[#E8EFF8]', className)}>
        <img src={image} alt="" className="h-full w-full object-cover" loading="lazy" />
      </div>
    );
  }
  const Icon = ICONS[icon] ?? ListChecks;
  const tone = TONES[icon] ?? TONES.selection;
  return (
    <div className={cn('relative isolate overflow-hidden bg-gradient-to-br', tone.bg, className)} aria-hidden="true">
      <div className={cn('absolute -right-8 -top-10 h-36 w-36 rounded-full blur-2xl', tone.orb)} />
      <div className={cn('absolute -bottom-14 -left-10 h-40 w-40 rounded-full blur-3xl opacity-70', tone.orb)} />
      <div className="absolute left-[18%] top-[18%] h-28 w-28 rounded-full border border-white/55" />
      <div className="absolute left-[18%] top-[18%] h-28 w-28 translate-x-[14px] translate-y-[14px] rounded-full border border-white/35" />
      <div className={cn('absolute bottom-4 right-4 flex h-11 w-11 items-center justify-center rounded-2xl border border-white/70 bg-white/55 shadow-card backdrop-blur-xl', tone.icon)}>
        <Icon className="h-5 w-5" strokeWidth={1.7} />
      </div>
      <div className="absolute left-4 top-4 h-1.5 w-1.5 rounded-full bg-white/80" />
    </div>
  );
}
