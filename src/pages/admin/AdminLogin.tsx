import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, Info, Loader2, Lock, ShieldCheck, UserRound } from 'lucide-react';
import { DEMO_ADMIN, useAdminAuth } from '../../context/AdminAuthContext';
import { useData } from '../../context/DataContext';
import { useToast } from '../../context/ToastContext';
import { Logo } from '../../components/layout/Logo';

export default function AdminLogin() {
  const { isAuthenticated, login } = useAdminAuth();
  const { db } = useData();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const from = (location.state as { from?: string } | null)?.from || '/admin';

  const [username, setUsername] = useState(DEMO_ADMIN.username);
  const [password, setPassword] = useState(DEMO_ADMIN.password);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (isAuthenticated) return <Navigate to="/admin" replace />;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (loading) return;
    if (!username.trim() || !password) {
      setError('نام کاربری و رمز عبور را وارد کنید.');
      return;
    }
    setError('');
    setLoading(true);
    await new Promise((resolve) => window.setTimeout(resolve, 450));
    const ok = login(username, password);
    setLoading(false);
    if (ok) {
      toast.success('به پنل مدیریت نمایشی خوش آمدید.');
      navigate(from.startsWith('/admin') ? from : '/admin', { replace: true });
    } else {
      setError('نام کاربری یا رمز عبور اشتباه است. از اطلاعات نمایشی زیر استفاده کنید.');
    }
  };

  return (
    <div className="relative isolate flex min-h-screen items-center justify-center overflow-hidden px-4 py-10">
      <div className="ambient-bg" aria-hidden="true">
        <span className="ambient-orb orb-blue" />
        <span className="ambient-orb orb-peach" />
        <span className="ambient-orb orb-lilac" />
      </div>

      <div className="relative z-10 w-full max-w-[440px] animate-fade-up">
        <div className="glass-strong rounded-[32px] p-6 sm:p-8">
          <div className="flex flex-col items-center text-center">
            <Logo />
            <span className="chip mt-4 text-[10.5px] text-muted">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
              پنل مدیریت {db.settings.storeName}
            </span>
            <h1 className="mt-3 text-[22px] font-black text-navy">ورود به پنل مدیریت</h1>
            <p className="mt-1.5 text-[12px] leading-6 text-muted">مدیریت محصولات، سفارش‌ها، استعلام‌ها، مشتریان و محتوا</p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
            <div className="admin-tile p-3.5">
              <p className="flex items-center gap-2 text-[11.5px] font-bold text-navy">
                <ShieldCheck className="h-4 w-4 text-accent-600" aria-hidden="true" />
                اطلاعات ورود نمایشی
              </p>
              <div className="mt-2.5 grid grid-cols-2 gap-2 text-[12px]">
                <div className="rounded-2xl border border-white/65 bg-white/60 px-3 py-2">
                  <p className="text-[10px] text-muted">نام کاربری</p>
                  <p className="mt-0.5 font-mono text-[12px] font-bold text-navy" dir="ltr">{DEMO_ADMIN.username}</p>
                </div>
                <div className="rounded-2xl border border-white/65 bg-white/60 px-3 py-2">
                  <p className="text-[10px] text-muted">رمز عبور</p>
                  <p className="mt-0.5 font-mono text-[12px] font-bold text-navy" dir="ltr">{DEMO_ADMIN.password}</p>
                </div>
              </div>
              <p className="mt-2 text-[10.5px] leading-5 text-muted">این اطلاعات از قبل در فرم قرار گرفته‌اند؛ می‌توانید مستقیماً وارد شوید.</p>
            </div>

            <div>
              <label htmlFor="admin-username" className="label">
                نام کاربری
              </label>
              <div className="relative">
                <UserRound className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
                <input
                  id="admin-username"
                  type="text"
                  value={username}
                  onChange={(event) => {
                    setUsername(event.target.value);
                    setError('');
                  }}
                  className="input pr-10"
                  autoComplete="username"
                  dir="ltr"
                />
              </div>
            </div>

            <div>
              <label htmlFor="admin-password" className="label">
                رمز عبور
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    setError('');
                  }}
                  className="input px-11"
                  autoComplete="current-password"
                  dir="ltr"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute left-1.5 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-muted transition-colors hover:bg-white/70 hover:text-navy"
                  aria-label={showPassword ? 'پنهان کردن رمز عبور' : 'نمایش رمز عبور'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
                </button>
              </div>
            </div>

            {error ? (
              <p role="alert" className="rounded-2xl border border-danger-100 bg-danger-50/90 px-3.5 py-2.5 text-[12px] font-medium leading-6 text-danger-700">
                {error}
              </p>
            ) : null}

            <button type="submit" disabled={loading} className="btn btn-navy btn-lg w-full">
              {loading ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                  در حال ورود…
                </>
              ) : (
                <>
                  ورود به پنل مدیریت
                  <ArrowRight className="h-4 w-4 text-accent-300" aria-hidden="true" />
                </>
              )}
            </button>

            <p className="flex items-start gap-2 rounded-2xl bg-white/40 px-3.5 py-3 text-[10.5px] leading-5 text-muted">
              <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              این ورود نمایشی است و امنیت واقعی ندارد؛ وضعیت ورود در sessionStorage مرورگر نگه داشته می‌شود. برای محیط عملیاتی باید احراز هویت و کنترل دسترسی در سمت سرور (مثلاً Supabase Auth و RLS) پیاده‌سازی شود.
            </p>
          </form>
        </div>

        <div className="mt-4 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[12px] font-medium text-ink/70 transition-colors hover:bg-white/60 hover:text-navy"
          >
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
            بازگشت به فروشگاه
          </Link>
        </div>
      </div>
    </div>
  );
}
