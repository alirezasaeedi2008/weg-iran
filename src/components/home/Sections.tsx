import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  FileText,
  Layers,
  ShieldCheck,
} from 'lucide-react';
import { useData } from '../../context/DataContext';
import { formatDate, formatNumber } from '../../lib/format';
import { getCategoryDescendantIds, getRootCategories } from '../../lib/categories';
import { BrandMark } from '../visuals/BrandMark';
import { ArticleVisual } from '../visuals/ArticleVisual';
import { CategoryIcon } from '../visuals/CategoryIcon';
import { ProductCard } from '../products/ProductCard';

function SectionHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  action?: { label: string; to: string };
}) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        <span className="section-eyebrow">{eyebrow}</span>
        <h2 className="text-balance text-[22px] font-black leading-[1.5] text-navy sm:text-[28px]">{title}</h2>
        {description ? <p className="mt-2 text-[13px] leading-7 text-muted">{description}</p> : null}
      </div>
      {action ? (
        <Link
          to={action.to}
          className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full px-3 py-2 text-[12px] font-semibold text-navy transition-colors duration-300 hover:bg-white/55 sm:self-auto"
        >
          {action.label}
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        </Link>
      ) : null}
    </div>
  );
}

export function CategoriesSection() {
  const { db } = useData();
  const categories = getRootCategories(db.categories);
  const activeProducts = db.products.filter((p) => p.active);

  return (
    <section className="container-page pb-3 pt-11 sm:pt-12 lg:pb-5 lg:pt-16">
      <SectionHeading
        eyebrow="دسته‌بندی‌ها"
        title="مسیر سریع تا تجهیز مناسب"
        action={{ label: 'مشاهده همه محصولات', to: '/products' }}
      />
      <div className="no-scrollbar -mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-5">
        {categories.map((category) => {
          const ids = new Set(getCategoryDescendantIds(db.categories, category.id));
          const count = activeProducts.filter((p) => ids.has(p.categoryId)).length;
          return (
            <Link
              key={category.id}
              to={`/products?category=${category.slug}`}
              className="glass-soft group flex min-w-[158px] snap-start flex-col justify-between rounded-[24px] p-4 transition-all duration-500 ease-apple hover:-translate-y-1 hover:bg-white/65 hover:shadow-glass sm:min-w-0"
            >
              <div className="flex items-start justify-between gap-3">
                <span className="glass-inset flex h-11 w-11 items-center justify-center rounded-2xl text-navy">
                  <CategoryIcon icon={category.icon} className="h-[18px] w-[18px]" />
                </span>
                <ArrowLeft className="h-4 w-4 -translate-x-1 text-navy/0 transition-all duration-500 group-hover:translate-x-0 group-hover:text-navy/50" aria-hidden="true" />
              </div>
              <div className="mt-6">
                <h3 className="text-[13.5px] font-bold leading-6 text-navy">{category.name}</h3>
                <p className="mt-1 text-[10.5px] text-muted">{formatNumber(count)} محصول نمایشی</p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

export function FeaturedProducts() {
  const { db } = useData();
  const featured = db.products
    .filter((p) => p.active && p.featured)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return (
    <section className="container-page py-8 lg:py-10">
      <SectionHeading
        eyebrow="منتخب"
        title="محصولات منتخب برای کاربردهای صنعتی"
        description="گزیده‌ای از الکتروموتورها و موتورگیربکس‌های کاتالوگ نمایشی؛ با قیمت ثابت یا امکان ثبت درخواست استعلام."
        action={{ label: 'مشاهده کل کاتالوگ', to: '/products' }}
      />
      {featured.length === 0 ? (
        <div className="glass-soft rounded-[24px] p-10 text-center text-sm text-muted">
          در حال حاضر محصول ویژه‌ای فعال نیست.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:gap-5">
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </section>
  );
}

export function BrandsSection() {
  const { db } = useData();
  const brands = db.brands.slice().sort((a, b) => a.order - b.order);

  return (
    <section className="container-page py-4 lg:py-6">
      <div className="glass-soft rounded-[28px] px-5 py-6 sm:px-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="shrink-0">
            <p className="text-[12px] font-semibold text-navy/80">برندهای کاتالوگ نمایشی</p>
            <p className="mt-1 text-[11px] text-muted">ساختار کاتالوگ بر اساس برندهای شناخته‌شده صنعتی</p>
          </div>
          <div className="flex flex-wrap items-center gap-x-7 gap-y-4 sm:gap-x-9">
            {brands.map((brand) => (
              <Link
                key={brand.id}
                to={`/products?brand=${brand.slug}`}
                title={`${brand.name} — ${brand.country}`}
                className="opacity-55 transition-all duration-300 hover:-translate-y-0.5 hover:opacity-100"
              >
                <BrandMark englishName={brand.englishName} logo={brand.logo} color="#14283F" size="lg" />
              </Link>
            ))}
          </div>
        </div>
        <p className="mt-5 border-t border-navy/[0.05] pt-4 text-[10.5px] leading-5 text-muted/70">
          نام برندها فقط برای نمایش ساختار کاتالوگ است؛ محصولات این نسخه نمایشی هستند و محصولات واقعی برندها نیستند.
        </p>
      </div>
    </section>
  );
}

export function SolutionsSection() {
  const { db } = useData();
  const quotableCount = db.products.filter((p) => p.active && p.salesMode !== 'fixed').length;

  const steps = [
    { n: '۱', title: 'انتخاب محصولات', desc: 'اقلام موردنیاز را از کاتالوگ انتخاب کنید.' },
    { n: '۲', title: 'اطلاعات پروژه', desc: 'تعداد، مشخصات و مدارک فنی را ثبت کنید.' },
    { n: '۳', title: 'دریافت پیش‌فاکتور', desc: 'وضعیت درخواست را در حساب کاربری پیگیری کنید.' },
  ];

  const values = [
    { Icon: ShieldCheck, title: 'انتخاب فنی مطمئن', desc: 'بررسی توان، دور و شرایط محیطی پیش از خرید' },
    { Icon: FileText, title: 'قیمت‌گذاری شفاف', desc: 'مشخص بودن حالت فروش هر محصول' },
    { Icon: Layers, title: 'خرید یکپارچه', desc: 'از خرید شخصی تا تأمین سازمانی' },
  ];

  return (
    <section className="container-page py-8 lg:py-10">
      <div className="relative isolate overflow-hidden rounded-[32px] bg-[linear-gradient(135deg,#17408A_0%,#0D295A_52%,#081B3C_100%)] p-6 text-white shadow-float sm:p-9 lg:p-11">
        <div className="absolute -left-24 -top-28 h-80 w-80 rounded-full bg-[#F28C28]/20 blur-[90px]" aria-hidden="true" />
        <div className="absolute -bottom-32 right-1/4 h-96 w-96 rounded-full bg-[#5B8FD9]/25 blur-[100px]" aria-hidden="true" />
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-l from-transparent via-white/25 to-transparent" aria-hidden="true" />

        <div className="relative grid gap-9 lg:grid-cols-[1.08fr_0.92fr] lg:items-center lg:gap-12">
          <div>
            <span className="inline-flex items-center gap-2 text-[12px] font-semibold text-accent-300">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
              راهکارهای صنعتی
            </span>
            <h2 className="mt-4 max-w-xl text-balance text-[24px] font-black leading-[1.55] sm:text-[32px]">
              تأمین پروژه‌ای الکتروموتور، برای صنایع و کارخانه‌ها
            </h2>
            <p className="mt-4 max-w-xl text-[13.5px] leading-8 text-white/65">
              چند محصول را هم‌زمان استعلام کنید، مدارک فنی پروژه را ضمیمه کنید و وضعیت درخواست را تا دریافت پیش‌فاکتور دنبال کنید.
            </p>

            <div className="mt-7 flex flex-col gap-2.5 sm:flex-row">
              <Link to="/quote" className="btn btn-accent">
                <FileText className="h-4 w-4" aria-hidden="true" />
                ثبت درخواست استعلام قیمت
              </Link>
              <Link
                to="/contact?type=consultation"
                className="btn border border-white/20 bg-white/10 text-white backdrop-blur-xl hover:border-white/35 hover:bg-white hover:text-navy"
              >
                گفتگو با کارشناس فنی
              </Link>
            </div>

            <div className="mt-9 grid gap-4 border-t border-white/10 pt-6 sm:grid-cols-3">
              {values.map((item) => (
                <div key={item.title} className="flex items-start gap-2.5">
                  <item.Icon className="mt-0.5 h-4 w-4 shrink-0 text-accent-300" aria-hidden="true" />
                  <div>
                    <p className="text-[12px] font-semibold text-white">{item.title}</p>
                    <p className="mt-1 text-[10.5px] leading-5 text-white/50">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[26px] border border-white/10 bg-white/[0.06] p-5 backdrop-blur-xl sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <p className="text-[13px] font-semibold text-white">فرایند استعلام سازمانی</p>
              <span className="rounded-full border border-white/10 bg-white/[0.06] px-2.5 py-1 text-[10px] text-white/55">نمایشی</span>
            </div>
            <ol className="mt-5 space-y-5">
              {steps.map((step) => (
                <li key={step.n} className="flex items-start gap-3.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/[0.08] text-[12px] font-bold text-accent-300">
                    {step.n}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[12.5px] font-semibold text-white">{step.title}</p>
                    <p className="mt-1 text-[11.5px] leading-6 text-white/50">{step.desc}</p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="mt-6 flex items-center justify-between gap-3 border-t border-white/10 pt-4 text-[11px]">
              <span className="text-white/45">{formatNumber(quotableCount)} محصول قابل استعلام</span>
              <Link to="/quote" className="inline-flex items-center gap-1.5 font-semibold text-accent-300 transition-colors hover:text-accent-200">
                شروع استعلام
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function ArticlesSection() {
  const { db } = useData();
  const articles = db.articles
    .filter((a) => a.published)
    .slice()
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 3);

  return (
    <section className="container-page pb-2 pt-8 lg:pb-4 lg:pt-10">
      <SectionHeading
        eyebrow="مقالات فنی"
        title="دانش فنی برای انتخاب بهتر"
        description="راهنماهای کوتاه درباره انتخاب، بهره‌وری انرژی، نگهداری و حفاظت الکتروموتورهای صنعتی."
        action={{ label: 'مشاهده همه مقالات', to: '/articles' }}
      />
      {articles.length === 0 ? (
        <div className="glass-soft rounded-[24px] p-10 text-center text-sm text-muted">مقاله منتشرشده‌ای وجود ندارد.</div>
      ) : (
        <div className="grid gap-4 md:grid-cols-3 lg:gap-5">
          {articles.map((article) => (
            <article
              key={article.id}
              className="glass-soft group flex flex-col rounded-[26px] p-3 transition-all duration-500 ease-apple hover:-translate-y-1 hover:bg-white/65 hover:shadow-glass"
            >
              <Link to={`/articles/${article.slug}`} aria-label={`مطالعه ${article.title}`} className="block overflow-hidden rounded-[20px]">
                <ArticleVisual icon={article.icon} image={article.image} category={article.category} readTime={article.readTime} className="h-36 transition-transform duration-700 ease-apple group-hover:scale-[1.03]" />
              </Link>
              <div className="flex flex-1 flex-col px-2 pb-2 pt-4">
                <div className="flex items-center gap-2 text-[10.5px] text-muted">
                  <span className="font-medium text-accent-700">{article.category}</span>
                  <span className="h-1 w-1 rounded-full bg-navy/15" aria-hidden="true" />
                  <span>{formatNumber(article.readTime)} دقیقه مطالعه</span>
                  <span className="h-1 w-1 rounded-full bg-navy/15" aria-hidden="true" />
                  <span>{formatDate(article.createdAt)}</span>
                </div>
                <h3 className="mt-2.5 line-clamp-2 text-[14.5px] font-bold leading-7 text-navy">
                  <Link to={`/articles/${article.slug}`} className="transition-colors hover:text-navy-700">
                    {article.title}
                  </Link>
                </h3>
                <p className="mt-2 line-clamp-2 text-[12px] leading-6 text-muted">{article.excerpt}</p>
                <Link
                  to={`/articles/${article.slug}`}
                  className="mt-4 inline-flex items-center gap-1.5 text-[12px] font-semibold text-navy transition-colors hover:text-accent-700"
                >
                  مطالعه مقاله
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
      <div className="mt-7 flex justify-center">
        <Link to="/articles" className="inline-flex items-center gap-1.5 text-[12px] font-medium text-muted transition-colors hover:text-navy sm:hidden">
          مشاهده همه مقالات
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
