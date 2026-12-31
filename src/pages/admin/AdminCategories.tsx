import { useState, type FormEvent } from 'react';
import { CornerDownLeft, Pencil, Plus, Trash2 } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import {
  categoryOptionLabel,
  flattenCategoryTree,
  getCategoryDescendantIds,
  getRootCategories,
  isCategoryDescendant,
} from '../../lib/categories';
import { formatNumber } from '../../lib/format';
import type { Category, CategoryIconKey } from '../../types';
import { Modal } from '../../components/ui/Modal';
import { CATEGORY_ICON_OPTIONS, CategoryIcon } from '../../components/visuals/CategoryIcon';

interface CategoryForm {
  name: string;
  description: string;
  icon: CategoryIconKey;
  parentId: string;
  order: number;
}

export default function AdminCategories() {
  const { db, addCategory, updateCategory, deleteCategory } = useData();
  const toast = useToast();
  const categories = db.categories.slice();
  const flatCategories = flattenCategoryTree(categories);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [form, setForm] = useState<CategoryForm>({ name: '', description: '', icon: 'threePhase', parentId: '', order: 1 });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);

  const productCount = (categoryId: string) => {
    const ids = new Set(getCategoryDescendantIds(categories, categoryId));
    return db.products.filter((p) => ids.has(p.categoryId)).length;
  };
  const childCount = (categoryId: string) => categories.filter((c) => c.parentId === categoryId).length;
  const parentName = (category: Category) => categories.find((c) => c.id === category.parentId)?.name;

  const nextOrderForParent = (parentId: string | null) => {
    const siblings = parentId ? categories.filter((c) => c.parentId === parentId) : getRootCategories(categories);
    return siblings.reduce((max, item) => Math.max(max, item.order), 0) + 1;
  };

  const openAdd = (parentId: string | null = null) => {
    setEditing(null);
    setForm({ name: '', description: '', icon: 'threePhase', parentId: parentId ?? '', order: nextOrderForParent(parentId) });
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (category: Category) => {
    setEditing(category);
    setForm({
      name: category.name,
      description: category.description,
      icon: category.icon,
      parentId: category.parentId ?? '',
      order: category.order,
    });
    setErrors({});
    setModalOpen(true);
  };

  const parentOptions = flatCategories.filter(({ category }) => {
    if (!editing) return true;
    return !isCategoryDescendant(categories, category.id, editing.id);
  });

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const next: Record<string, string> = {};
    if (form.name.trim().length < 3) next.name = 'نام دسته‌بندی را کامل وارد کنید (حداقل ۳ کاراکتر).';
    if (form.description.trim().length < 10) next.description = 'توضیح دسته‌بندی را وارد کنید (حداقل ۱۰ کاراکتر).';
    if (!Number.isFinite(form.order) || form.order < 0) next.order = 'ترتیب نمایش باید صفر یا بزرگ‌تر باشد.';
    if (form.parentId) {
      const parent = categories.find((c) => c.id === form.parentId);
      if (!parent) next.parentId = 'دسته‌بندی والد پیدا نشد.';
      else if (editing && isCategoryDescendant(categories, form.parentId, editing.id)) {
        next.parentId = 'دسته‌بندی والد نمی‌تواند خود این دسته یا یکی از زیر‌دسته‌های آن باشد.';
      }
    }
    const cleaned = Object.fromEntries(Object.entries(next).filter(([, value]) => value));
    if (Object.keys(cleaned).length > 0) {
      setErrors(cleaned);
      return;
    }
    const data = {
      name: form.name.trim(),
      description: form.description.trim(),
      icon: form.icon,
      parentId: form.parentId || null,
      order: Math.floor(Number(form.order)),
    };
    if (editing) {
      updateCategory(editing.id, data);
      toast.success(`دسته‌بندی «${data.name}» ویرایش شد.`);
    } else {
      addCategory(data);
      toast.success(`دسته‌بندی «${data.name}» اضافه شد.`);
    }
    setModalOpen(false);
    setEditing(null);
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    const result = deleteCategory(deleteTarget.id);
    if (!result.ok) {
      toast.error(result.message ?? 'حذف دسته‌بندی ممکن نیست.');
      setDeleteTarget(null);
      return;
    }
    toast.success(`دسته‌بندی «${deleteTarget.name}» حذف شد.`);
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-[20px] font-black leading-[1.7] text-navy sm:text-[23px]">مدیریت دسته‌بندی‌ها</h2>
          <p className="mt-1.5 text-[12.5px] leading-6 text-muted">
            دسته‌بندی‌های چندسطحی (مانند دیجی‌کالا) بسازید: هر دسته می‌تواند زیر‌دسته داشته باشد و محصولات در دسته‌های والد شامل زیر‌دسته‌ها هم می‌شوند.
          </p>
        </div>
        <button type="button" onClick={() => openAdd(null)} className="btn btn-accent btn-sm self-start sm:self-auto">
          <Plus className="h-4 w-4" aria-hidden="true" />
          افزودن دسته‌بندی
        </button>
      </div>

      <div className="admin-table-wrap">
        <table className="admin-table min-w-[860px]">
          <thead>
            <tr>
              <th>دسته‌بندی</th>
              <th>والد</th>
              <th>سطح</th>
              <th>ترتیب نمایش</th>
              <th>تعداد محصول</th>
              <th>عملیات</th>
            </tr>
          </thead>
          <tbody>
            {flatCategories.map(({ category, depth }) => {
              const count = productCount(category.id);
              const children = childCount(category.id);
              return (
                <tr key={category.id}>
                  <td>
                    <div className="flex items-start gap-3" style={{ paddingRight: `${depth * 22}px` }}>
                      {depth > 0 ? (
                        <CornerDownLeft className="mt-2.5 h-3.5 w-3.5 shrink-0 text-navy/30" aria-hidden="true" />
                      ) : null}
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-navy-50 text-navy">
                        <CategoryIcon icon={category.icon} className="h-[18px] w-[18px]" />
                      </span>
                      <div className="min-w-0">
                        <p className="flex flex-wrap items-center gap-1.5 text-[12.5px] font-bold text-ink">
                          {category.name}
                          {children > 0 ? <span className="badge badge-muted">{formatNumber(children)} زیر‌دسته</span> : null}
                        </p>
                        <p className="mt-1 line-clamp-2 max-w-[360px] text-[11px] leading-5 text-muted">{category.description}</p>
                      </div>
                    </div>
                  </td>
                  <td className="text-[12px] text-muted">{parentName(category) ?? 'دسته اصلی'}</td>
                  <td>
                    <span className="badge badge-navy">سطح {formatNumber(depth + 1)}</span>
                  </td>
                  <td className="text-[12px] font-bold text-ink">{formatNumber(category.order)}</td>
                  <td>
                    <span className="badge badge-navy">{formatNumber(count)} محصول</span>
                  </td>
                  <td>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button type="button" onClick={() => openAdd(category.id)} className="btn btn-outline btn-sm px-2.5" title="افزودن زیر‌دسته">
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        زیر‌دسته
                      </button>
                      <button type="button" onClick={() => openEdit(category)} className="btn btn-outline btn-sm px-2.5">
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        ویرایش
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(category)}
                        className="icon-btn h-9 w-9 text-danger-600 hover:bg-danger-50 hover:text-danger-700"
                        aria-label={`حذف دسته‌بندی ${category.name}`}
                        title="حذف دسته‌بندی"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <p className="text-[11px] leading-6 text-muted">
        حذف دسته زمانی امکان‌پذیر است که نه محصولی در آن باشد و نه زیر‌دسته‌ای داشته باشد. با انتخاب یک دسته والد در فروشگاه، محصولات زیر‌دسته‌های آن نیز نمایش داده می‌شوند.
      </p>

      <Modal
        open={modalOpen}
        onClose={() => { setModalOpen(false); setEditing(null); }}
        title={editing ? 'ویرایش دسته‌بندی' : form.parentId ? 'افزودن زیر‌دسته جدید' : 'افزودن دسته‌بندی جدید'}
        size="md"
      >
        <form onSubmit={handleSubmit} noValidate className="grid gap-3.5">
          <div>
            <label htmlFor="cat-name" className="label">نام دسته‌بندی <span className="text-danger-500">*</span></label>
            <input
              id="cat-name"
              type="text"
              value={form.name}
              onChange={(event) => { setForm((prev) => ({ ...prev, name: event.target.value })); setErrors((prev) => ({ ...prev, name: '' })); }}
              className="input"
              placeholder="مثلاً الکتروموتور دور پایین"
              aria-invalid={Boolean(errors.name)}
            />
            {errors.name ? <p role="alert" className="mt-1.5 text-[11.5px] font-medium text-danger-600">{errors.name}</p> : null}
          </div>

          <div>
            <label htmlFor="cat-parent" className="label">دسته‌بندی والد</label>
            <select
              id="cat-parent"
              value={form.parentId}
              onChange={(event) => {
                const parentId = event.target.value;
                setForm((prev) => ({
                  ...prev,
                  parentId,
                  order: editing ? prev.order : nextOrderForParent(parentId || null),
                }));
                setErrors((prev) => ({ ...prev, parentId: '' }));
              }}
              className="select"
              aria-invalid={Boolean(errors.parentId)}
            >
              <option value="">بدون والد (دسته اصلی — سطح ۱)</option>
              {parentOptions.map(({ category, depth }) => (
                <option key={category.id} value={category.id}>
                  {categoryOptionLabel(category, depth)}
                </option>
              ))}
            </select>
            <p className="mt-1.5 text-[10.5px] leading-5 text-muted">
              برای ساخت ساختار چندسطحی، دسته والد را انتخاب کنید. زیر‌دسته‌ها در منوی فروشگاه زیر دسته والد نمایش داده می‌شوند.
            </p>
            {errors.parentId ? <p role="alert" className="mt-1.5 text-[11.5px] font-medium text-danger-600">{errors.parentId}</p> : null}
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2">
            <div>
              <label htmlFor="cat-icon" className="label">آیکون دسته‌بندی</label>
              <select
                id="cat-icon"
                value={form.icon}
                onChange={(event) => setForm((prev) => ({ ...prev, icon: event.target.value as CategoryIconKey }))}
                className="select"
              >
                {CATEGORY_ICON_OPTIONS.map((option) => (
                  <option key={option.key} value={option.key}>{option.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="cat-order" className="label">ترتیب نمایش</label>
              <input
                id="cat-order"
                type="number"
                min={0}
                step={1}
                value={String(form.order)}
                onChange={(event) => { setForm((prev) => ({ ...prev, order: event.target.value === '' ? 0 : Number(event.target.value) })); setErrors((prev) => ({ ...prev, order: '' })); }}
                className="input"
                aria-invalid={Boolean(errors.order)}
              />
              {errors.order ? <p role="alert" className="mt-1.5 text-[11.5px] font-medium text-danger-600">{errors.order}</p> : null}
            </div>
          </div>

          <div>
            <label htmlFor="cat-description" className="label">توضیح کوتاه <span className="text-danger-500">*</span></label>
            <textarea
              id="cat-description"
              value={form.description}
              onChange={(event) => { setForm((prev) => ({ ...prev, description: event.target.value })); setErrors((prev) => ({ ...prev, description: '' })); }}
              className="textarea min-h-[5rem]"
              placeholder="کاربرد اصلی این دسته‌بندی را در یک یا دو جمله بنویسید."
              aria-invalid={Boolean(errors.description)}
            />
            {errors.description ? <p role="alert" className="mt-1.5 text-[11.5px] font-medium text-danger-600">{errors.description}</p> : null}
          </div>

          <div className="flex flex-col-reverse gap-2 border-t border-navy/[0.06] pt-4 sm:flex-row sm:justify-end">
            <button type="button" onClick={() => { setModalOpen(false); setEditing(null); }} className="btn btn-outline">انصراف</button>
            <button type="submit" className="btn btn-accent">{editing ? 'ذخیره تغییرات' : 'افزودن دسته‌بندی'}</button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="حذف دسته‌بندی"
        size="md"
        footer={
          <>
            <button type="button" onClick={() => setDeleteTarget(null)} className="btn btn-outline btn-sm">انصراف</button>
            <button type="button" onClick={handleDelete} className="btn btn-danger btn-sm">
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              حذف دسته‌بندی
            </button>
          </>
        }
      >
        <p className="text-sm leading-7 text-muted">
          آیا از حذف دسته‌بندی «<strong className="font-bold text-ink">{deleteTarget?.name}</strong>» مطمئن هستید؟
          {deleteTarget && childCount(deleteTarget.id) > 0
            ? ` این دسته ${formatNumber(childCount(deleteTarget.id))} زیر‌دسته دارد؛ برای حذف، ابتدا زیر‌دسته‌ها را حذف یا منتقل کنید.`
            : deleteTarget && productCount(deleteTarget.id) > 0
              ? ` این دسته ${formatNumber(productCount(deleteTarget.id))} محصول دارد؛ برای حذف، ابتدا محصولات آن را به دسته‌بندی دیگری منتقل کنید.`
              : ' این دسته محصولی ندارد و با حذف آن از منو و صفحه اصلی نیز حذف می‌شود.'}
        </p>
      </Modal>
    </div>
  );
}
