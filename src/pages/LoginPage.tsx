import { useState, type FormEvent } from 'react';
import { Navigate, useLocation, useNavigate, Link } from 'react-router-dom';
import { ArrowRight, KeyRound, Loader2, ShieldCheck, Smartphone } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatPhone, toEnglishDigits } from '../lib/format';
import { normalizePhone, validatePhone } from '../lib/validation';
import { Breadcrumbs } from '../components/ui/Primitives';

export default function LoginPage() {
  const { isLoggedIn, phone, requestOtp, verifyOtp, clearPendingOtp } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const from = (location.state as { from?: string } | null)?.from;
  const target = from && from.startsWith('/account') ? from : '/account';

  const [step, setStep] = useState<'phone' | 'code'>('phone');
  const [mobile, setMobile] = useState(phone ?? '');
  const [phoneError, setPhoneError] = useState('');
  const [normalizedPhone, setNormalizedPhone] = useState('');
  const [code, setCode] = useState('');
  const [codeError, setCodeError] = useState('');
  const [demoCode, setDemoCode] = useState('');
  const [loading, setLoading] = useState(false);

  if (isLoggedIn) return <Navigate to={target} replace />;

  const sendCode = (rawPhone: string) => {
    const validationError = validatePhone(rawPhone, false);
    if (validationError) {
      setPhoneError(validationError);
      return;
    }
    const result = requestOtp(rawPhone);
    if (!result.ok) {
      setPhoneError(result.message ?? 'ارسال کد ممکن نشد. دوباره تلاش کنید.');
      return;
    }
    setNormalizedPhone(normalizePhone(rawPhone));
    setDemoCode(result.code ?? '');
    setCode('');
    setPhoneError('');
    setCodeError('');
    setStep('code');
    toast.success('کد تأیید نمایشی صادر شد.');
  };

  const handlePhoneSubmit = (event: FormEvent) => {
    event.preventDefault();
    sendCode(mobile);
  };

  const handleCodeSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (loading) return;
    setCodeError('');
    setLoading(true);
    await new Promise((resolve) => window.setTimeout(resolve, 350));
    const result = verifyOtp(code);
    setLoading(false);
    if (!result.ok) {
      setCodeError(result.message ?? 'کد تأیید درست نیست.');
      return;
    }
    toast.success('با موفقیت وارد حساب کاربری شدید.');
    navigate(target, { replace: true });
  };

  const handleChangeNumber = () => {
    clearPendingOtp();
    setStep('phone');
    setCode('');
    setCodeError('');
    setDemoCode('');
    setPhoneError('');
  };

  return (
    <div className="container-page py-7 lg:py-9">
      <Breadcrumbs items={[{ label: 'ورود به حساب کاربری' }]} />
      <div className="mx-auto max-w-[460px] animate-fade-up">
        <div className="glass-strong rounded-[32px] p-6 sm:p-8">
          <div className="flex flex-col items-center text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand text-white shadow-[0_12px_26px_-14px_rgba(13,41,90,0.8)]">
              <Smartphone className="h-6 w-6" aria-hidden="true" />
            </span>
            <h1 className="mt-4 text-[22px] font-black text-navy">ورود با شماره موبایل</h1>
            <p className="mt-1.5 text-[12px] leading-6 text-muted">
              {from?.startsWith('/account')
                ? 'برای مشاهده حساب کاربری، شماره موبایل خود را وارد کنید.'
                : 'شماره موبایل خود را وارد کنید تا کد یکبارمصرف برایتان صادر شود.'}
            </p>
          </div>

          <div className="mt-5 flex items-center justify-center gap-2 text-[11px] font-medium" aria-label="مراحل ورود">
            <span className={step === 'phone' ? 'badge badge-navy' : 'badge badge-muted'}>۱. شماره موبایل</span>
            <span className="h-px w-5 bg-navy/15" aria-hidden="true" />
            <span className={step === 'code' ? 'badge badge-navy' : 'badge badge-muted'}>۲. کد تأیید</span>
          </div>

          {step === 'phone' ? (
            <form onSubmit={handlePhoneSubmit} noValidate className="mt-6 space-y-4">
              <div>
                <label htmlFor="login-mobile" className="label">
                  شماره موبایل <span className="text-danger-500">*</span>
                </label>
                <div className="relative">
                  <Smartphone className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
                  <input
                    id="login-mobile"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    dir="ltr"
                    value={mobile}
                    onChange={(event) => {
                      setMobile(event.target.value);
                      setPhoneError('');
                    }}
                    className="input h-12 pr-11 text-left text-[14px] font-semibold"
                    placeholder="09121234567"
                    aria-invalid={Boolean(phoneError)}
                    aria-describedby={phoneError ? 'login-mobile-error' : undefined}
                    autoFocus
                  />
                </div>
                {phoneError ? (
                  <p id="login-mobile-error" role="alert" className="mt-1.5 text-[11.5px] font-medium leading-5 text-danger-600">
                    {phoneError}
                  </p>
                ) : (
                  <p className="mt-1.5 text-[10.5px] leading-5 text-muted">مثال: ۰۹۱۲۱۲۳۴۵۶۷ — ارقام فارسی هم پذیرفته میشوند.</p>
                )}
              </div>

              <button type="submit" className="btn btn-accent btn-lg w-full">
                دریافت کد تأیید
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <p className="flex items-start gap-2 rounded-2xl bg-white/45 px-3.5 py-3 text-[10.5px] leading-5 text-muted">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent-600" aria-hidden="true" />
                در این نسخه، کد تأیید بهصورت نمایشی ساخته میشود و برای پیامک واقعی باید سرویس ارسال پیامک در بکاند متصل شود.
              </p>
            </form>
          ) : (
            <form onSubmit={handleCodeSubmit} noValidate className="mt-6 space-y-4">
              <div className="rounded-2xl border border-accent/20 bg-accent-50/70 p-3.5">
                <p className="flex items-center gap-2 text-[11.5px] font-bold text-navy">
                  <KeyRound className="h-4 w-4 text-accent-600" aria-hidden="true" />
                  کد تأیید نمایشی
                </p>
                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] text-muted">
                    شماره موبایل: <strong className="font-semibold text-navy" dir="ltr">{formatPhone(normalizedPhone)}</strong>
                  </span>
                  <span className="font-mono text-[24px] font-black tracking-[0.22em] text-navy" dir="ltr" aria-label={`کد تأیید نمایشی ${demoCode}`}>
                    {demoCode}
                  </span>
                </div>
                <p className="mt-2 text-[10.5px] leading-5 text-muted">
                  کد به مدت ۲ دقیقه معتبر است؛ در نسخه نمایشی پیامکی ارسال نمیشود و همین کد برای ادامه استفاده میشود.
                </p>
              </div>

              <div>
                <label htmlFor="login-code" className="label">
                  کد ۵ رقمی <span className="text-danger-500">*</span>
                </label>
                <input
                  id="login-code"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  dir="ltr"
                  value={code}
                  onChange={(event) => {
                    setCode(toEnglishDigits(event.target.value).replace(/\D/g, '').slice(0, 5));
                    setCodeError('');
                  }}
                  className="input h-12 text-center font-mono text-[20px] font-bold tracking-[0.3em]"
                  placeholder="·····"
                  maxLength={5}
                  aria-invalid={Boolean(codeError)}
                  aria-describedby={codeError ? 'login-code-error' : undefined}
                  autoFocus
                />
                {codeError ? (
                  <p id="login-code-error" role="alert" className="mt-1.5 text-[11.5px] font-medium leading-5 text-danger-600">
                    {codeError}
                  </p>
                ) : null}
              </div>

              <button type="submit" disabled={loading} className="btn btn-accent btn-lg w-full">
                {loading ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                    در حال ورود…
                  </>
                ) : (
                  'تأیید و ورود'
                )}
              </button>

              <div className="flex flex-wrap items-center justify-between gap-2 text-[11.5px]">
                <button
                  type="button"
                  onClick={handleChangeNumber}
                  className="inline-flex min-h-9 items-center rounded-full px-2.5 font-medium text-muted transition-colors hover:bg-white/60 hover:text-navy"
                >
                  تغییر شماره موبایل
                </button>
                <button
                  type="button"
                  onClick={() => sendCode(normalizedPhone || mobile)}
                  className="inline-flex min-h-9 items-center rounded-full px-2.5 font-semibold text-accent-700 transition-colors hover:bg-accent-50"
                >
                  ارسال دوباره کد
                </button>
              </div>
            </form>
          )}
        </div>

        <p className="mt-4 text-center text-[11px] text-muted">
          <Link to="/" className="link-muted">بازگشت به فروشگاه</Link>
        </p>
      </div>
    </div>
  );
}
