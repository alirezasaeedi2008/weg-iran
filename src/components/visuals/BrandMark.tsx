import { cn } from '../../lib/cn';

export function BrandMark({
  englishName,
  color = '#14283F',
  logo,
  size = 'md',
  className,
}: {
  englishName: string;
  color?: string;
  logo?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}) {
  const sizeClass = size === 'lg' ? 'text-2xl' : size === 'sm' ? 'text-[12px]' : 'text-[16px]';
  if (logo) {
    const logoHeight = size === 'lg' ? 'h-10 max-w-[150px]' : size === 'sm' ? 'h-6 max-w-[90px]' : 'h-8 max-w-[120px]';
    return (
      <span className={cn('inline-flex items-center', className)} dir="ltr">
        <img src={logo} alt={englishName} className={cn('w-auto object-contain', logoHeight)} loading="lazy" />
      </span>
    );
  }
  return (
    <span className={cn('inline-flex items-center gap-2', className)} dir="ltr">
      <span className="h-1.5 w-1.5 shrink-0 rounded-full opacity-80" style={{ backgroundColor: color }} aria-hidden="true" />
      <span className={cn('font-extrabold leading-none tracking-tight', sizeClass)} style={{ color }}>
        {englishName}
      </span>
    </span>
  );
}
