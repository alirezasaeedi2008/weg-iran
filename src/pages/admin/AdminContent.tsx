import { useMemo, useState, type FormEvent } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { ARTICLE_CATEGORY_OPTIONS } from '../../data/constants';
import { cn } from '../../lib/cn';
import { formatDate, formatNumber } from '../../lib/format';
import type { Article, ArticleIconKey } from '../../types';
import { Modal } from '../../components/ui/Modal';
import { EmptyState } from '../../components/ui/Primitives';
import { ARTICLE_ICON_OPTIONS, ArticleVisual } from '../../components/visuals/ArticleVisual';
import { ImageUpload } from '../../components/admin/ImageUpload';

interface ArticleForm {
  title: string;
  category: string;
  excerpt: string;
  contentText: string;
  readTime: number;
  icon: ArticleIconKey;
  image?: string;
  published: boolean;
}

const emptyForm: ArticleForm = {
  title: '',
  category: ARTICLE_CATEGORY_OPTIONS[0],
  excerpt: '',
  contentText: '',
  readTime: 5,
  icon: 'selection',
  image: undefined,
  published: true,
};

export default function AdminContent() {
  const { db, addArticle, updateArticle, deleteArticle } = useData();
  const toast = useToast();
  const articles = useMemo(
    () => db.articles.slice().sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [db.articles],
  );

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Article | null>(null);
  const [form, setForm] = useState<ArticleForm>(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [deleteTarget, setDeleteTarget] = useState<Article | null>(null);

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm);
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (article: Article) => {
    setEditing(article);
    setForm({
      title: article.title,
      category: article.category,
      excerpt: article.excerpt,
      contentText: article.content.join('\n\n'),
      readTime: article.readTime,
      icon: article.icon,
      image: article.image,
      published: article.published,
    });
    setErrors({});
    setModalOpen(true);
  };

  const updateField = <K extends keyof ArticleForm>(field: K, value: ArticleForm[K]) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const next: Record<string, string> = {};
    if (form.title.trim().length < 5) next.title = 'عنوان مقاله را کامل وارد کنید (حداقل ۵ کاراکتر).';
    if (form.excerpt.trim().length < 20) next.excerpt = 'خلاصه مقاله را وارد کنید (حداقل ۲۰ کاراکتر).';
    if (form.contentText.trim().length < 80) next.contentText = 'متن مقاله باید حداقل ۸۰ کاراکتر باشد.';
    if (!Number.isFinite(form.readTime) || form.readTime < 1 || form.readTime > 60) next.readTime = 'زمان مطالعه باید بین ۱ تا ۶۰ دقیقه باشد.';
    if (!form.category) next.category = 'دسته‌بندی مقاله را انتخاب کنید.';
    const cleaned = Object.fromEntries(Object.entries(next).filter(([, value]) => value));
    if (Object.keys(cleaned).length > 0) {
      setErrors(cleaned);
      return;
    }
    const paragraphs = form.contentText
      .split(/\n\s*\n/)
      .map((paragraph) => paragraph.trim())
      .filter(Boolean);
    const data = {
      title: form.title.trim(),
      category: form.category,
      excerpt: form.excerpt.trim(),
      content: paragraphs,
      readTime: Math.max(1, Math.round(Number(form.readTime))),
      icon: form.icon,
      image: form.image || undefined,
      published: form.published,
    };
    if (editing) {
      updateArticle(editing.id, data);
      toast.success(`مقاله «${data.title}» ویرایش شد.`);
    } else {
      addArticle(data);
      toast.success(`مقاله «${data.title}» اضافه شد.`);
    }
    setModalOpen(false);
    setEditing(null);
  };

  const handleTogglePublished = (article: Article) => {
    updateArticle(article.id, { published: !article.published });
    toast.success(article.published ? 'مقاله از حالت انتشار خارج شد.' : 'مقاله منتشر شد.');
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    deleteArticle(deleteTarget.id);
    toast.success(`مقاله «${deleteTarget.title}» حذف شد.`);
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-[20px] font-black leading-[1.7] text-navy sm:text-[23px]">مدیریت محتوا (مقالات)</h2>
        <p className="mt-1.5 text-[12.5px] leading-6 text-muted">
          مقالات و راهنماهای فنی صفحه «مقالات» و صفحه اصلی را مدیریت کنید. فقط مقالات منتشرشده در فروشگاه نمایش داده می‌شوند.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[11.5px] text-muted">
          {formatNumber(articles.length)} مقاله · {formatNumber(articles.filter((a) => a.published).length)} منتشرشده
        </p>
        <button type="button" onClick={openAdd} className="btn btn-accent btn-sm self-start sm:self-auto">
          <Plus className="h-4 w-4" aria-hidden="true" />
          افزودن مقاله جدید
        </button>
      </div>

      {articles.length === 0 ? (
        <EmptyState
          icon={<Plus className="h-6 w-6" aria-hidden="true" />}
          title="هنوز مقاله‌ای ثبت نشده است"
          description="اولین مقاله آموزشی یا راهنمای فنی را اضافه و منتشر کنید."
          action={<button type="button" onClick={openAdd} className="btn btn-accent">افزودن مقاله جدید</button>}
        />
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table min-w-[920px]">
            <thead>
              <tr>
                <th>مقاله</th>
                <th>دسته‌بندی</th>
                <th>زمان مطالعه</th>
                <th>تاریخ انتشار</th>
                <th>وضعیت انتشار</th>
                <th>عملیات</th>
              </tr>
            </thead>
            <tbody>
              {articles.map((article) => (
                <tr key={article.id}>
                  <td>
                    <div className="flex items-center gap-3">
                      <span className="block h-12 w-16 shrink-0 overflow-hidden rounded-xl border border-white/70 bg-white/60">
                        <ArticleVisual icon={article.icon} image={article.image} className="h-full w-full" />
                      </span>
                      <div className="min-w-0">
                        <p className="line-clamp-1 max-w-[320px] text-[12.5px] font-bold text-ink">{article.title}</p>
                        <p className="mt-1 line-clamp-2 max-w-[320px] text-[10.5px] leading-5 text-muted">{article.excerpt}</p>
                        <p className="mt-1 font-mono text-[10px] text-muted/80" dir="ltr">/articles/{article.slug}</p>
                      </div>
                    </div>
                  </td>
                  <td><span className="badge badge-navy">{article.category}</span></td>
                  <td className="whitespace-nowrap text-[12px] text-ink">{formatNumber(article.readTime)} دقیقه</td>
                  <td className="whitespace-nowrap text-[11.5px] text-muted">{formatDate(article.createdAt)}</td>
                  <td>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={article.published}
                      onClick={() => handleTogglePublished(article)}
                      className="inline-flex items-center gap-2 rounded-lg px-1 py-1 text-[11.5px] font-bold"
                    >
                      <span className={cn('relative h-5 w-9 rounded-full transition-colors', article.published ? 'bg-success-500' : 'bg-slate-300')} aria-hidden="true">
                        <span className={cn('absolute top-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-all', article.published ? 'right-[18px]' : 'right-0.5')} />
                      </span>
                      <span className={article.published ? 'text-success-700' : 'text-muted'}>{article.published ? 'منتشرشده' : 'پیش‌نویس'}</span>
                    </button>
                  </td>
                  <td>
                    <div className="flex items-center gap-1.5">
                      <button type="button" onClick={() => openEdit(article)} className="btn btn-outline btn-sm px-2.5">
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        ویرایش
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(article)}
                        className="icon-btn h-9 w-9 text-danger-600 hover:bg-danger-50 hover:text-danger-700"
                        aria-label={`حذف مقاله ${article.title}`}
                        title="حذف مقاله"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="text-[11px] leading-6 text-muted">
        نامک (Slug) مقاله به‌صورت خودکار از عنوان ساخته می‌شود و پس از ایجاد ثابت می‌ماند. محتوای مقالات نمایشی و آموزشی است.
      </p>

      <Modal
        open={modalOpen}
        onClose={() => { setModalOpen(false); setEditing(null); }}
        title={editing ? 'ویرایش مقاله' : 'افزودن مقاله جدید'}
        size="xl"
      >
        <form onSubmit={handleSubmit} noValidate className="grid gap-3.5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="article-title" className="label">عنوان مقاله <span className="text-danger-500">*</span></label>
            <input id="article-title" type="text" value={form.title} onChange={(event) => updateField('title', event.target.value)} className="input" placeholder="عنوان جذاب و گویا" aria-invalid={Boolean(errors.title)} />
            {errors.title ? <p role="alert" className="mt-1.5 text-[11.5px] font-medium text-danger-600">{errors.title}</p> : null}
          </div>
          <div className="sm:col-span-2">
            <ImageUpload
              label="تصویر شاخص مقاله"
              value={form.image}
              onChange={(value) => updateField('image', value)}
              hint="در کارت مقاله، صفحه مقالات و ابتدای صفحه مقاله نمایش داده می‌شود. در صورت عدم آپلود، طرح گرافیکی پیش‌فرض بر اساس آیکون انتخاب می‌شود."
              maxDimension={1000}
              quality={0.78}
              aspectClass="aspect-[16/9]"
            />
          </div>
          <div>
            <label htmlFor="article-category" className="label">دسته‌بندی <span className="text-danger-500">*</span></label>
            <select id="article-category" value={form.category} onChange={(event) => updateField('category', event.target.value)} className="select">
              {Array.from(new Set([...ARTICLE_CATEGORY_OPTIONS, form.category])).map((category) => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
            {errors.category ? <p role="alert" className="mt-1.5 text-[11.5px] font-medium text-danger-600">{errors.category}</p> : null}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="article-icon" className="label">آیکون جلد</label>
              <select id="article-icon" value={form.icon} onChange={(event) => updateField('icon', event.target.value as ArticleIconKey)} className="select">
                {ARTICLE_ICON_OPTIONS.map((option) => (
                  <option key={option.key} value={option.key}>{option.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="article-time" className="label">زمان مطالعه (دقیقه)</label>
              <input
                id="article-time"
                type="number"
                min={1}
                max={60}
                step={1}
                value={String(form.readTime)}
                onChange={(event) => updateField('readTime', event.target.value === '' ? 0 : Number(event.target.value))}
                className="input"
                aria-invalid={Boolean(errors.readTime)}
              />
              {errors.readTime ? <p role="alert" className="mt-1.5 text-[11.5px] font-medium text-danger-600">{errors.readTime}</p> : null}
            </div>
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="article-excerpt" className="label">خلاصه مقاله <span className="text-danger-500">*</span></label>
            <textarea id="article-excerpt" value={form.excerpt} onChange={(event) => updateField('excerpt', event.target.value)} className="textarea min-h-[4.5rem]" placeholder="خلاصه‌ای کوتاه که در کارت مقاله و ابتدای صفحه نمایش داده می‌شود." aria-invalid={Boolean(errors.excerpt)} />
            {errors.excerpt ? <p role="alert" className="mt-1.5 text-[11.5px] font-medium text-danger-600">{errors.excerpt}</p> : null}
          </div>
          <div className="sm:col-span-2">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="article-content" className="label mb-0">متن کامل مقاله <span className="text-danger-500">*</span></label>
              <span className="text-[10.5px] text-muted">{formatNumber(form.contentText.length)} کاراکتر</span>
            </div>
            <textarea
              id="article-content"
              value={form.contentText}
              onChange={(event) => updateField('contentText', event.target.value)}
              className="textarea mt-1.5 min-h-[15rem] font-normal"
              placeholder={'پاراگراف اول مقاله…\n\nپاراگراف دوم مقاله…\n\nبرای ایجاد پاراگراف جدید، یک خط خالی بین متن‌ها قرار دهید.'}
              aria-invalid={Boolean(errors.contentText)}
            />
            {errors.contentText ? <p role="alert" className="mt-1.5 text-[11.5px] font-medium text-danger-600">{errors.contentText}</p> : null}
            <p className="mt-1.5 text-[10.5px] leading-5 text-muted">پاراگراف‌ها با یک خط خالی از هم جدا می‌شوند. متن را کوتاه و کاربردی نگه دارید.</p>
          </div>
          <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-white/60 bg-white/45 px-3.5 py-3 text-[12.5px] font-medium text-ink sm:col-span-2">
            <input type="checkbox" checked={form.published} onChange={(event) => updateField('published', event.target.checked)} className="h-4 w-4 rounded border-line accent-navy" />
            انتشار مقاله در فروشگاه (در صورت غیرفعال بودن، به‌صورت پیش‌نویس ذخیره می‌شود)
          </label>
          <div className="flex flex-col-reverse gap-2 border-t border-navy/[0.06] pt-4 sm:col-span-2 sm:flex-row sm:justify-end">
            <button type="button" onClick={() => { setModalOpen(false); setEditing(null); }} className="btn btn-outline">انصراف</button>
            <button type="submit" className="btn btn-accent">{editing ? 'ذخیره تغییرات مقاله' : 'افزودن مقاله'}</button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="حذف مقاله"
        size="md"
        footer={
          <>
            <button type="button" onClick={() => setDeleteTarget(null)} className="btn btn-outline btn-sm">انصراف</button>
            <button type="button" onClick={handleDelete} className="btn btn-danger btn-sm">
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              حذف مقاله
            </button>
          </>
        }
      >
        <p className="text-sm leading-7 text-muted">
          آیا از حذف مقاله «<strong className="font-bold text-ink">{deleteTarget?.title}</strong>» مطمئن هستید؟ این مقاله از صفحه مقالات و صفحه اصلی حذف می‌شود و قابل بازگشت نیست.
        </p>
      </Modal>
    </div>
  );
}
