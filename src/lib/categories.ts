import type { Category, ID } from '../types';

export interface CategoryNode {
  category: Category;
  depth: number;
  children: CategoryNode[];
}

export interface FlatCategory {
  category: Category;
  depth: number;
}

function sortByOrder(list: Category[]): Category[] {
  return list.slice().sort((a, b) => a.order - b.order || a.name.localeCompare(b.name, 'fa'));
}

/** دسته‌های سطح اول یا دسته‌هایی که والدشان دیگر وجود ندارد. */
export function getRootCategories(categories: Category[]): Category[] {
  const ids = new Set(categories.map((category) => category.id));
  return sortByOrder(categories.filter((category) => !category.parentId || !ids.has(category.parentId)));
}

export function getChildCategories(categories: Category[], parentId: ID | null): Category[] {
  if (parentId === null) return getRootCategories(categories);
  return sortByOrder(categories.filter((category) => category.parentId === parentId));
}

/** ساخت درخت دسته‌بندی‌ها به‌صورت امن (بدون حلقه بی‌پایان در صورت داده خراب). */
export function buildCategoryTree(categories: Category[]): CategoryNode[] {
  const byParent = new Map<string, Category[]>();
  const ids = new Set(categories.map((category) => category.id));
  for (const category of categories) {
    const parentKey = category.parentId && ids.has(category.parentId) ? category.parentId : '__root__';
    const list = byParent.get(parentKey) ?? [];
    list.push(category);
    byParent.set(parentKey, list);
  }

  const visited = new Set<ID>();
  const build = (parentKey: string, depth: number): CategoryNode[] =>
    sortByOrder(byParent.get(parentKey) ?? [])
      .filter((category) => !visited.has(category.id))
      .map((category) => {
        visited.add(category.id);
        return { category, depth, children: build(category.id, depth + 1) };
      });

  const tree = build('__root__', 0);

  // اگر به هر دلیل داده ناسازگار بود و بخشی از دسته‌ها به ریشه نرسیدند، باقی‌مانده را به عنوان ریشه نشان بده.
  const leftovers = sortByOrder(categories.filter((category) => !visited.has(category.id)));
  for (const category of leftovers) {
    visited.add(category.id);
    tree.push({ category, depth: 0, children: [] });
  }
  return tree;
}

/** فهرست تخت دسته‌ها به ترتیب درخت (مناسب منوها و انتخابگرها). */
export function flattenCategoryTree(categories: Category[]): FlatCategory[] {
  const flatten = (nodes: CategoryNode[]): FlatCategory[] =>
    nodes.flatMap((node) => [{ category: node.category, depth: node.depth }, ...flatten(node.children)]);
  return flatten(buildCategoryTree(categories));
}

/** شناسه دسته به همراه همه زیر‌دسته‌ها (برای فیلتر محصولات والد). */
export function getCategoryDescendantIds(categories: Category[], categoryId: ID): ID[] {
  const result = new Set<ID>([categoryId]);
  let changed = true;
  while (changed) {
    changed = false;
    for (const category of categories) {
      if (category.parentId && result.has(category.parentId) && !result.has(category.id)) {
        result.add(category.id);
        changed = true;
      }
    }
  }
  return Array.from(result);
}

/** مسیر دسته از ریشه تا خودش. */
export function getCategoryPath(categories: Category[], categoryId: ID): Category[] {
  const byId = new Map(categories.map((category) => [category.id, category]));
  const path: Category[] = [];
  const seen = new Set<ID>();
  let current = byId.get(categoryId);
  while (current && !seen.has(current.id)) {
    seen.add(current.id);
    path.unshift(current);
    current = current.parentId ? byId.get(current.parentId) : undefined;
  }
  return path;
}

/** آیا candidate در زیرشاخه ancestor قرار دارد؟ */
export function isCategoryDescendant(categories: Category[], candidateId: ID, ancestorId: ID): boolean {
  if (candidateId === ancestorId) return true;
  const byId = new Map(categories.map((category) => [category.id, category]));
  const seen = new Set<ID>();
  let current = byId.get(candidateId);
  while (current?.parentId && !seen.has(current.parentId)) {
    if (current.parentId === ancestorId) return true;
    seen.add(current.parentId);
    current = byId.get(current.parentId);
  }
  return false;
}

/** برچسب دسته با تورفتگی برای selectها. */
export function categoryOptionLabel(category: Category, depth: number): string {
  return depth > 0 ? `${'— '.repeat(depth)}${category.name}` : category.name;
}
