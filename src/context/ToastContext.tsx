import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { createId } from '../lib/storage';

type ToastTone = 'success' | 'error' | 'info' | 'warning';

interface ToastItem {
  id: string;
  message: string;
  tone: ToastTone;
}

interface ToastApi {
  success: (message: string) => void;
  error: (message: string) => void;
  info: (message: string) => void;
  warning: (message: string) => void;
}

interface ToastContextValue {
  toast: ToastApi;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const toneIcon: Record<ToastTone, ReactNode> = {
  success: <CheckCircle2 className="h-[18px] w-[18px] shrink-0 text-[#6EE7B7]" aria-hidden="true" />,
  error: <XCircle className="h-[18px] w-[18px] shrink-0 text-[#FCA5A5]" aria-hidden="true" />,
  info: <Info className="h-[18px] w-[18px] shrink-0 text-[#93C5FD]" aria-hidden="true" />,
  warning: <AlertTriangle className="h-[18px] w-[18px] shrink-0 text-[#FCD34D]" aria-hidden="true" />,
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const remove = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const push = useCallback(
    (message: string, tone: ToastTone) => {
      const id = createId('toast');
      setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
      window.setTimeout(() => remove(id), 4200);
    },
    [remove],
  );

  const toast = useMemo<ToastApi>(
    () => ({
      success: (message) => push(message, 'success'),
      error: (message) => push(message, 'error'),
      info: (message) => push(message, 'info'),
      warning: (message) => push(message, 'warning'),
    }),
    [push],
  );

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div
        className="pointer-events-none fixed bottom-5 left-1/2 z-[120] flex w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 flex-col gap-2"
        aria-live="polite"
        aria-atomic="false"
      >
        {toasts.map((item) => (
          <div
            key={item.id}
            role="status"
            className="glass-dark pointer-events-auto flex animate-toast-in items-start gap-2.5 rounded-2xl px-4 py-3 text-[13px] font-medium text-white"
          >
            {toneIcon[item.tone]}
            <p className="min-w-0 flex-1 leading-6 text-white/90">{item.message}</p>
            <button
              type="button"
              onClick={() => remove(item.id)}
              className="mt-0.5 rounded-full p-1 text-white/45 transition-colors hover:bg-white/10 hover:text-white"
              aria-label="بستن پیام"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastApi {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside ToastProvider');
  return ctx.toast;
}
