import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  ArrowLeft,
  ChevronDown,
  GitCompareArrows,
  Heart,
  Menu,
  Phone,
  Search,
  UserRound,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useStore } from '../../context/StoreContext';
import { DEMO_CONTACT } from '../../data/constants';
import { cn } from '../../lib/cn';
import { formatNumber } from '../../lib/format';
import { flattenCategoryTree, getCategoryDescendantIds } from '../../lib/categories';
import { CategoryIcon } from '../visuals/CategoryIcon';
import { HeaderSearch } from './HeaderSearch';
import { Logo } from './Logo';

function CountDot({ value }: { value: number }) {
  if (value <= 0) return null;
  return (
    <span className="absolute -left-0.5 -top-0.5 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-accent px-1 text-[9.5px] font-black leading-none text-navy ring-2 ring-white/85">
      {formatNumber(value)}
    </span>
  );
}

const primaryLinks = [
  { to: '/products', label: 'محصولات' },
  { to: '/quote', label: 'استعلام قیمت' },
  { to: '/compare', label: 'مقایسه' },
  { to: '/articles', label: 'مقالات' },
  { to: '/about', label: 'درباره ما' },
  { to: '/contact', label: 'تماس' },
];

const drawerLinks = [
  { to: '/products', label: 'محصولات' },
  { to: '/quote', label: 'استعلام قیمت' },
  { to: '/compare', label: 'مقایسه محصولات' },
  { to: '/articles', label: 'مقالات فنی' },
  { to: '/about', label: 'درباره ما' },
  { to: '/contact', label: 'تماس با ما' },
];

export function Header() {
  const { db } = useData();
  const { isLoggedIn } = useAuth();
  const { wishlistCount, compareCount } = useStore();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const categoryRef = useRef<HTMLDivElement>(null);

  const categories = db.categories.slice().sort((a, b) => a.order - b.order);
  const flatCategories = flattenCategoryTree(categories);
  const activeProducts = db.products.filter((p) => p.active);
  const categoryCount = (categoryId: string) => {
    const ids = new Set(getCategoryDescendantIds(categories, categoryId));
    return activeProducts.filter((p) => ids.has(p.categoryId)).length;
  };

  useEffect(() => {
    setMobileOpen(false);
    setCategoriesOpen(false);
    setSearchOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!categoriesOpen) return;
    const onPointerDown = (event: MouseEvent) => {
      if (categoryRef.current && !categoryRef.current.contains(event.target as Node)) setCategoriesOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setCategoriesOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [categoriesOpen]);

  useEffect(() => {
    if (!mobileOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen]);

  const desktopLinkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      'inline-flex h-9 items-center whitespace-nowrap rounded-full px-3.5 text-[13px] transition-all duration-300',
      isActive
        ? 'bg-brand font-semibold text-white shadow-[0_10px_24px_-14px_rgba(13,41,90,0.85)]'
        : 'font-medium text-ink/65 hover:bg-white/50 hover:text-navy',
    );

  return (
    <>
      <header className="sticky top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4">
        <div className="mx-auto max-w-[1240px]">
          <div className="glass-nav rounded-[22px] px-2 sm:px-3">
            <div className="flex h-[58px] items-center gap-1.5 sm:h-[62px]">
              <button
                type="button"
                className="icon-btn -ms-1 lg:hidden"
                onClick={() => setMobileOpen(true)}
                aria-label="باز کردن منوی اصلی"
                aria-expanded={mobileOpen}
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </button>

              <Logo className="shrink-0" />

              <nav className="mx-auto hidden items-center gap-0.5 lg:flex" aria-label="ناوبری اصلی">
                <div ref={categoryRef} className="relative">
                  <div className="flex items-center rounded-full transition-colors duration-300 hover:bg-white/50">
                    <NavLink to="/products" className={({ isActive }) => cn(desktopLinkClass({ isActive }), 'ps-4 pe-1.5')}>
                      محصولات
                    </NavLink>
                    <button
                      type="button"
                      onClick={() => setCategoriesOpen((prev) => !prev)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full text-navy/50 transition-colors hover:bg-white/70 hover:text-navy"
                      aria-label="دسته‌بندی محصولات"
                      aria-expanded={categoriesOpen}
                      aria-haspopup="true"
                    >
                      <ChevronDown className={cn('h-3.5 w-3.5 transition-transform duration-300', categoriesOpen && 'rotate-180')} aria-hidden="true" />
                    </button>
                  </div>

                  {categoriesOpen ? (
                    <div className="glass-strong modal-scroll absolute right-0 top-full z-50 mt-3 max-h-[70vh] w-[330px] overflow-y-auto rounded-[24px] p-2.5 animate-modal-in">
                      <p className="px-3 pb-2 pt-1.5 text-[11px] font-medium text-muted">دسته‌بندی محصولات</p>
                      <div className="space-y-0.5">
                        {flatCategories.map(({ category, depth }) => {
                          const count = categoryCount(category.id);
                          return (
                            <Link
                              key={category.id}
                              to={`/products?category=${category.slug}`}
                              className="group flex items-center gap-3 rounded-[18px] px-3 py-2.5 transition-colors hover:bg-white/70"
                              style={{ paddingRight: `${12 + depth * 18}px` }}
                            >
                              {depth === 0 ? (
                                <span className="glass-inset flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-navy">
                                  <CategoryIcon icon={category.icon} className="h-4 w-4" />
                                </span>
                              ) : (
                                <span className="flex h-9 w-4 shrink-0 items-center justify-center" aria-hidden="true">
                                  <span className="h-1.5 w-1.5 rounded-full bg-navy/25" />
                                </span>
                              )}
                              <span className="min-w-0 flex-1">
                                <span className={cn('block text-navy', depth === 0 ? 'text-[13px] font-semibold' : 'text-[12px] font-medium')}>{category.name}</span>
                                <span className="mt-0.5 block text-[10.5px] text-muted">{formatNumber(count)} محصول نمایشی</span>
                              </span>
                              <ArrowLeft className="h-3.5 w-3.5 text-navy/25 transition-transform duration-300 group-hover:-translate-x-0.5 group-hover:text-navy" aria-hidden="true" />
                            </Link>
                          );
                        })}
                      </div>
                      <Link
                        to="/products"
                        className="mt-1.5 flex items-center justify-between rounded-[18px] bg-brand px-4 py-3 text-[12.5px] font-semibold text-white transition-colors hover:bg-brand-700"
                      >
                        مشاهده همه محصولات
                        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    </div>
                  ) : null}
                </div>

                {primaryLinks.slice(1).map((link) => (
                  <NavLink key={link.to} to={link.to} className={desktopLinkClass}>
                    {link.label}
                  </NavLink>
                ))}
              </nav>

              <div className="ms-auto flex items-center gap-0.5 lg:ms-0">
                <button
                  type="button"
                  onClick={() => setSearchOpen(true)}
                  className="icon-btn"
                  aria-label="جستجوی محصولات"
                >
                  <Search className="h-[18px] w-[18px]" aria-hidden="true" />
                </button>
                <Link to="/compare" className="icon-btn relative hidden md:inline-flex" aria-label={`مقایسه محصولات (${formatNumber(compareCount)} مورد)`}>
                  <GitCompareArrows className="h-[18px] w-[18px]" aria-hidden="true" />
                  <CountDot value={compareCount} />
                </Link>
                <Link to="/wishlist" className="icon-btn relative hidden md:inline-flex" aria-label={`علاقه‌مندی‌ها (${formatNumber(wishlistCount)} مورد)`}>
                  <Heart className="h-[18px] w-[18px]" aria-hidden="true" />
                  <CountDot value={wishlistCount} />
                </Link>
                <Link to="/account" className="icon-btn hidden sm:inline-flex" aria-label={isLoggedIn ? 'حساب کاربری' : 'ورود یا حساب کاربری'} title={isLoggedIn ? 'حساب کاربری' : 'ورود با شماره موبایل'}>
                  <UserRound className="h-[18px] w-[18px]" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </header>

      <HeaderSearch open={searchOpen} onClose={() => setSearchOpen(false)} />

      {mobileOpen ? (
        <div className="fixed inset-0 z-[95] lg:hidden" role="dialog" aria-modal="true" aria-label="منوی موبایل">
          <div className="absolute inset-0 bg-navy/15 backdrop-blur-md" onClick={() => setMobileOpen(false)} />
          <aside className="glass-strong absolute inset-y-0 right-0 flex w-[88%] max-w-sm flex-col overflow-hidden rounded-s-[32px] animate-drawer-in">
            <div className="flex items-center justify-between gap-2 px-5 pb-4 pt-5">
              <Logo />
              <button type="button" onClick={() => setMobileOpen(false)} className="icon-btn bg-white/45" aria-label="بستن منو">
                <X className="h-[18px] w-[18px]" aria-hidden="true" />
              </button>
            </div>

            <div className="modal-scroll flex-1 overflow-y-auto px-5 pb-6">
              <nav aria-label="ناوبری موبایل" className="space-y-0.5">
                {drawerLinks.map((link) => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center justify-between rounded-2xl px-3 py-3 text-[15px] transition-colors',
                        isActive ? 'bg-brand font-bold text-white shadow-[0_10px_24px_-14px_rgba(13,41,90,0.8)]' : 'font-medium text-ink/75 hover:bg-white/45 hover:text-navy',
                      )
                    }
                  >
                    {link.label}
                    <ArrowLeft className="h-4 w-4 text-navy/30" aria-hidden="true" />
                  </NavLink>
                ))}
              </nav>

              <div className="my-5 h-px bg-navy/[0.07]" />

              <p className="mb-2 px-3 text-[11px] font-medium text-muted">دسته‌بندی محصولات</p>
              <div className="space-y-0.5">
                {flatCategories.map(({ category, depth }) => (
                  <Link
                    key={category.id}
                    to={`/products?category=${category.slug}`}
                    className="flex items-center gap-3 rounded-2xl px-3 py-2.5 transition-colors hover:bg-white/55"
                    style={{ paddingRight: `${12 + depth * 18}px` }}
                  >
                    {depth === 0 ? (
                      <span className="glass-inset flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-navy">
                        <CategoryIcon icon={category.icon} className="h-4 w-4" />
                      </span>
                    ) : (
                      <span className="flex h-9 w-4 shrink-0 items-center justify-center" aria-hidden="true">
                        <span className="h-1.5 w-1.5 rounded-full bg-navy/25" />
                      </span>
                    )}
                    <span className={cn('flex-1 text-navy', depth === 0 ? 'text-[13px] font-semibold' : 'text-[12px] font-medium')}>{category.name}</span>
                    <span className="text-[10.5px] text-muted">{formatNumber(categoryCount(category.id))} محصول</span>
                  </Link>
                ))}
              </div>

              <div className="my-5 h-px bg-navy/[0.07]" />

              <div className="flex flex-wrap gap-x-5 gap-y-2 px-3 text-[12.5px] font-medium text-navy/75">
                <Link to="/account" className="transition-colors hover:text-navy">{isLoggedIn ? 'حساب کاربری' : 'ورود / ثبت‌نام'}</Link>
                <Link to="/wishlist" className="transition-colors hover:text-navy">علاقه‌مندی‌ها ({formatNumber(wishlistCount)})</Link>
                <Link to="/compare" className="transition-colors hover:text-navy">مقایسه ({formatNumber(compareCount)})</Link>
                <Link to="/admin" className="text-muted transition-colors hover:text-navy">ورود مدیریت</Link>
              </div>
            </div>

            <div className="space-y-3 border-t border-navy/[0.06] bg-white/30 px-5 py-4">
              <a href={DEMO_CONTACT.phoneHref} className="flex items-center justify-center gap-2 text-[12.5px] font-semibold text-navy">
                <Phone className="h-4 w-4 text-accent-600" aria-hidden="true" />
                <span dir="ltr">{DEMO_CONTACT.phoneDisplay}</span>
                <span className="text-[10px] font-normal text-muted">(نمایشی)</span>
              </a>
              <Link to="/quote" onClick={() => setMobileOpen(false)} className="btn btn-accent w-full">
                ثبت درخواست استعلام قیمت
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </aside>
        </div>
      ) : null}
    </>
  );
}
