import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { seedBanners } from '../../data/seed';
import { cn } from '../../lib/cn';
import { formatNumber, formatPower } from '../../lib/format';
import { MotorVisual } from '../visuals/MotorVisual';

export function Hero() {
  const { db } = useData();
  const banners = db.banners.filter((b) => b.active).sort((a, b) => a.order - b.order);
  const slides = banners.length > 0 ? banners : [seedBanners[0]];
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (index >= slides.length) setIndex(0);
  }, [slides.length, index]);

  const active = slides[index] ?? slides[0];
  const featured =
    db.products
      .filter((p) => p.featured && p.active)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0] ??
    db.products.find((p) => p.active) ??
    db.products[0];
  const heroBrand = featured ? db.brands.find((b) => b.id === featured.brandId) : undefined;
  const heroCategory = featured ? db.categories.find((c) => c.id === featured.categoryId) : undefined;
  const activeProducts = db.products.filter((p) => p.active);

  return (
    <section className="relative overflow-hidden pt-9 sm:pt-12 lg:pt-16">
      <div className="container-page">
        <div className="grid items-center gap-10 pb-4 lg:grid-cols-[1.02fr_0.98fr] lg:gap-6 lg:pb-8 xl:gap-10">
          <div className="animate-fade-up">
            <span className="inline-flex items-center gap-2.5 text-[12px] font-medium text-muted">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
              {active.badge}
            </span>

            <h1 className="mt-5 max-w-2xl text-balance text-[33px] font-black leading-[1.5] tracking-[-0.01em] text-brand sm:text-[46px] sm:leading-[1.45] lg:text-[52px] xl:text-[58px]">
              {active.title}
            </h1>

            <p className="mt-5 max-w-xl text-[14px] leading-8 text-muted sm:text-[15px] sm:leading-9">{active.subtitle}</p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link to={active.primaryLink} className="btn btn-accent btn-lg">
                {active.primaryLabel}
                <ArrowLeft className="h-[18px] w-[18px]" aria-hidden="true" />
              </Link>
              <Link to={active.secondaryLink} className="btn btn-outline btn-lg">
                {active.secondaryLabel}
              </Link>
            </div>

            {slides.length > 1 ? (
              <div className="mt-7 flex items-center gap-3" aria-label="کنترل بنرهای صفحه اصلی">
                <div className="flex items-center gap-1.5">
                  {slides.map((slide, slideIndex) => (
                    <button
                      key={slide.id}
                      type="button"
                      onClick={() => setIndex(slideIndex)}
                      className={cn(
                        'h-1.5 rounded-full transition-all duration-500',
                        slideIndex === index ? 'w-7 bg-accent' : 'w-2.5 bg-navy/15 hover:bg-navy/30',
                      )}
                      aria-label={`نمایش بنر ${formatNumber(slideIndex + 1)}`}
                      aria-current={slideIndex === index}
                    />
                  ))}
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setIndex((index - 1 + slides.length) % slides.length)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full text-navy/50 transition-colors hover:bg-white/60 hover:text-navy"
                    aria-label="بنر قبلی"
                  >
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setIndex((index + 1) % slides.length)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full text-navy/50 transition-colors hover:bg-white/60 hover:text-navy"
                    aria-label="بنر بعدی"
                  >
                    <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
                <span className="text-[11px] text-muted/70">
                  {formatNumber(index + 1)} از {formatNumber(slides.length)}
                </span>
              </div>
            ) : null}

            <div className="mt-9 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11.5px] text-muted/90">
              <span>{formatNumber(activeProducts.length)} محصول نمونه</span>
              <span className="h-1 w-1 rounded-full bg-navy/15" aria-hidden="true" />
              <span>{formatNumber(db.categories.length)} دسته‌بندی</span>
              <span className="h-1 w-1 rounded-full bg-navy/15" aria-hidden="true" />
              <span>{formatNumber(db.brands.length)} برند کاتالوگ</span>
              <span className="hidden h-1 w-1 rounded-full bg-navy/15 sm:inline" aria-hidden="true" />
              <span className="hidden sm:inline">استعلام سازمانی</span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[560px] animate-fade-up [animation-delay:120ms]">
            <div className="relative aspect-square w-full">
              <div className="glass absolute inset-[7%] rounded-full" aria-hidden="true" />
              <div className="absolute inset-[21%] rounded-full border border-white/60" aria-hidden="true" />
              <div className="absolute inset-[10%] rounded-full border border-dashed border-brand/15" aria-hidden="true" />
              <div className="absolute inset-x-[18%] bottom-[10%] h-10 rounded-full bg-brand/30 blur-2xl" aria-hidden="true" />
              <div className="absolute inset-[17%] rounded-full bg-brand/10 blur-3xl" aria-hidden="true" />

              {active.image ? (
                <div className="absolute inset-[4%] overflow-hidden rounded-[36px] border border-white/70 bg-white/50 p-2 shadow-glass backdrop-blur-xl">
                  <img
                    src={active.image}
                    alt={active.title}
                    className="h-full w-full rounded-[28px] object-cover"
                  />
                </div>
              ) : featured ? (
                <Link
                  to={`/products/${featured.slug}`}
                  className="absolute inset-[2%] block p-3 sm:p-6"
                  aria-label={`مشاهده ${featured.name}`}
                >
                  {featured.image ? (
                    <img
                      src={featured.image}
                      alt={featured.name}
                      className="h-full w-full object-contain drop-shadow-[0_38px_44px_rgba(20,40,63,0.24)] transition-transform duration-700 ease-apple hover:scale-[1.025]"
                    />
                  ) : (
                    <MotorVisual
                      categorySlug={heroCategory?.slug}
                      brandSlug={heroBrand?.slug}
                      model={featured.model}
                      sku={featured.sku}
                      brandName={heroBrand?.englishName}
                      powerKw={featured.powerKw}
                      className="h-full w-full drop-shadow-[0_38px_44px_rgba(20,40,63,0.24)] transition-transform duration-700 ease-apple hover:scale-[1.025]"
                    />
                  )}
                </Link>
              ) : null}

              <div className="glass-soft absolute left-0 top-[13%] hidden animate-float items-center gap-2 rounded-full px-4 py-2 text-[11px] font-semibold text-navy sm:flex">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
                {featured ? `${featured.efficiencyClass} · ${featured.ipRating}` : 'استاندارد صنعتی'}
              </div>

              {featured ? (
                <Link
                  to={`/products/${featured.slug}`}
                  className="glass-strong absolute bottom-1 right-0 hidden w-[240px] rounded-[24px] p-4 text-ink transition-transform duration-500 ease-apple hover:-translate-y-1 sm:block"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10.5px] text-muted">پیشنهاد منتخب</span>
                    <ArrowLeft className="h-3.5 w-3.5 text-navy/35" aria-hidden="true" />
                  </div>
                  <p className="mt-1.5 line-clamp-1 text-[12.5px] font-bold text-navy">{featured.name}</p>
                  <div className="mt-2.5 flex items-center justify-between gap-2">
                    <span className="text-[10.5px] text-muted">{formatPower(featured.powerKw)}</span>
                    {featured.price !== null && featured.salesMode !== 'quote' ? (
                      <span className="text-[12px] font-black text-navy">{formatNumber(featured.price)} تومان</span>
                    ) : (
                      <span className="text-[12px] font-semibold text-accent-700">استعلامی</span>
                    )}
                  </div>
                </Link>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
