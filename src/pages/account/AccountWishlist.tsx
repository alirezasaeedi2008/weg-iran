import { Link } from 'react-router-dom';
import { ArrowRight, Heart } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { useStore } from '../../context/StoreContext';
import { formatNumber } from '../../lib/format';
import type { Product } from '../../types';
import { ProductCard } from '../../components/products/ProductCard';
import { EmptyState } from '../../components/ui/Primitives';

export default function AccountWishlist() {
  const { db } = useData();
  const { wishlist } = useStore();
  const products = wishlist
    .map((id) => db.products.find((p) => p.id === id && p.active))
    .filter((p): p is Product => Boolean(p));

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-[21px] font-black text-navy sm:text-[24px]">علاقه‌مندی‌های من</h2>
          <p className="mt-1.5 text-[12px] leading-6 text-muted">محصولات ذخیره‌شده برای بررسی بعدی؛ این فهرست در همین مرورگر نگه داشته می‌شود.</p>
        </div>
        {products.length > 0 ? (
          <span className="inline-flex items-center gap-2 self-start rounded-full border border-white/65 bg-white/50 px-3.5 py-2 text-[11px] font-medium text-navy backdrop-blur-xl sm:self-auto">
            <Heart className="h-3.5 w-3.5 fill-accent text-accent" aria-hidden="true" />
            {formatNumber(products.length)} محصول
          </span>
        ) : null}
      </div>

      {products.length === 0 ? (
        <div className="mt-5">
          <EmptyState
            icon={<Heart className="h-6 w-6" aria-hidden="true" />}
            title="هنوز محصولی را به علاقه‌مندی‌ها اضافه نکرده‌اید"
            description="با زدن دکمه قلب روی کارت محصولات یا صفحه جزئیات، محصول را برای بررسی بعدی ذخیره کنید."
            action={<Link to="/products" className="btn btn-accent">مشاهده محصولات<ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>}
          />
        </div>
      ) : (
        <>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
          <div className="glass-soft mt-5 flex flex-wrap items-center justify-between gap-3 rounded-[24px] px-5 py-4">
            <p className="text-[11.5px] text-muted">می‌خواهید محصولات را از نظر فنی کنار هم ببینید؟</p>
            <div className="flex gap-2">
              <Link to="/compare" className="btn btn-outline btn-sm">جدول مقایسه</Link>
              <Link to="/products" className="btn btn-outline btn-sm">افزودن محصول بیشتر</Link>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
