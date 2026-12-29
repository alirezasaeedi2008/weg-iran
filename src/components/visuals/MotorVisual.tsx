import { useId } from 'react';
import { cn } from '../../lib/cn';
import type { CategoryIconKey } from '../../types';

type MotorVariant = 'three' | 'single' | 'explosion' | 'brake' | 'gearbox';
type MotorView = 'main' | 'side' | 'nameplate';

interface Palette {
  light: string;
  base: string;
  dark: string;
  deep: string;
  fin: string;
}

const PALETTES: Record<string, Palette> = {
  siemens: { light: '#55BFC4', base: '#1B8E97', dark: '#11636B', deep: '#0B4650', fin: '#0D525B' },
  abb: { light: '#E3887D', base: '#C34D42', dark: '#91352C', deep: '#6B241D', fin: '#7A2B23' },
  weg: { light: '#66A4D2', base: '#2E6F9F', dark: '#1D4B6D', deep: '#143852', fin: '#18415F' },
  motogen: { light: '#78B098', base: '#3E7F66', dark: '#2A5948', deep: '#1D4033', fin: '#234B3C' },
  'brook-crompton': { light: '#95A2B2', base: '#5D6C80', dark: '#3F4B5C', deep: '#2E3847', fin: '#343F4E' },
  default: { light: '#648DB6', base: '#315A83', dark: '#203F60', deep: '#14283F', fin: '#1B3854' },
};

const GRAPHITE: Palette = {
  light: '#929DA9',
  base: '#5A6673',
  dark: '#3C4652',
  deep: '#252D37',
  fin: '#2C3540',
};

function resolveVariant(categorySlug?: string, categoryIcon?: CategoryIconKey): MotorVariant {
  const key = categorySlug || categoryIcon || '';
  if (key === 'single-phase' || key === 'singlePhase') return 'single';
  if (key === 'explosion-proof' || key === 'explosionProof') return 'explosion';
  if (key === 'brake-motor' || key === 'brakeMotor') return 'brake';
  if (key === 'gearbox') return 'gearbox';
  return 'three';
}

export interface MotorVisualProps {
  categorySlug?: string;
  categoryIcon?: CategoryIconKey;
  brandSlug?: string;
  view?: MotorView;
  model?: string;
  sku?: string;
  brandName?: string;
  powerKw?: number;
  powerHp?: number;
  rpm?: number;
  voltage?: number;
  phase?: 'single' | 'three';
  ipRating?: string;
  efficiencyClass?: string;
  mounting?: string;
  className?: string;
  title?: string;
}

export function MotorVisual({
  categorySlug,
  categoryIcon,
  brandSlug = 'default',
  view = 'main',
  model = 'WI-SERIES',
  sku = 'WI-0000',
  brandName = 'WEG IRAN',
  powerKw,
  powerHp,
  rpm,
  voltage,
  phase,
  ipRating,
  efficiencyClass,
  mounting,
  className,
  title,
}: MotorVisualProps) {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, '');
  const variant = resolveVariant(categorySlug, categoryIcon);
  const brandPalette = PALETTES[brandSlug] ?? PALETTES.default;
  const palette = variant === 'explosion' ? GRAPHITE : brandPalette;
  const accent = brandPalette.base;
  const label = title ?? `تصویر نمایشی ${brandName} ${model}`;

  if (view === 'side') {
    return (
      <svg
        viewBox="0 0 640 480"
        className={cn('h-full w-full', className)}
        role="img"
        aria-label={`نقشه ابعادی شماتیک ${label}`}
        preserveAspectRatio="xMidYMid meet"
      >
        <title>{`نقشه ابعادی شماتیک (نمایشی) — ${model}`}</title>
        <SideView uid={uid} variant={variant} model={model} accent={accent} />
      </svg>
    );
  }

  if (view === 'nameplate') {
    return (
      <svg
        viewBox="0 0 640 480"
        className={cn('h-full w-full', className)}
        role="img"
        aria-label={`پلاک مشخصات نمایشی ${label}`}
        preserveAspectRatio="xMidYMid meet"
      >
        <title>{`پلاک مشخصات نمایشی — ${model}`}</title>
        <NameplateView
          uid={uid}
          model={model}
          sku={sku}
          brandName={brandName}
          powerKw={powerKw}
          powerHp={powerHp}
          rpm={rpm}
          voltage={voltage}
          phase={phase}
          ipRating={ipRating}
          efficiencyClass={efficiencyClass}
          mounting={mounting}
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 640 480"
      className={cn('h-full w-full', className)}
      role="img"
      aria-label={label}
      preserveAspectRatio="xMidYMid meet"
    >
      <title>{label}</title>
      <MotorDefs uid={uid} palette={palette} />
      <ellipse cx="320" cy="412" rx="228" ry="24" fill="#0C1B2C" opacity="0.16" filter={`url(#blur-${uid})`} />
      {variant === 'gearbox' ? (
        <GearboxMotor uid={uid} palette={palette} accent={accent} model={model} brandName={brandName} />
      ) : (
        <StandardMotor
          uid={uid}
          palette={palette}
          accent={accent}
          variant={variant}
          model={model}
          brandName={brandName}
        />
      )}
    </svg>
  );
}

function MotorDefs({ uid, palette }: { uid: string; palette: Palette }) {
  return (
    <defs>
      <linearGradient id={`body-${uid}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={palette.light} />
        <stop offset="0.22" stopColor={palette.base} />
        <stop offset="0.72" stopColor={palette.dark} />
        <stop offset="1" stopColor={palette.deep} />
      </linearGradient>
      <linearGradient id={`cowl-${uid}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={palette.base} />
        <stop offset="0.5" stopColor={palette.dark} />
        <stop offset="1" stopColor={palette.deep} />
      </linearGradient>
      <linearGradient id={`box-${uid}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={palette.dark} />
        <stop offset="1" stopColor={palette.deep} />
      </linearGradient>
      <linearGradient id={`cap-${uid}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#9AA7B5" />
        <stop offset="0.45" stopColor="#667482" />
        <stop offset="1" stopColor="#3A4654" />
      </linearGradient>
      <linearGradient id={`steel-${uid}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#F3F6F8" />
        <stop offset="0.28" stopColor="#CBD4DD" />
        <stop offset="0.55" stopColor="#8D9AA8" />
        <stop offset="0.8" stopColor="#DCE2E8" />
        <stop offset="1" stopColor="#6E7C8B" />
      </linearGradient>
      <linearGradient id={`steelDark-${uid}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#5D6A78" />
        <stop offset="1" stopColor="#2A3542" />
      </linearGradient>
      <linearGradient id={`gear-${uid}`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#7A8795" />
        <stop offset="0.45" stopColor="#4C5968" />
        <stop offset="1" stopColor="#2D3845" />
      </linearGradient>
      <linearGradient id={`plate-${uid}`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#F4F6F8" />
        <stop offset="0.35" stopColor="#CDD6DF" />
        <stop offset="0.68" stopColor="#AAB6C2" />
        <stop offset="1" stopColor="#E1E7EC" />
      </linearGradient>
      <filter id={`blur-${uid}`} x="-30%" y="-80%" width="160%" height="260%">
        <feGaussianBlur stdDeviation="11" />
      </filter>
      <clipPath id={`bodyclip-${uid}`}>
        <rect x="194" y="150" width="248" height="188" rx="44" />
      </clipPath>
      <clipPath id={`grille-${uid}`}>
        <rect x="488" y="182" width="58" height="124" rx="26" />
      </clipPath>
    </defs>
  );
}

function FinLines({
  uid,
  palette,
  x1,
  x2,
  yStart,
  yEnd,
  step,
  width = 5,
}: {
  uid: string;
  palette: Palette;
  x1: number;
  x2: number;
  yStart: number;
  yEnd: number;
  step: number;
  width?: number;
}) {
  const lines: number[] = [];
  for (let y = yStart; y <= yEnd; y += step) lines.push(y);
  return (
    <g clipPath={`url(#bodyclip-${uid})`}>
      {lines.map((y) => (
        <g key={y}>
          <line
            x1={x1}
            x2={x2}
            y1={y}
            y2={y}
            stroke={y > 154 && y < 328 ? palette.fin : palette.deep}
            strokeWidth={width}
            strokeLinecap="round"
            opacity="0.5"
          />
          <line
            x1={x1}
            x2={x2}
            y1={y - width / 2 - 0.8}
            y2={y - width / 2 - 0.8}
            stroke="#ffffff"
            strokeWidth="1.4"
            strokeLinecap="round"
            opacity="0.16"
          />
        </g>
      ))}
    </g>
  );
}

function Bolts({ points, r = 3.4 }: { points: [number, number][]; r?: number }) {
  return (
    <>
      {points.map(([cx, cy]) => (
        <g key={`${cx}-${cy}`}>
          <circle cx={cx} cy={cy} r={r} fill="#D3DBE3" stroke="#33404D" strokeWidth="1.2" />
          <circle cx={cx} cy={cy} r={r * 0.38} fill="#5B6877" />
        </g>
      ))}
    </>
  );
}

function MainNameplate({ uid, model, brandName }: { uid: string; model: string; brandName: string }) {
  const safeModel = model.length > 13 ? `${model.slice(0, 12)}…` : model;
  return (
    <g>
      <rect x="314" y="222" width="94" height="60" rx="6" fill={`url(#plate-${uid})`} stroke="#6C7987" strokeWidth="1.6" />
      <rect x="318" y="226" width="86" height="52" rx="3" fill="none" stroke="#7D8996" strokeWidth="0.8" opacity="0.75" />
      <Bolts points={[[321, 229], [401, 229], [321, 275], [401, 275]]} r={2.4} />
      <text
        x="361"
        y="243"
        textAnchor="middle"
        fontFamily="ui-monospace, Menlo, monospace"
        fontSize="8.8"
        fontWeight="700"
        fill="#1F2D3C"
      >
        {safeModel}
      </text>
      <text
        x="361"
        y="254"
        textAnchor="middle"
        fontFamily="Vazirmatn, sans-serif"
        fontSize="6.6"
        fill="#41505F"
      >
        {brandName.slice(0, 18)}
      </text>
      <line x1="331" y1="260" x2="391" y2="260" stroke="#75828F" strokeWidth="0.8" />
      <text
        x="361"
        y="271"
        textAnchor="middle"
        fontFamily="ui-monospace, Menlo, monospace"
        fontSize="6.4"
        fill="#7A4A16"
        fontWeight="700"
        letterSpacing="0.8"
      >
        DEMO DATA
      </text>
      <g fill="#24303E">
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
          <rect key={i} x={330 + i * 6.2} y="275.5" width={i % 3 === 0 ? 2.4 : 1.2} height="7" />
        ))}
      </g>
    </g>
  );
}

function StandardMotor({
  uid,
  palette,
  accent,
  variant,
  model,
  brandName,
}: {
  uid: string;
  palette: Palette;
  accent: string;
  variant: Exclude<MotorVariant, 'gearbox'>;
  model: string;
  brandName: string;
}) {
  const isExplosion = variant === 'explosion';
  const isBrake = variant === 'brake';
  const isSingle = variant === 'single';
  const box = isExplosion
    ? { x: 278, y: 86, w: 116, h: 78 }
    : isSingle
      ? { x: 270, y: 104, w: 90, h: 58 }
      : { x: 288, y: 98, w: 96, h: 64 };
  const g = (name: string) => `url(#${name}-${uid})`;
  const grilleLines: number[] = [];
  for (let y = 192; y <= 298; y += 9) grilleLines.push(y);

  return (
    <g>
      {/* پایه و پیچ‌های نصب */}
      <rect x="232" y="338" width="236" height="24" rx="8" fill={g('steelDark')} />
      <rect x="256" y="320" width="30" height="24" rx="5" fill={g('steelDark')} />
      <rect x="414" y="320" width="30" height="24" rx="5" fill={g('steelDark')} />
      <line x1="242" x2="458" y1="342" y2="342" stroke="#ffffff" strokeWidth="1.6" opacity="0.16" />
      <ellipse cx="270" cy="351" rx="6.5" ry="4.6" fill="#131E2B" />
      <ellipse cx="430" cy="351" rx="6.5" ry="4.6" fill="#131E2B" />

      {/* شفت خروجی */}
      <rect x="52" y="232" width="140" height="30" rx="5" fill={g('steel')} stroke="#5D6B79" strokeWidth="1.2" />
      <rect x="68" y="238.5" width="48" height="7" rx="3.5" fill="#465463" />
      <line x1="60" x2="174" y1="237" y2="237" stroke="#ffffff" strokeWidth="2" opacity="0.55" strokeLinecap="round" />
      <rect x="160" y="228" width="14" height="38" rx="4" fill={g('cap')} />

      {/* بدنه اصلی */}
      <rect x="194" y="150" width="248" height="188" rx="44" fill={g('body')} />
      <FinLines uid={uid} palette={palette} x1={214} x2={424} yStart={166} yEnd={322} step={isExplosion ? 14 : 15} width={isExplosion ? 6.5 : 5} />
      <rect x="220" y="158" width="196" height="13" rx="6.5" fill="#ffffff" opacity="0.15" />
      <rect x="194" y="150" width="248" height="188" rx="44" fill="none" stroke="#0B1A2B" strokeOpacity="0.25" strokeWidth="1.4" />

      {/* سپر انتهایی سمت شفت */}
      <rect x="172" y="158" width="48" height="172" rx="22" fill={g('cap')} />
      <rect x="180" y="168" width="9" height="40" rx="4.5" fill="#ffffff" opacity="0.18" />
      <Bolts points={[[196, 182], [196, 306]]} />

      {/* حلقه تقویت ضد انفجار */}
      {isExplosion && (
        <>
          <rect x="206" y="150" width="13" height="188" fill={palette.deep} />
          <rect x="208" y="160" width="3" height="168" fill="#F28C28" opacity="0.95" />
          <rect x="418" y="150" width="12" height="188" fill={palette.deep} />
          <rect x="422" y="160" width="2.5" height="168" fill="#F28C28" opacity="0.8" />
          <rect x="386" y="188" width="38" height="24" rx="5" fill="#F28C28" />
          <text x="405" y="205" textAnchor="middle" fontFamily="ui-monospace, Menlo, monospace" fontSize="15" fontWeight="800" fill="#14283F">
            Ex
          </text>
        </>
      )}

      {/* حلقه اتصال و چشمک بلندکننده */}
      <rect x="252" y="142" width="22" height="12" rx="4" fill={palette.deep} />
      <circle cx="263" cy="132" r="14" fill="none" stroke={palette.dark} strokeWidth="7.5" />
      <circle cx="263" cy="132" r="14" fill="none" stroke="#ffffff" strokeWidth="1.2" opacity="0.18" />
      {isExplosion && (
        <>
          <rect x="448" y="142" width="22" height="12" rx="4" fill={palette.deep} />
          <circle cx="459" cy="132" r="13" fill="none" stroke={palette.dark} strokeWidth="7" />
        </>
      )}

      {/* خازن راه‌انداز برای تک فاز */}
      {isSingle && (
        <g>
          <rect x="388" y="112" width="32" height="48" rx="11" fill={g('steel')} stroke="#5E6C7A" strokeWidth="1.2" />
          <ellipse cx="404" cy="116" rx="12" ry="5" fill="#DCE3E9" stroke="#6B7987" strokeWidth="1" />
          <line x1="393" x2="415" y1="128" y2="128" stroke="#6C7A88" strokeWidth="1.2" />
          <line x1="393" x2="415" y1="146" y2="146" stroke="#6C7A88" strokeWidth="1.2" />
        </g>
      )}

      {/* جعبه اتصال */}
      <rect x={box.x - (isExplosion ? 6 : 0)} y={box.y + box.h - (isExplosion ? 14 : 0)} width={box.w + (isExplosion ? 12 : 0)} height={isExplosion ? 18 : 8} rx="4" fill={palette.deep} />
      <rect x={box.x} y={box.y} width={box.w} height={box.h} rx="10" fill={g('box')} stroke={palette.deep} strokeWidth="1.6" />
      <rect x={box.x + 6} y={box.y + 6} width={box.w - 12} height={box.h - 26} rx="6" fill="#ffffff" opacity="0.07" />
      <line x1={box.x + 6} x2={box.x + box.w - 6} y1={box.y + box.h - 16} y2={box.y + box.h - 16} stroke="#ffffff" strokeWidth="1.2" opacity="0.16" />
      <Bolts
        points={
          isExplosion
            ? [
                [box.x + 10, box.y + 11],
                [box.x + box.w - 10, box.y + 11],
                [box.x + 10, box.y + box.h - 11],
                [box.x + box.w - 10, box.y + box.h - 11],
                [box.x + box.w / 2, box.y + 11],
                [box.x + box.w / 2, box.y + box.h - 11],
              ]
            : [
                [box.x + 9, box.y + 9],
                [box.x + box.w - 9, box.y + 9],
                [box.x + 9, box.y + box.h - 9],
                [box.x + box.w - 9, box.y + box.h - 9],
              ]
        }
        r={isExplosion ? 3.1 : 2.6}
      />
      <rect x={box.x + box.w - 8} y={box.y + 20} width="19" height="19" rx="4" fill={g('steelDark')} />
      <line x1={box.x + box.w + 1} x2={box.x + box.w + 1} y1={box.y + 23} y2={box.y + 36} stroke="#AEB9C5" strokeWidth="1.4" opacity="0.6" />
      <line x1={box.x + box.w + 5} x2={box.x + box.w + 5} y1={box.y + 23} y2={box.y + 36} stroke="#AEB9C5" strokeWidth="1.4" opacity="0.45" />
      <line x1={box.x + box.w + 9} x2={box.x + box.w + 9} y1={box.y + 23} y2={box.y + 36} stroke="#AEB9C5" strokeWidth="1.4" opacity="0.3" />

      {/* پلاک مشخصات روی بدنه */}
      <MainNameplate uid={uid} model={model} brandName={brandName} />

      {/* کاور فن یا مجموعه ترمز */}
      {isBrake ? (
        <g>
          <rect x="428" y="140" width="140" height="208" rx="28" fill={g('cowl')} stroke={palette.deep} strokeWidth="1.6" />
          <rect x="444" y="140" width="11" height="208" fill="#F28C28" />
          <line x1="462" x2="462" y1="146" y2="342" stroke={palette.deep} strokeWidth="2.4" opacity="0.55" />
          <rect x="466" y="156" width="78" height="10" rx="5" fill="#ffffff" opacity="0.12" />
          <rect x="548" y="168" width="28" height="152" rx="12" fill={g('cap')} />
          <Bolts points={[[522, 180], [522, 308], [496, 244], [548, 244]]} r={4.2} />
          <text x="510" y="286" textAnchor="middle" fontFamily="ui-monospace, Menlo, monospace" fontSize="10" fontWeight="700" letterSpacing="1.8" fill="#ffffff" opacity="0.5">
            BRAKE
          </text>
          <circle cx="462" cy="140" r="6" fill={g('steelDark')} />
          <path d="M508 140 C512 106 552 108 584 92" fill="none" stroke="#22303F" strokeWidth="8" strokeLinecap="round" />
          <path d="M508 140 C512 106 552 108 584 92" fill="none" stroke="#6B7987" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
        </g>
      ) : (
        <g>
          <rect x="432" y="150" width="138" height="188" rx="48" fill={g('cowl')} stroke={palette.deep} strokeWidth="1.6" />
          <rect x="438" y="150" width="7" height="188" fill={accent} opacity={isExplosion ? 0.95 : 0.65} />
          <path d="M458 154 C442 200 442 290 458 334" fill="none" stroke="#ffffff" strokeWidth="3" opacity="0.13" />
          <rect x="488" y="182" width="58" height="124" rx="26" fill={palette.deep} opacity="0.94" />
          <g clipPath={`url(#grille-${uid})`}>
            {grilleLines.map((y) => (
              <line key={y} x1="488" x2="546" y1={y} y2={y} stroke={palette.light} strokeWidth="2.4" opacity="0.4" strokeLinecap="round" />
            ))}
            <line x1="517" x2="517" y1="182" y2="306" stroke={palette.deep} strokeWidth="7" />
          </g>
          <circle cx="517" cy="244" r="10" fill={g('steelDark')} />
          <path d="M560 156 C576 200 576 288 560 332" fill="none" stroke="#ffffff" strokeWidth="4" opacity="0.1" />
          <text x="473" y="304" textAnchor="middle" fontFamily="ui-monospace, Menlo, monospace" fontSize="9" fontWeight="700" letterSpacing="1" fill="#ffffff" opacity="0.45">
            {isSingle ? '1~' : '3~'}
          </text>
        </g>
      )}
    </g>
  );
}

function GearboxMotor({
  uid,
  palette,
  accent,
  model,
  brandName,
}: {
  uid: string;
  palette: Palette;
  accent: string;
  model: string;
  brandName: string;
}) {
  const g = (name: string) => `url(#${name}-${uid})`;
  const grilleLines: number[] = [];
  for (let y = 198; y <= 294; y += 9) grilleLines.push(y);
  const coverBolts = [0, 60, 120, 180, 240, 300].map((deg) => {
    const rad = (deg * Math.PI) / 180;
    return [192 + Math.cos(rad) * 35, 244 + Math.sin(rad) * 35] as [number, number];
  });

  return (
    <g>
      {/* شفت خروجی گیربکس */}
      <rect x="34" y="232" width="96" height="30" rx="5" fill={g('steel')} stroke="#5D6B79" strokeWidth="1.2" />
      <rect x="48" y="238.5" width="38" height="7" rx="3.5" fill="#465463" />
      <line x1="42" x2="118" y1="237" y2="237" stroke="#ffffff" strokeWidth="2" opacity="0.55" strokeLinecap="round" />
      <rect x="104" y="218" width="18" height="58" rx="6" fill={g('cap')} />

      {/* پوسته گیربکس */}
      <rect x="116" y="168" width="164" height="164" rx="26" fill={g('gear')} stroke="#1D2732" strokeWidth="1.6" />
      <rect x="126" y="176" width="140" height="10" rx="5" fill="#ffffff" opacity="0.13" />
      <circle cx="190" cy="244" r="47" fill={g('cap')} stroke="#2A3542" strokeWidth="1.6" />
      <circle cx="190" cy="244" r="38" fill="none" stroke="#ffffff" strokeWidth="1.4" opacity="0.16" />
      <circle cx="190" cy="244" r="21" fill={g('gear')} stroke="#26313E" strokeWidth="1.4" />
      <circle cx="190" cy="244" r="10" fill={g('steel')} stroke="#4C5967" strokeWidth="1.2" />
      <Bolts points={coverBolts} r={4} />
      <rect x="174" y="148" width="34" height="22" rx="5" fill={g('steelDark')} />
      <rect x="138" y="318" width="122" height="24" rx="7" fill={g('steelDark')} />
      <ellipse cx="156" cy="332" rx="6" ry="4.4" fill="#131E2B" />
      <ellipse cx="242" cy="332" rx="6" ry="4.4" fill="#131E2B" />
      <text x="190" y="308" textAnchor="middle" fontFamily="ui-monospace, Menlo, monospace" fontSize="8.6" fontWeight="700" letterSpacing="1.6" fill="#ffffff" opacity="0.5">
        GEARBOX
      </text>

      {/* بدنه موتور متصل به گیربکس */}
      <rect x="268" y="158" width="194" height="174" rx="40" fill={g('body')} />
      <g clipPath={`url(#bodyclip-${uid})`}>
        {Array.from({ length: 10 }, (_, i) => 174 + i * 15).map((y) => (
          <g key={y}>
            <line x1="282" x2="444" y1={y} y2={y} stroke={palette.fin} strokeWidth="5" strokeLinecap="round" opacity="0.5" />
            <line x1="282" x2="444" y1={y - 3.2} y2={y - 3.2} stroke="#ffffff" strokeWidth="1.3" strokeLinecap="round" opacity="0.15" />
          </g>
        ))}
      </g>
      <rect x="286" y="166" width="158" height="12" rx="6" fill="#ffffff" opacity="0.15" />
      <rect x="254" y="168" width="22" height="154" rx="9" fill={g('cap')} />
      <Bolts points={[[265, 184], [265, 306]]} r={3.2} />
      <rect x="316" y="136" width="20" height="12" rx="4" fill={palette.deep} />
      <circle cx="326" cy="128" r="12.5" fill="none" stroke={palette.dark} strokeWidth="7" />

      {/* جعبه اتصال */}
      <rect x="312" y="104" width="94" height="58" rx="10" fill={g('box')} stroke={palette.deep} strokeWidth="1.6" />
      <line x1="318" x2="400" y1="146" y2="146" stroke="#ffffff" strokeWidth="1.2" opacity="0.16" />
      <Bolts points={[[321, 113], [397, 113], [321, 153], [397, 153]]} r={2.6} />
      <rect x="398" y="122" width="18" height="18" rx="4" fill={g('steelDark')} />
      <rect x="354" y="216" width="80" height="52" rx="6" fill={g('plate')} stroke="#6C7987" strokeWidth="1.5" />
      <text x="394" y="236" textAnchor="middle" fontFamily="ui-monospace, Menlo, monospace" fontSize="8" fontWeight="700" fill="#1F2D3C">
        {model.length > 12 ? `${model.slice(0, 11)}…` : model}
      </text>
      <text x="394" y="248" textAnchor="middle" fontFamily="Vazirmatn, sans-serif" fontSize="6.2" fill="#41505F">
        {brandName.slice(0, 16)}
      </text>
      <text x="394" y="260" textAnchor="middle" fontFamily="ui-monospace, Menlo, monospace" fontSize="6" fontWeight="700" fill="#7A4A16">
        DEMO DATA
      </text>

      {/* کاور فن */}
      <rect x="448" y="158" width="124" height="174" rx="44" fill={g('cowl')} stroke={palette.deep} strokeWidth="1.6" />
      <rect x="453" y="158" width="7" height="174" fill={accent} opacity="0.65" />
      <rect x="492" y="188" width="48" height="114" rx="22" fill={palette.deep} opacity="0.94" />
      <g>
        {grilleLines.map((y) => (
          <line key={y} x1="494" x2="538" y1={y} y2={y} stroke={palette.light} strokeWidth="2.2" opacity="0.38" strokeLinecap="round" />
        ))}
        <line x1="516" x2="516" y1="190" y2="300" stroke={palette.deep} strokeWidth="6" />
      </g>
      <circle cx="516" cy="244" r="9" fill={g('steelDark')} />
      <rect x="302" y="330" width="122" height="16" rx="6" fill={g('steelDark')} />
      <line x1="250" x2="300" y1="332" y2="332" stroke="#2A3542" strokeWidth="12" opacity="0.85" />
    </g>
  );
}

function SideView({ uid, variant, model, accent }: { uid: string; variant: MotorVariant; model: string; accent: string }) {
  const navy = '#14283F';
  const muted = '#6F7C8B';
  const isGearbox = variant === 'gearbox';
  return (
    <g>
      <defs>
        <pattern id={`grid-${uid}`} width="32" height="32" patternUnits="userSpaceOnUse">
          <path d="M 32 0 L 0 0 0 32" fill="none" stroke="#D5DFEA" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="640" height="480" rx="24" fill="#EEF3F8" />
      <rect width="640" height="480" rx="24" fill={`url(#grid-${uid})`} />
      <text x="600" y="46" textAnchor="end" fontFamily="Vazirmatn, sans-serif" fontSize="16" fontWeight="700" fill={navy}>
        نقشه ابعادی شماتیک (نمایشی)
      </text>
      <text x="600" y="68" textAnchor="end" fontFamily="ui-monospace, Menlo, monospace" fontSize="11" fill={muted}>
        {isGearbox ? 'GEARMOTOR' : 'IEC MOTOR'} · {model}
      </text>

      {/* خط مرکز */}
      <line x1="40" x2="600" y1="244" y2="244" stroke="#8A98A8" strokeWidth="1.2" strokeDasharray="16 6 3 6" />
      {/* خط زمین */}
      <line x1="60" x2="580" y1="352" y2="352" stroke={navy} strokeWidth="2" />

      <g fill="none" stroke={navy} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
        {isGearbox ? (
          <>
            <rect x="46" y="231" width="72" height="26" rx="4" />
            <rect x="114" y="196" width="18" height="96" rx="5" />
            <rect x="128" y="168" width="150" height="164" rx="22" />
            <circle cx="198" cy="244" r="44" />
            <circle cx="198" cy="244" r="16" />
            <rect x="260" y="158" width="194" height="172" rx="38" />
            <rect x="276" y="174" width="162" height="140" rx="20" />
            {Array.from({ length: 8 }, (_, i) => 190 + i * 16).map((y) => (
              <line key={y} x1="280" x2="434" y1={y} y2={y} strokeWidth="1.6" opacity="0.7" />
            ))}
            <rect x="316" y="106" width="90" height="54" rx="8" />
            <rect x="452" y="158" width="116" height="172" rx="42" />
            <rect x="496" y="188" width="42" height="112" rx="20" />
            <path d="M154 332 L154 352 M240 332 L240 352 M304 330 L304 352 M420 330 L420 352" />
          </>
        ) : (
          <>
            <rect x="64" y="231" width="116" height="26" rx="4" />
            <rect x="180" y="152" width="258" height="180" rx="42" />
            <rect x="196" y="164" width="226" height="156" rx="30" />
            {Array.from({ length: 9 }, (_, i) => 178 + i * 17).map((y) => (
              <line key={y} x1="198" x2="420" y1={y} y2={y} strokeWidth="1.6" opacity="0.65" />
            ))}
            <rect x="284" y="102" width="98" height="52" rx="8" />
            <rect x="438" y="150" width="130" height="180" rx="44" />
            <rect x="486" y="180" width="52" height="120" rx="24" />
            <path d="M244 332 L244 352 M414 332 L414 352" />
            <path d="M258 304 L258 330 M432 304 L432 330" />
          </>
        )}
      </g>
      <line x1="456" y1="150" x2="456" y2="150" stroke={accent} strokeWidth="4" />

      {/* اندازه‌گذاری طول */}
      <g stroke={navy} strokeWidth="1.6" fill="none">
        <line x1="46" y1="404" x2="580" y2="404" />
        <line x1="46" y1="396" x2="46" y2="412" />
        <line x1="580" y1="396" x2="580" y2="412" />
        <path d="M46 404 L56 399 L56 409 Z" fill={navy} stroke="none" />
        <path d="M580 404 L570 399 L570 409 Z" fill={navy} stroke="none" />
      </g>
      <rect x="262" y="392" width="104" height="24" rx="6" fill="#EEF3F8" />
      <text x="314" y="409" textAnchor="middle" fontFamily="Vazirmatn, sans-serif" fontSize="12.5" fontWeight="600" fill={navy}>
        طول کل (نمایشی)
      </text>

      {/* اندازه‌گذاری ارتفاع محور */}
      <g stroke={navy} strokeWidth="1.6" fill="none">
        <line x1="594" y1="244" x2="594" y2="352" />
        <line x1="586" y1="244" x2="602" y2="244" />
        <line x1="586" y1="352" x2="602" y2="352" />
        <path d="M594 244 L589 254 L599 254 Z" fill={navy} stroke="none" />
        <path d="M594 352 L589 342 L599 342 Z" fill={navy} stroke="none" />
      </g>
      <text x="614" y="286" textAnchor="middle" transform="rotate(90 614 286)" fontFamily="Vazirmatn, sans-serif" fontSize="11.5" fontWeight="600" fill={navy}>
        ارتفاع محور
      </text>

      {/* راهنمای اجزا */}
      <g fontFamily="Vazirmatn, sans-serif" fontSize="11.5" fontWeight="600" fill={navy}>
        <polyline points="88,196 88,164 160,164" fill="none" stroke={accent} strokeWidth="1.6" />
        <circle cx="88" cy="196" r="3.5" fill={accent} />
        <text x="166" y="168">شفت خروجی</text>

        <polyline points={isGearbox ? '360,106 360,82 398,82' : '332,102 332,82 372,82'} fill="none" stroke={accent} strokeWidth="1.6" />
        <circle cx={isGearbox ? 360 : 332} cy={isGearbox ? 106 : 102} r="3.5" fill={accent} />
        <text x={isGearbox ? 404 : 378} y="86">
          جعبه اتصال
        </text>

        <polyline points={isGearbox ? '530,150 530,128 474,128' : '518,150 518,128 462,128'} fill="none" stroke={accent} strokeWidth="1.6" />
        <circle cx={isGearbox ? 530 : 518} cy="150" r="3.5" fill={accent} />
        <text x={isGearbox ? 444 : 432} y="132" textAnchor="end">
          فن خنک‌کننده
        </text>
      </g>

      <text x="40" y="458" fontFamily="Vazirmatn, sans-serif" fontSize="10.5" fill={muted}>
        ابعاد دقیق باید از برگه فنی سازنده استخراج شود؛ این نقشه صرفاً نمایشی است.
      </text>
    </g>
  );
}

function NameplateView({
  uid,
  model,
  sku,
  brandName,
  powerKw,
  powerHp,
  rpm,
  voltage,
  phase,
  ipRating,
  efficiencyClass,
  mounting,
}: {
  uid: string;
  model: string;
  sku: string;
  brandName: string;
  powerKw?: number;
  powerHp?: number;
  rpm?: number;
  voltage?: number;
  phase?: 'single' | 'three';
  ipRating?: string;
  efficiencyClass?: string;
  mounting?: string;
}) {
  const mono = 'ui-monospace, SFMono-Regular, Menlo, monospace';
  const fa = 'Vazirmatn, sans-serif';
  const rows: { label: string; value: string; x: number; y: number }[] = [
    { label: 'MODEL', value: model || '—', x: 110, y: 186 },
    { label: 'POWER', value: powerKw !== undefined ? `${powerKw} kW / ${powerHp ?? '—'} HP` : '—', x: 390, y: 186 },
    { label: 'SPEED', value: rpm !== undefined ? `${rpm} rpm` : '—', x: 110, y: 222 },
    {
      label: 'VOLTAGE / PHASE',
      value: voltage !== undefined ? `${voltage} V · ${phase === 'single' ? '1~' : '3~'}` : '—',
      x: 390,
      y: 222,
    },
    { label: 'PROTECTION', value: ipRating || '—', x: 110, y: 258 },
    { label: 'EFFICIENCY', value: efficiencyClass || '—', x: 390, y: 258 },
    { label: 'MOUNTING', value: mounting || '—', x: 110, y: 294 },
    { label: 'SERIAL / SKU', value: sku || '—', x: 390, y: 294 },
  ];
  const barcode = [3, 1, 2, 4, 1, 3, 2, 1, 1, 4, 2, 3, 1, 2, 4, 1, 3, 2, 1, 4, 2, 1, 3, 1, 2, 4, 1, 2, 1, 3, 2, 4, 1, 2, 3, 1];
  let barX = 110;

  return (
    <g>
      <defs>
        <linearGradient id={`np-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F6F8FA" />
          <stop offset="0.3" stopColor="#D4DCE4" />
          <stop offset="0.62" stopColor="#AFBAC6" />
          <stop offset="1" stopColor="#E4E9EE" />
        </linearGradient>
        <linearGradient id={`npRivet-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F0F3F6" />
          <stop offset="1" stopColor="#697786" />
        </linearGradient>
      </defs>
      <rect x="72" y="68" width="496" height="344" rx="20" fill={`url(#np-${uid})`} stroke="#7A8795" strokeWidth="2.4" />
      <rect x="84" y="80" width="472" height="320" rx="13" fill="none" stroke="#758391" strokeWidth="1" opacity="0.7" />
      <path d="M96 110 L420 74 L520 74 L96 160 Z" fill="#ffffff" opacity="0.22" />
      {[
        [100, 96],
        [540, 96],
        [100, 384],
        [540, 384],
      ].map(([cx, cy]) => (
        <g key={`${cx}-${cy}`}>
          <circle cx={cx} cy={cy} r="8" fill={`url(#npRivet-${uid})`} stroke="#4C5968" strokeWidth="1.4" />
          <line x1={cx - 4} x2={cx + 4} y1={cy - 3} y2={cy + 3} stroke="#4C5968" strokeWidth="1.3" />
        </g>
      ))}
      <text x="116" y="126" fontFamily={mono} fontSize="23" fontWeight="800" letterSpacing="1.2" fill="#172838">
        {brandName.toUpperCase()}
      </text>
      <text x="116" y="145" fontFamily={mono} fontSize="10" letterSpacing="1.8" fill="#495868">
        INDUSTRIAL ELECTRIC MOTOR · DEMO NAMEPLATE
      </text>
      <rect x="474" y="108" width="68" height="28" rx="7" fill="#F28C28" />
      <text x="508" y="127" textAnchor="middle" fontFamily={fa} fontSize="13" fontWeight="800" fill="#14283F">
        نمایشی
      </text>
      <line x1="108" x2="532" y1="158" y2="158" stroke="#5E6C7A" strokeWidth="1.4" />

      {rows.map((row) => (
        <g key={row.label}>
          <text x={row.x} y={row.y - 18} fontFamily={mono} fontSize="9" fontWeight="700" letterSpacing="1.2" fill="#5A6877">
            {row.label}
          </text>
          <text x={row.x} y={row.y} fontFamily={mono} fontSize="15.5" fontWeight="700" fill="#172838">
            {row.value}
          </text>
        </g>
      ))}
      <line x1="372" x2="372" y1="172" y2="308" stroke="#7B8895" strokeWidth="1" opacity="0.5" />
      <line x1="108" x2="532" y1="318" y2="318" stroke="#5E6C7A" strokeWidth="1.2" />

      <g fill="#1D2B3A">
        {barcode.map((w, i) => {
          const el = <rect key={i} x={barX} y="332" width={w} height="28" />;
          barX += w + 1.7;
          return el;
        })}
      </g>
      <text x="532" y="348" textAnchor="end" fontFamily={mono} fontSize="9.5" fontWeight="700" fill="#3D4B5A">
        DEMO DATA ONLY
      </text>
      <text x="532" y="380" textAnchor="end" fontFamily={fa} fontSize="10.5" fill="#5A6877">
        مقادیر این پلاک نمایشی است و مبنای خرید واقعی نیست.
      </text>
    </g>
  );
}
