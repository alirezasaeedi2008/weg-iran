import { useId, useMemo, useRef, useState, type MouseEvent } from 'react';
import { cn } from '../../lib/cn';
import { formatNumber } from '../../lib/format';

export interface ChartDatum {
  label: string;
  value: number;
  meta?: string;
}

const VIEW_W = 640;
const VIEW_H = 236;
const PAD = { top: 16, right: 68, bottom: 14, left: 14 };
const PLOT_W = VIEW_W - PAD.left - PAD.right;
const PLOT_H = VIEW_H - PAD.top - PAD.bottom;

function niceMax(value: number): number {
  if (!Number.isFinite(value) || value <= 0) return 1;
  const power = Math.pow(10, Math.floor(Math.log10(value)));
  const fraction = value / power;
  const nice = fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 2.5 ? 2.5 : fraction <= 5 ? 5 : 10;
  return nice * power;
}

function smoothPath(points: { x: number; y: number }[]): string {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let path = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const current = points[i];
    const next = points[i + 1];
    const midX = (current.x + next.x) / 2;
    path += ` C ${midX} ${current.y}, ${midX} ${next.y}, ${next.x} ${next.y}`;
  }
  return path;
}

/**
 * نمودار سطحی تعاملی (بدون کتابخانه خارجی).
 * محور زمان راست‌به‌چپ است: قدیمی‌ترین نقطه در راست و جدیدترین در چپ.
 */
export function AreaChart({
  data,
  formatValue,
  formatAxis,
  seriesName = 'نمودار',
  color = '#F28C28',
  emptyLabel = 'داده‌ای برای نمایش وجود ندارد.',
  className,
}: {
  data: ChartDatum[];
  formatValue: (value: number) => string;
  formatAxis?: (value: number) => string;
  seriesName?: string;
  color?: string;
  emptyLabel?: string;
  className?: string;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const chart = useMemo(() => {
    const max = niceMax(Math.max(...data.map((item) => item.value), 0));
    const pointCount = data.length;
    const points = data.map((item, index) => {
      const ratio = pointCount <= 1 ? 0.5 : index / (pointCount - 1);
      const x = VIEW_W - PAD.right - ratio * PLOT_W;
      const y = PAD.top + PLOT_H - (Math.max(item.value, 0) / max) * PLOT_H;
      return { x, y };
    });
    const baseline = PAD.top + PLOT_H;
    const line = smoothPath(points);
    const area =
      points.length === 0
        ? ''
        : `${line} L ${points[points.length - 1].x} ${baseline} L ${points[0].x} ${baseline} Z`;
    return { max, points, line, area, baseline };
  }, [data]);

  if (data.length === 0) {
    return <p className={cn('flex h-48 items-center justify-center rounded-2xl bg-white/35 text-[12px] text-muted', className)}>{emptyLabel}</p>;
  }

  const ticks = [1, 0.75, 0.5, 0.25, 0];
  const activePoint = activeIndex !== null ? chart.points[activeIndex] : null;
  const activeDatum = activeIndex !== null ? data[activeIndex] : null;
  const lastPoint = chart.points[chart.points.length - 1];
  const hasValues = data.some((item) => item.value > 0);

  const handleMove = (event: MouseEvent<SVGSVGElement>) => {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return;
    const viewX = ((rect.right - event.clientX) / rect.width) * VIEW_W;
    const ratio = (VIEW_W - PAD.right - viewX) / PLOT_W;
    const index = Math.round(ratio * (data.length - 1));
    setActiveIndex(Math.min(Math.max(index, 0), data.length - 1));
  };

  const tooltipLeft = activePoint ? Math.min(Math.max((activePoint.x / VIEW_W) * 100, 14), 86) : 50;
  const tooltipTop = activePoint ? (activePoint.y / VIEW_H) * 100 : 50;

  return (
    <div className={cn('select-none', className)}>
      <div className="relative">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          className="h-auto w-full touch-none"
          role="img"
          aria-label={`${seriesName}؛ بیشترین مقدار ${formatValue(chart.max)}`}
          onMouseMove={handleMove}
          onMouseLeave={() => setActiveIndex(null)}
          onTouchStart={() => undefined}
        >
          <defs>
            <linearGradient id={`area-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity="0.26" />
              <stop offset="70%" stopColor={color} stopOpacity="0.06" />
              <stop offset="100%" stopColor={color} stopOpacity="0" />
            </linearGradient>
          </defs>

          {ticks.map((tick) => {
            const y = PAD.top + PLOT_H - tick * PLOT_H;
            return (
              <g key={tick}>
                <line
                  x1={PAD.left}
                  x2={VIEW_W - PAD.right}
                  y1={y}
                  y2={y}
                  stroke="rgba(20, 40, 63, 0.07)"
                  strokeWidth="1"
                  strokeDasharray={tick === 0 ? undefined : '3 5'}
                />
                <text
                  x={VIEW_W - 8}
                  y={y + 3.5}
                  textAnchor="start"
                  direction="rtl"
                  className="fill-muted"
                  style={{ fontSize: 11, fontFamily: 'inherit' }}
                >
                  {(formatAxis ?? formatValue)(chart.max * tick)}
                </text>
              </g>
            );
          })}

          {hasValues ? <path d={chart.area} fill={`url(#area-${uid})`} /> : null}
          {hasValues ? (
            <path
              d={chart.line}
              fill="none"
              stroke={color}
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ) : (
            <line
              x1={PAD.left}
              x2={VIEW_W - PAD.right}
              y1={chart.baseline - 2}
              y2={chart.baseline - 2}
              stroke="rgba(20, 40, 63, 0.16)"
              strokeWidth="1.5"
              strokeDasharray="4 5"
            />
          )}

          {activePoint ? (
            <g pointerEvents="none">
              <line
                x1={activePoint.x}
                x2={activePoint.x}
                y1={PAD.top}
                y2={chart.baseline}
                stroke="rgba(20, 40, 63, 0.14)"
                strokeWidth="1"
                strokeDasharray="3 4"
              />
              <circle cx={activePoint.x} cy={activePoint.y} r="9" fill={color} opacity="0.16" />
              <circle cx={activePoint.x} cy={activePoint.y} r="4.5" fill="#ffffff" stroke={color} strokeWidth="2.5" />
            </g>
          ) : hasValues && lastPoint ? (
            <g pointerEvents="none">
              <circle cx={lastPoint.x} cy={lastPoint.y} r="8" fill={color} opacity="0.14" />
              <circle cx={lastPoint.x} cy={lastPoint.y} r="4" fill="#ffffff" stroke={color} strokeWidth="2.5" />
            </g>
          ) : null}
        </svg>

        {activeDatum && activePoint && hasValues ? (
          <div
            className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-2xl border border-white/70 bg-white/85 px-3 py-2 text-right shadow-soft backdrop-blur-xl"
            style={{ left: `${tooltipLeft}%`, top: `calc(${tooltipTop}% - 10px)` }}
            dir="rtl"
          >
            <p className="text-[10.5px] font-medium text-muted">{activeDatum.label}</p>
            <p className="mt-0.5 text-[12px] font-black text-navy">{formatValue(activeDatum.value)}</p>
            {activeDatum.meta ? <p className="mt-0.5 text-[10px] text-muted">{activeDatum.meta}</p> : null}
          </div>
        ) : null}
      </div>

      <div className="mt-2 flex items-start" aria-hidden="true">
        {data.map((item, index) => (
          <span
            key={`${item.label}-${index}`}
            className={cn(
              'min-w-0 flex-1 truncate text-center text-[10px] font-medium transition-colors sm:text-[10.5px]',
              index === activeIndex ? 'text-navy' : 'text-muted',
              data.length > 8 && index % 2 === 1 ? 'invisible sm:visible' : '',
            )}
          >
            {item.label}
          </span>
        ))}
      </div>
    </div>
  );
}

export interface DonutSegment {
  label: string;
  value: number;
  color: string;
}

/** نمودار حلقه‌ای تعاملی با راهنمای کنار آن. */
export function DonutChart({
  segments,
  centerLabel,
  formatValue = formatNumber,
  emptyLabel = 'داده‌ای ثبت نشده است.',
  className,
}: {
  segments: DonutSegment[];
  centerLabel: string;
  formatValue?: (value: number) => string;
  emptyLabel?: string;
  className?: string;
}) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const total = segments.reduce((sum, segment) => sum + Math.max(segment.value, 0), 0);
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const visibleSegments = segments.filter((segment) => segment.value > 0);
  const gap = visibleSegments.length > 1 ? 3 : 0;

  let offset = 0;
  const arcs = visibleSegments.map((segment) => {
    const share = total > 0 ? segment.value / total : 0;
    const length = Math.max(share * circumference - gap, 1.5);
    const arc = {
      ...segment,
      share,
      dashArray: `${length} ${circumference - length}`,
      dashOffset: -offset,
    };
    offset += share * circumference;
    return arc;
  });

  const activeSegment = activeIndex !== null ? visibleSegments[activeIndex] : null;

  return (
    <div className={cn('flex flex-col items-center gap-5 sm:flex-row sm:items-center sm:gap-6', className)}>
      <div className="relative h-[168px] w-[168px] shrink-0">
        <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90" role="img" aria-label={`${centerLabel}: ${formatValue(total)}`}>
          <circle cx="70" cy="70" r={radius} fill="none" stroke="rgba(20, 40, 63, 0.06)" strokeWidth="14" />
          {arcs.map((arc, index) => (
            <circle
              key={arc.label}
              cx="70"
              cy="70"
              r={radius}
              fill="none"
              stroke={arc.color}
              strokeWidth={activeIndex === index ? 17 : 14}
              strokeDasharray={arc.dashArray}
              strokeDashoffset={arc.dashOffset}
              strokeLinecap="butt"
              className="cursor-pointer transition-all duration-300 ease-apple"
              opacity={activeIndex === null || activeIndex === index ? 1 : 0.35}
              onMouseEnter={() => setActiveIndex(index)}
              onMouseLeave={() => setActiveIndex(null)}
            />
          ))}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-4 text-center">
          <span className="text-[21px] font-black leading-7 text-navy">
            {activeSegment ? formatValue(activeSegment.value) : total > 0 ? formatValue(total) : '—'}
          </span>
          <span className="mt-0.5 line-clamp-1 max-w-full text-[10.5px] font-medium text-muted">
            {activeSegment ? activeSegment.label : total > 0 ? centerLabel : emptyLabel}
          </span>
        </div>
      </div>

      <ul className="w-full min-w-0 space-y-1.5">
        {segments.map((segment) => {
          const share = total > 0 ? (segment.value / total) * 100 : 0;
          const visibleIndex = visibleSegments.findIndex((item) => item.label === segment.label);
          const isActive = activeIndex !== null && visibleIndex === activeIndex;
          return (
            <li
              key={segment.label}
              className={cn(
                'flex items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 transition-colors',
                isActive ? 'bg-white/70' : 'hover:bg-white/45',
              )}
              onMouseEnter={() => {
                if (visibleIndex >= 0) setActiveIndex(visibleIndex);
              }}
              onMouseLeave={() => setActiveIndex(null)}
            >
              <span className="flex min-w-0 items-center gap-2">
                <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: segment.color }} aria-hidden="true" />
                <span className="truncate text-[11.5px] font-medium text-ink">{segment.label}</span>
              </span>
              <span className="flex shrink-0 items-center gap-2 text-[11px]">
                <span className="font-bold text-navy">{formatValue(segment.value)}</span>
                <span className="w-10 text-left text-muted">{formatNumber(Math.round(share))}٪</span>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
