import { cn } from '../../lib/cn';

export function BrandMark({
  englishName,
  color = '#14283F',
  size = 'md',
  className,
}: {
  englishName: string;
  color?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}) {
  const sizeClass = size === 'lg' ? 'text-2xl' : size === 'sm' ? 'text-[12px]' : 'text-[16px]';
  return (
    <span className={cn('inline-flex items-center gap-2', className)} dir="ltr">
      <span className="h-1.5 w-1.5 shrink-0 rounded-full opacity-80" style={{ backgroundColor: color }} aria-hidden="true" />
      <span className={cn('font-extrabold leading-none tracking-tight', sizeClass)} style={{ color }}>
        {englishName}
      </span>
    </span>
  );
}
