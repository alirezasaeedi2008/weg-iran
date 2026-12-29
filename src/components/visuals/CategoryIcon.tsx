import type { LucideIcon } from 'lucide-react';
import { CircleStop, Cog, Plug, ShieldAlert, Zap } from 'lucide-react';
import type { CategoryIconKey } from '../../types';

export const CATEGORY_ICON_OPTIONS: { key: CategoryIconKey; label: string }[] = [
  { key: 'threePhase', label: 'موتور سه فاز (صاعقه)' },
  { key: 'singlePhase', label: 'موتور تک فاز (دوشاخه)' },
  { key: 'explosionProof', label: 'ضد انفجار (سپر)' },
  { key: 'brakeMotor', label: 'ترمزدار (توقف)' },
  { key: 'gearbox', label: 'گیربکس (چرخ‌دنده)' },
];

const ICONS: Record<CategoryIconKey, LucideIcon> = {
  threePhase: Zap,
  singlePhase: Plug,
  explosionProof: ShieldAlert,
  brakeMotor: CircleStop,
  gearbox: Cog,
};

export function CategoryIcon({
  icon,
  className = 'h-5 w-5',
  strokeWidth = 1.8,
}: {
  icon: CategoryIconKey;
  className?: string;
  strokeWidth?: number;
}) {
  const Icon = ICONS[icon] ?? Cog;
  return <Icon className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
}
