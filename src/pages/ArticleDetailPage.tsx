import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CalendarDays, Clock, FileText, Newspaper } from 'lucide-react';
import { useData } from '../context/DataContext';
import { formatDate, formatNumber } from '../lib/format';
import { ArticleVisual } from '../components/visuals/ArticleVisual';
import { Breadcrumbs, EmptyState } from '../components/ui/Primitives';

export default function ArticleDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { db } = useData();
  const article = db.articles.find((a) => a.slug === slug && a.published);

  if (!article) {
    return (
      <div className="container-page py-10">
        <Breadcrumbs items={[{ label: 'مقالات فنی', to: '/articles' }, { label: 'مقاله پیدا نشد' }]} />
        <EmptyState
          icon={<Newspaper className="h-6 w-6" aria-hidden="true" />}
          title="مقاله موردنظر پیدا نشد"
          description="ممکن است این مقاله حذف شده باشد یا هنوز منتشر نشده باشد."
          action={<Link to="/articles" className="btn btn-accent">بازگشت به مقالات فنی</Link>}
        />
      </div>
    );
  }

  const related = db.articles
    .filter((a) => a.published && a.id !== article.id)
    .slice()
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 3);

  return (
    <div className="container-page py-7 lg:py-9">
      <Breadcrumbs items={[{ label: 'مقالات فنی', to: '/articles' }, { label: article.title }]} />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_312px] xl:gap-8">
        <article className="min-w-0">
          <header className="max-w-3xl">
            <span className="text-[12px] font-semibold text-accent-700">{article.category}</span>
            <h1 className="mt-2.5 text-balance text-[25px] font-black leading-[1.6] text-navy sm:text-[34px] sm:leading-[1.55]">
              {article.title}
            </h1>
            <p className="mt-4 text-[13.5px] leading-8 text-muted">{article.excerpt}</p>
            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] text-muted">
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="h-3.5 w-3.5 text-navy/35" aria-hidden="true" />
                {formatDate(article.createdAt)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-navy/35" aria-hidden="true" />
                {formatNumber(article.readTime)} دقیقه مطالعه
              </span>
              <span className="inline-flex items-center gap-1.5">
                <FileText className="h-3.5 w-3.5 text-navy/35" aria-hidden="true" />
                محتوای آموزشی نمایشی
              </span>
            </div>
          </header>

          <div className="glass mt-6 rounded-[30px] p-2.5">
            <ArticleVisual icon={article.icon} image={article.image} category={article.category} className="h-52 rounded-[22px] sm:h-72" />
          </div>

          <div className="glass mt-6 rounded-[30px] p-6 sm:p-8">
            <div className="space-y-5">
              {article.content.map((paragraph, index) => (
                <p key={index} className="text-[13.5px] leading-9 text-ink/80">{paragraph}</p>
              ))}
            </div>

            <div className="glass-inset mt-8 rounded-[24px] p-5">
              <p className="text-[12.5px] font-semibold text-navy">جمع‌بندی سریع</p>
              <p className="mt-2 text-[12px] leading-7 text-muted">{article.excerpt}</p>
              <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                <Link to="/products" className="btn btn-accent btn-sm">
                  مشاهده محصولات مرتبط
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link to="/contact?type=consultation" className="btn btn-outline btn-sm">
                  پرسش فنی دارید؟ مشاوره بگیرید
                </Link>
              </div>
            </div>

            <p className="mt-5 text-[10.5px] leading-6 text-muted/80">
              این مطلب صرفاً برای آموزش عمومی و در قالب نسخه نمایشی تهیه شده است. برای انتخاب و بهره‌برداری واقعی، دستورالعمل سازنده، استانداردهای پروژه و نظر مهندس مسئول را ملاک قرار دهید.
            </p>
          </div>

          <div className="mt-6">
            <Link to="/articles" className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-[12px] font-semibold text-navy transition-colors hover:bg-white/55">
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
              بازگشت به همه مقالات
            </Link>
          </div>
        </article>

        <aside className="space-y-5 lg:sticky lg:top-[96px]">
          <section className="glass rounded-[28px] p-5" aria-labelledby="article-help-title">
            <span className="section-eyebrow">نیاز به راهنمایی دارید؟</span>
            <h2 id="article-help-title" className="text-[16px] font-black leading-7 text-navy">
              انتخاب موتور را با کارشناسان بررسی کنید
            </h2>
            <p className="mt-2 text-[11.5px] leading-6 text-muted">
              توان، دور، نوع بار و شرایط محیطی پروژه را ثبت کنید تا گزینه‌های مناسب بررسی شود.
            </p>
            <div className="mt-4 flex flex-col gap-2">
              <Link to="/contact?type=consultation" className="btn btn-accent btn-sm">درخواست مشاوره فنی</Link>
              <Link to="/quote" className="btn btn-outline btn-sm">ثبت درخواست استعلام قیمت</Link>
            </div>
          </section>

          {related.length > 0 ? (
            <section className="glass-soft rounded-[28px] p-5" aria-labelledby="related-articles-title">
              <h2 id="related-articles-title" className="text-[13.5px] font-black text-navy">مقالات دیگر</h2>
              <ul className="mt-3 divide-y divide-navy/[0.05]">
                {related.map((item) => (
                  <li key={item.id} className="py-3.5 first:pt-1 last:pb-0">
                    <Link to={`/articles/${item.slug}`} className="group block">
                      <span className="block text-[10.5px] font-medium text-accent-700">{item.category}</span>
                      <span className="mt-1 line-clamp-2 block text-[12px] font-semibold leading-6 text-navy transition-colors group-hover:text-navy-700">{item.title}</span>
                      <span className="mt-1.5 block text-[10px] text-muted">{formatNumber(item.readTime)} دقیقه مطالعه</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </aside>
      </div>
    </div>
  );
}
