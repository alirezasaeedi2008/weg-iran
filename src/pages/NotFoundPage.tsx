import { Link } from 'react-router-dom';
import { ArrowRight, Home, SearchX } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="container-page flex flex-col items-center justify-center py-20 text-center lg:py-28">
      <div className="glass-soft relative flex h-24 w-24 items-center justify-center rounded-[32px] text-navy">
        <SearchX className="h-9 w-9" strokeWidth={1.6} aria-hidden="true" />
        <span className="absolute -right-2 -top-2 rounded-full bg-accent px-2.5 py-1 text-[10px] font-black text-navy">۴۰۴</span>
      </div>
      <span className="section-eyebrow mt-8">صفحه پیدا نشد</span>
      <h1 className="max-w-xl text-balance text-[26px] font-black leading-[1.6] text-navy sm:text-[34px]">
        این صفحه در کاتالوگ نمایشی وجود ندارد
      </h1>
      <p className="mt-3 max-w-lg text-[13px] leading-8 text-muted">
        ممکن است نشانی صفحه تغییر کرده باشد یا محصول یا مقاله موردنظر حذف شده باشد. از دکمه‌های زیر برای ادامه استفاده کنید.
      </p>
      <div className="mt-7 flex flex-col gap-2.5 sm:flex-row">
        <Link to="/" className="btn btn-outline">
          <Home className="h-4 w-4" aria-hidden="true" />
          صفحه اصلی
        </Link>
        <Link to="/products" className="btn btn-accent">
          مشاهده محصولات
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
        <Link to="/quote" className="btn btn-ghost">درخواست استعلام قیمت</Link>
      </div>
    </div>
  );
}
