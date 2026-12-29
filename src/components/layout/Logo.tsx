import { Link } from 'react-router-dom';
import { cn } from '../../lib/cn';

export function Logo({ variant = 'dark', className }: { variant?: 'dark' | 'light'; className?: string }) {
  return (
    <Link
      to="/"
      className={cn('group inline-flex items-center gap-2.5 rounded-2xl focus-visible:ring-2 focus-visible:ring-accent/60 focus-visible:ring-offset-2', className)}
      aria-label="WEG Iran — صفحه اصلی"
    >
      <span
        className={cn(
          'relative flex h-10 w-10 shrink-0 items-center justify-center rounded-[14px] transition-transform duration-500 ease-apple group-hover:scale-[1.04]',
          variant === 'light'
            ? 'bg-white/10 ring-1 ring-white/20'
            : 'bg-navy shadow-[0_10px_24px_-12px_rgba(20,40,63,0.7),inset_0_1px_0_rgba(255,255,255,0.16)]',
        )}
      >
        <svg viewBox="0 0 40 40" className="h-8 w-8" aria-hidden="true">
          <circle
            cx="20"
            cy="20"
            r="9.5"
            fill="none"
            stroke="#F28C28"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeDasharray="44 16"
            transform="rotate(-48 20 20)"
          />
          <circle cx="20" cy="20" r="2.6" fill="#ffffff" />
          <circle cx="31" cy="20" r="1.6" fill="#F28C28" />
        </svg>
      </span>
      <span className="flex flex-col">
        <span className={cn('text-[18px] font-black leading-tight', variant === 'light' ? 'text-white' : 'text-navy')}>
          WEG Iran
        </span>
        <span className={cn('mt-0.5 text-[10px] font-medium leading-tight', variant === 'light' ? 'text-white/55' : 'text-muted')}>
          الکتروموتور صنعتی
        </span>
      </span>
    </Link>
  );
}
