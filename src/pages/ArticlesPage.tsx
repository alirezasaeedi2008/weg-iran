import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Info, Newspaper } from 'lucide-react';
import { useData } from '../context/DataContext';
import { cn } from '../lib/cn';
import { formatDate, formatNumber } from '../lib/format';
import { ArticleVisual } from '../components/visuals/ArticleVisual';
import { Breadcrumbs, EmptyState } from '../components/ui/Primitives';

export default function ArticlesPage() {
  const { db } = useData();
  const [category, setCategory] = useState('all');

  const published = useMemo(
    () =>
      db.articles
        .filter((article) => article.published)
        .slice()
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [db.articles],
  );
  const categories = Array.from(new Set(published.map((article) => article.category)));
  const filtered = category === 'all' ? published : published.filter((article) => article.category === category);

  return (
    <div className="container-page py-7 lg:py-9">
      <Breadcrumbs items={[{ label: 'مقالات فنی' }]} />

      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <span className="section-eyebrow">مقالات و راهنمای فنی</span>
          <h1 className="page-title">دانش فنی برای انتخاب بهتر</h1>
          <p className="page-lead mt-2.5">
            راهنماهای کوتاه درباره انتخاب الکتروموتور، بهره‌وری انرژی، درایو، نگهداری و حفاظت تجهیزات صنعتی.
          </p>
        </div>
        <p className="inline-flex max-w-md items-start gap-2 self-start text-[11px] leading-5 text-muted/85 lg:self-auto">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent-600" aria-hidden="true" />
          مطالب آموزشی و نمایشی است و جایگزین کاتالوگ سازنده و محاسبات مهندسی پروژه نیست.
        </p>
      </div>

      {categories.length > 0 ? (
        <div className="no-scrollbar -mx-4 mt-7 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0" role="group" aria-label="فیلتر دسته‌بندی مقالات">
          <button
            type="button"
            onClick={() => setCategory('all')}
            aria-pressed={category === 'all'}
            className={cn(
              'shrink-0 rounded-full px-4 py-2 text-[12px] transition-all duration-300',
              category === 'all'
                ? 'bg-brand font-semibold text-white shadow-[0_10px_24px_-14px_rgba(13,41,90,0.82)]'
                : 'glass-soft font-medium text-ink/75 hover:bg-white/65 hover:text-navy',
            )}
          >
            همه مقالات ({formatNumber(published.length)})
          </button>
          {categories.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setCategory(item)}
              aria-pressed={category === item}
              className={cn(
                'shrink-0 rounded-full px-4 py-2 text-[12px] transition-all duration-300',
                category === item
                  ? 'bg-brand font-semibold text-white shadow-[0_10px_24px_-14px_rgba(13,41,90,0.82)]'
                  : 'glass-soft font-medium text-ink/75 hover:bg-white/65 hover:text-navy',
              )}
            >
              {item}
            </button>
          ))}
        </div>
      ) : null}

      {filtered.length === 0 ? (
        <div className="mt-7">
          <EmptyState
            icon={<Newspaper className="h-6 w-6" aria-hidden="true" />}
            title={published.length === 0 ? 'هنوز مقاله‌ای منتشر نشده است' : 'در این دسته‌بندی مقاله‌ای وجود ندارد'}
            description={
              published.length === 0
                ? 'از بخش مدیریت می‌توانید مقاله جدید اضافه و منتشر کنید.'
                : 'دسته‌بندی دیگری را انتخاب کنید یا همه مقالات را ببینید.'
            }
            action={<button type="button" onClick={() => setCategory('all')} className="btn btn-accent">مشاهده همه مقالات</button>}
          />
        </div>
      ) : (
        <div className="mt-7 grid gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {filtered.map((article) => (
            <article
              key={article.id}
              className="glass-soft group flex flex-col rounded-[26px] p-3 transition-all duration-500 ease-apple hover:-translate-y-1 hover:bg-white/65 hover:shadow-glass"
            >
              <Link to={`/articles/${article.slug}`} aria-label={`مطالعه ${article.title}`} className="block overflow-hidden rounded-[20px]">
                <ArticleVisual icon={article.icon} image={article.image} category={article.category} readTime={article.readTime} className="h-40 transition-transform duration-700 ease-apple group-hover:scale-[1.03]" />
              </Link>
              <div className="flex flex-1 flex-col px-2 pb-2 pt-4">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[10.5px] text-muted">
                  <span className="font-medium text-accent-700">{article.category}</span>
                  <span className="h-1 w-1 rounded-full bg-navy/15" aria-hidden="true" />
                  <span>{formatNumber(article.readTime)} دقیقه مطالعه</span>
                  <span className="h-1 w-1 rounded-full bg-navy/15" aria-hidden="true" />
                  <span>{formatDate(article.createdAt)}</span>
                </div>
                <h2 className="mt-2.5 line-clamp-2 text-[15px] font-bold leading-7 text-navy">
                  <Link to={`/articles/${article.slug}`} className="transition-colors hover:text-navy-700">{article.title}</Link>
                </h2>
                <p className="mt-2 line-clamp-3 text-[12px] leading-6 text-muted">{article.excerpt}</p>
                <Link to={`/articles/${article.slug}`} className="mt-4 inline-flex items-center gap-1.5 text-[12px] font-semibold text-navy transition-colors hover:text-accent-700">
                  مطالعه مقاله
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
