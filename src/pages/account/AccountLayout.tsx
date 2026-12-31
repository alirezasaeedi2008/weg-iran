import { NavLink, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Building2,
  FileText,
  Heart,
  Headphones,
  Info,
  LayoutDashboard,
  LogOut,
  MapPin,
  Package,
  Store,
  UserRound,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { useStore } from '../../context/StoreContext';
import { cn } from '../../lib/cn';
import { formatNumber, formatPhone } from '../../lib/format';
import { normalizePhone } from '../../lib/validation';

const navItems = [
  { to: '/account', label: 'نمای کلی', Icon: LayoutDashboard, end: true },
  { to: '/account/orders', label: 'سفارش‌های من', Icon: Package },
  { to: '/account/quotes', label: 'استعلام‌های من', Icon: FileText },
  { to: '/account/wishlist', label: 'علاقه‌مندی‌ها', Icon: Heart },
  { to: '/account/profile', label: 'اطلاعات شخصی', Icon: UserRound },
  { to: '/account/company', label: 'اطلاعات شرکت', Icon: Building2 },
  { to: '/account/addresses', label: 'نشانی‌های ذخیره‌شده', Icon: MapPin },
  { to: '/account/support', label: 'درخواست‌های پشتیبانی', Icon: Headphones },
];

export default function AccountLayout() {
  const { db } = useData();
  const { wishlistCount } = useStore();
  const { phone, isLoggedIn, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const toast = useToast();

  const currentPhone = normalizePhone(phone ?? '');
  const isOwnPhone = (value?: string) => normalizePhone(value ?? '') === currentPhone;
  const userOrders = db.orders.filter((o) => isOwnPhone(o.phone)).length;
  const userQuotes = db.quotations.filter((q) => isOwnPhone(q.phone)).length;
  const userTickets = db.tickets.filter((t) => (t.phone ? isOwnPhone(t.phone) : currentPhone === '09121234567')).length;

  if (!isLoggedIn) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  const counts: Record<string, number> = {
    '/account/orders': userOrders,
    '/account/quotes': userQuotes,
    '/account/wishlist': wishlistCount,
    '/account/support': userTickets,
  };

  const fullName = db.user.profile.fullName.trim() || 'کاربر';
  const initial = fullName.charAt(0) || 'ک';

  const handleLogout = () => {
    logout();
    toast.info('از حساب کاربری خارج شدید.');
    navigate('/login', { replace: true });
  };

  return (
    <div className="container-page py-7 lg:py-9">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="section-eyebrow">پنل کاربری</span>
          <h1 className="page-title">حساب کاربری</h1>
          <p className="page-lead mt-2.5">سفارش‌ها، استعلام‌ها و اطلاعات حساب خود را در یک نگاه مدیریت کنید.</p>
        </div>
        <div className="hidden items-center gap-3 self-start rounded-full border border-white/65 bg-white/45 py-2 pe-4 ps-2 backdrop-blur-xl sm:flex sm:self-auto lg:hidden">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand text-[13px] font-black text-white">{initial}</span>
          <div>
            <p className="text-[12px] font-semibold leading-5 text-navy">{fullName}</p>
            <p className="text-[10px] leading-4 text-muted" dir="ltr">{formatPhone(currentPhone)}</p>
          </div>
        </div>
      </div>

      <p className="mt-3 inline-flex items-center gap-1.5 text-[10.5px] text-muted/80">
        <Info className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        ورود با شماره موبایل و کد یکبارمصرف نمایشی انجام می‌شود و داده‌های حساب فقط در همین مرورگر ذخیره می‌شوند.
      </p>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[248px_minmax(0,1fr)] xl:gap-8">
        <aside className="hidden lg:block">
          <div className="glass sticky top-[96px] overflow-hidden rounded-[28px] p-2.5">
            <div className="flex items-center gap-3 px-3 pb-3 pt-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand text-[15px] font-black text-white">{initial}</span>
              <div className="min-w-0">
                <p className="truncate text-[13px] font-bold text-navy">{fullName}</p>
                <p className="mt-0.5 truncate text-[10.5px] text-muted">{db.user.company.name || formatPhone(currentPhone)}</p>
              </div>
            </div>

            <div className="h-px bg-navy/[0.05]" />

            <nav className="space-y-0.5 py-2.5" aria-label="ناوبری حساب کاربری">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    cn(
                      'flex w-full items-center justify-between gap-2 rounded-[16px] px-3 py-2.5 text-[12.5px] transition-all duration-300',
                      isActive
                        ? 'bg-white/70 font-semibold text-navy shadow-card'
                        : 'font-medium text-ink/65 hover:bg-white/45 hover:text-navy',
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span className="flex items-center gap-2.5 whitespace-nowrap">
                        <item.Icon className={cn('h-4 w-4 shrink-0', isActive ? 'text-accent-600' : 'text-navy/40')} aria-hidden="true" />
                        {item.label}
                      </span>
                      {counts[item.to] > 0 ? (
                        <span className={cn('inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[9.5px] font-bold', isActive ? 'bg-accent/20 text-accent-700' : 'bg-navy/[0.05] text-muted')}>
                          {formatNumber(counts[item.to])}
                        </span>
                      ) : null}
                    </>
                  )}
                </NavLink>
              ))}
            </nav>

            <div className="h-px bg-navy/[0.05]" />

            <NavLink
              to="/products"
              className="mt-2 flex items-center gap-2.5 rounded-[16px] px-3 py-2.5 text-[12px] font-medium text-navy/70 transition-colors hover:bg-white/55 hover:text-navy"
            >
              <Store className="h-4 w-4 text-navy/40" aria-hidden="true" />
              بازگشت به فروشگاه
            </NavLink>
            <button
              type="button"
              onClick={handleLogout}
              className="mt-1 flex w-full items-center gap-2.5 rounded-[16px] px-3 py-2.5 text-start text-[12px] font-medium text-danger-600 transition-colors hover:bg-danger-50"
            >
              <LogOut className="h-4 w-4 text-danger-500" aria-hidden="true" />
              خروج از حساب
            </button>
          </div>
        </aside>

        <div className="min-w-0">
          <div className="mb-5 lg:hidden">
            <div className="glass-soft rounded-[24px] p-2">
              <nav className="no-scrollbar flex gap-1.5 overflow-x-auto" aria-label="ناوبری حساب کاربری موبایل">
                {navItems.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      cn(
                        'inline-flex shrink-0 items-center gap-2 rounded-full px-3.5 py-2.5 text-[12px] transition-all duration-300',
                        isActive ? 'bg-white/80 font-semibold text-navy shadow-card' : 'font-medium text-ink/65 hover:bg-white/50 hover:text-navy',
                      )
                    }
                  >
                    <item.Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    {item.label}
                  </NavLink>
                ))}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex shrink-0 items-center gap-2 rounded-full px-3.5 py-2.5 text-[12px] font-medium text-danger-600 transition-colors hover:bg-danger-50"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  خروج
                </button>
              </nav>
            </div>
          </div>
          <Outlet />
        </div>
      </div>
    </div>
  );
}
