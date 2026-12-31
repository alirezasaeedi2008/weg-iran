import { useEffect, useState } from 'react';
import { Link, NavLink, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  BadgeCheck,
  Boxes,
  ChartColumn,
  ClipboardList,
  Image,
  Info,
  LayoutDashboard,
  LogOut,
  Menu,
  Newspaper,
  Package,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Store,
  Users,
  Warehouse,
  X,
} from 'lucide-react';
import { DEMO_ADMIN, useAdminAuth } from '../../context/AdminAuthContext';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { cn } from '../../lib/cn';
import { Logo } from '../../components/layout/Logo';

const adminNav = [
  {
    group: 'نمای کلی',
    items: [
      { to: '/admin', label: 'نمای کلی', Icon: LayoutDashboard, end: true },
      { to: '/admin/reports', label: 'گزارش‌ها و تحلیل', Icon: ChartColumn },
    ],
  },
  {
    group: 'کاتالوگ',
    items: [
      { to: '/admin/products', label: 'مدیریت محصولات', Icon: Package },
      { to: '/admin/categories', label: 'دسته‌بندی‌ها', Icon: Boxes },
      { to: '/admin/brands', label: 'برندها', Icon: BadgeCheck },
      { to: '/admin/inventory', label: 'مدیریت موجودی', Icon: Warehouse },
    ],
  },
  {
    group: 'فروش و مشتریان',
    items: [
      { to: '/admin/orders', label: 'مدیریت سفارش‌ها', Icon: ShoppingBag },
      { to: '/admin/quotes', label: 'مدیریت استعلام‌ها', Icon: ClipboardList },
      { to: '/admin/customers', label: 'مدیریت مشتریان', Icon: Users },
    ],
  },
  {
    group: 'محتوا',
    items: [
      { to: '/admin/content', label: 'مدیریت محتوا (مقالات)', Icon: Newspaper },
      { to: '/admin/banners', label: 'مدیریت بنرها', Icon: Image },
    ],
  },
  {
    group: 'سیستم',
    items: [
      { to: '/admin/users', label: 'کاربران و دسترسی', Icon: ShieldCheck },
      { to: '/admin/settings', label: 'تنظیمات', Icon: Settings },
    ],
  },
];

function pageTitle(pathname: string): string {
  if (pathname === '/admin') return 'نمای کلی';
  if (pathname.startsWith('/admin/products/new')) return 'افزودن محصول جدید';
  if (/^\/admin\/products\/[^/]+\/edit/.test(pathname)) return 'ویرایش محصول';
  const matches = adminNav
    .flatMap((group) => group.items)
    .filter((item) => item.to !== '/admin' && pathname.startsWith(item.to))
    .sort((a, b) => b.to.length - a.to.length);
  return matches[0]?.label ?? 'پنل مدیریت';
}

export default function AdminLayout() {
  const { isAuthenticated, logout } = useAdminAuth();
  const { db } = useData();
  const location = useLocation();
  const navigate = useNavigate();
  const toast = useToast();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const settings = db.settings;
  const currentUser = db.adminUsers.find((user) => user.username === DEMO_ADMIN.username);
  const currentRole = db.adminRoles.find((role) => role.id === currentUser?.roleId);

  useEffect(() => {
    setDrawerOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!drawerOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [drawerOpen]);

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  }

  const handleLogout = () => {
    logout();
    toast.info('از پنل مدیریت خارج شدید.');
    navigate('/admin/login', { replace: true });
  };

  const renderSidebar = (mobile = false) => (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between gap-2 border-b border-navy/[0.06] px-5 pb-3 pt-4">
        <div className="min-w-0">
          <Logo />
          <p className="mt-2 flex items-center gap-1.5 ps-1 text-[10px] font-medium text-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
            <span className="truncate">پنل مدیریت {settings.storeName} · داده نمایشی</span>
          </p>
        </div>
        {mobile ? (
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            className="icon-btn h-9 w-9 shrink-0 bg-white/50"
            aria-label="بستن منوی مدیریت"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : null}
      </div>

      <div className="admin-sidebar-scroll min-h-0 flex-1 overflow-y-auto px-3 py-2">
        <nav aria-label="ناوبری پنل مدیریت" className="space-y-2.5">
          {adminNav.map((group) => (
            <div key={group.group}>
              <p className="mb-1 px-3 text-[10px] font-semibold tracking-wide text-muted/80">{group.group}</p>
              <div className="space-y-0.5">
                {group.items.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      cn(
                        'group relative flex items-center gap-2.5 rounded-2xl px-3 py-[7px] text-[12.5px] transition-all duration-300 ease-apple',
                        isActive
                          ? 'bg-brand font-bold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_12px_26px_-16px_rgba(13,41,90,0.85)]'
                          : 'font-medium text-ink/75 hover:bg-white/60 hover:text-navy',
                      )
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <item.Icon
                          className={cn('h-4 w-4 shrink-0', isActive ? 'text-accent-300' : 'text-muted transition-colors group-hover:text-navy')}
                          aria-hidden="true"
                        />
                        <span className="truncate">{item.label}</span>
                        {isActive ? <span className="ms-auto h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" /> : null}
                      </>
                    )}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>
      </div>

      <div className="px-3 pb-3 pt-1">
        <div className="admin-tile flex items-center justify-between gap-2 px-3 py-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-brand text-[12px] font-black text-accent-300" aria-hidden="true">
              {(currentUser?.name ?? 'مدیر نمایشی').slice(0, 1)}
            </span>
            <span className="min-w-0">
              <span className="block truncate text-[11.5px] font-bold text-ink">{currentUser?.name ?? 'مدیر نمایشی'}</span>
              <span className="block truncate text-[10px] text-muted">{currentRole?.name ?? 'مدیر ارشد'} · {currentUser?.username ?? 'admin'}</span>
            </span>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-danger-50 hover:text-danger-600"
            aria-label="خروج از پنل مدیریت"
            title="خروج"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="relative isolate min-h-screen overflow-x-clip">
      <div className="ambient-bg" aria-hidden="true">
        <span className="ambient-orb orb-blue" />
        <span className="ambient-orb orb-peach" />
        <span className="ambient-orb orb-lilac" />
      </div>

      {drawerOpen ? (
        <div className="fixed inset-0 z-[95] lg:hidden" role="dialog" aria-modal="true" aria-label="منوی مدیریت">
          <div className="absolute inset-0 bg-navy/25 backdrop-blur-md" onClick={() => setDrawerOpen(false)} />
          <aside className="glass-strong absolute inset-y-0 right-0 w-[86%] max-w-[300px] overflow-hidden rounded-s-[30px] animate-drawer-in">
            {renderSidebar(true)}
          </aside>
        </div>
      ) : null}

      <div className="relative z-10 mx-auto max-w-[1680px] p-3 sm:p-4 lg:grid lg:grid-cols-[268px_minmax(0,1fr)] lg:gap-5 lg:p-5">
        <aside className="sticky top-5 hidden h-[calc(100vh-2.5rem)] lg:block">
          <div className="glass-strong h-full overflow-hidden rounded-[30px]">{renderSidebar(false)}</div>
        </aside>

        <div className="min-w-0">
          <header className="glass-nav sticky top-3 z-30 flex h-16 items-center justify-between gap-3 rounded-[22px] px-3 sm:px-4">
            <div className="flex min-w-0 items-center gap-2.5">
              <button type="button" onClick={() => setDrawerOpen(true)} className="icon-btn -ms-1 h-9 w-9 lg:hidden" aria-label="باز کردن منوی مدیریت">
                <Menu className="h-5 w-5" aria-hidden="true" />
              </button>
              <h1 className="truncate text-[14px] font-black text-navy sm:text-[15px]">{pageTitle(location.pathname)}</h1>
            </div>
            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              <span className="chip hidden items-center gap-1.5 text-[10.5px] text-muted md:inline-flex">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
                احراز هویت نمایشی
              </span>
              <Link to="/" className="btn btn-outline btn-sm hidden px-3 sm:inline-flex">
                <Store className="h-4 w-4" aria-hidden="true" />
                فروشگاه
              </Link>
              <button type="button" onClick={handleLogout} className="btn btn-outline btn-sm px-3 text-danger-600" aria-label="خروج از پنل مدیریت">
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">خروج</span>
              </button>
            </div>
          </header>

          <main className="mt-5 min-w-0">
            <Outlet />
          </main>

          <p className="mt-8 flex items-start gap-2 px-1 pb-4 text-[10.5px] leading-6 text-muted/85">
            <Info className="mt-1 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>
              محیط نمایشی: اطلاعات در localStorage همین مرورگر ذخیره می‌شود و ورود با admin / admin123 سمت مرورگر بررسی می‌شود. برای محیط عملیاتی، احراز هویت، نقش‌ها و امنیت داده‌ها باید در بک‌اند (مثلاً Supabase Auth و RLS) پیاده‌سازی شود.
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
