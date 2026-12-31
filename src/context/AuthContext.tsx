import { createContext, useContext, useState, type ReactNode } from 'react';
import { toEnglishDigits } from '../lib/format';
import { readSession, readStorage, removeSession, removeStorage, writeSession, writeStorage } from '../lib/storage';
import { normalizePhone, validatePhone } from '../lib/validation';

const SESSION_KEY = 'customer-session:v1';
const OTP_KEY = 'customer-otp:v1';
const OTP_TTL_MS = 2 * 60 * 1000;

interface CustomerSession {
  phone: string;
  loggedInAt: string;
}

interface PendingOtp {
  phone: string;
  code: string;
  expiresAt: number;
}

interface RequestOtpResult {
  ok: boolean;
  message?: string;
  code?: string;
}

interface VerifyOtpResult {
  ok: boolean;
  message?: string;
}

interface AuthContextValue {
  phone: string | null;
  isLoggedIn: boolean;
  requestOtp: (rawPhone: string) => RequestOtpResult;
  verifyOtp: (rawCode: string) => VerifyOtpResult;
  clearPendingOtp: () => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function readInitialPhone(): string | null {
  const session = readStorage<CustomerSession | null>(SESSION_KEY, null);
  if (session && typeof session.phone === 'string' && /^09\d{9}$/.test(session.phone)) return session.phone;
  return null;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [phone, setPhone] = useState<string | null>(() => readInitialPhone());

  const requestOtp = (rawPhone: string): RequestOtpResult => {
    const error = validatePhone(rawPhone, false);
    if (error) return { ok: false, message: error };
    const normalized = normalizePhone(rawPhone);
    const code = String(Math.floor(10000 + Math.random() * 90000));
    writeSession(OTP_KEY, { phone: normalized, code, expiresAt: Date.now() + OTP_TTL_MS } satisfies PendingOtp);
    return { ok: true, code };
  };

  const verifyOtp = (rawCode: string): VerifyOtpResult => {
    const pending = readSession<PendingOtp | null>(OTP_KEY, null);
    if (!pending) return { ok: false, message: 'ابتدا شماره موبایل را وارد کرده و درخواست کد کنید.' };
    if (Date.now() > pending.expiresAt) {
      removeSession(OTP_KEY);
      return { ok: false, message: 'کد تأیید منقضی شده است؛ دوباره درخواست کد کنید.' };
    }
    const code = toEnglishDigits(rawCode).replace(/\D/g, '');
    if (code.length !== 5) return { ok: false, message: 'کد تأیید ۵ رقمی را کامل وارد کنید.' };
    if (code !== pending.code) return { ok: false, message: 'کد تأیید اشتباه است. دوباره بررسی کنید.' };
    removeSession(OTP_KEY);
    writeStorage(SESSION_KEY, { phone: pending.phone, loggedInAt: new Date().toISOString() } satisfies CustomerSession);
    setPhone(pending.phone);
    return { ok: true };
  };

  const clearPendingOtp = (): void => {
    removeSession(OTP_KEY);
  };

  const logout = (): void => {
    removeStorage(SESSION_KEY);
    removeSession(OTP_KEY);
    setPhone(null);
  };

  const value: AuthContextValue = {
    phone,
    isLoggedIn: Boolean(phone),
    requestOtp,
    verifyOtp,
    clearPendingOtp,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
