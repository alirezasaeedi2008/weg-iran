import { Link } from 'react-router-dom';
import { ArrowRight, Heart } from 'lucide-react';
import { useData } from '../context/DataContext';
import { useStore } from '../context/StoreContext';
import { formatNumber } from '../lib/format';
import type { Product } from '../types';
import { ProductCard } from '../components/products/ProductCard';
import { Breadcrumbs, EmptyState } from '../components/ui/Primitives';

export default function WishlistPage() {
  const { db } = useData();
  const { wishlist } = useStore();

  const products = wishlist
    .map((id) => db.products.find((p) => p.id === id && p.active))
    .filter((p): p is Product => Boolean(p));

  return (
    <div className="container-page py-7 lg:py-9">
      <Breadcrumbs items={[{ label: 'علاقه‌مندی‌ها' }]} />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <span className="section-eyebrow">انتخاب‌های ذخیره‌شده</span>
          <h1 className="page-title">علاقه‌مندی‌ها</h1>
          <p className="page-lead mt-2.5">
            محصولاتی که برای بررسی بعدی نشان کرده‌اید در همین مرورگر ذخیره می‌شوند.
          </p>
        </div>
        {products.length > 0 ? (
          <span className="inline-flex items-center gap-2 self-start rounded-full border border-white/65 bg-white/50 px-3.5 py-2 text-[11.5px] font-medium text-navy backdrop-blur-xl sm:self-auto">
            <Heart className="h-3.5 w-3.5 fill-accent text-accent" aria-hidden="true" />
            {formatNumber(products.length)} محصول ذخیره‌شده
          </span>
        ) : null}
      </div>

      {products.length === 0 ? (
        <div className="mt-7">
          <EmptyState
            icon={<Heart className="h-6 w-6" aria-hidden="true" />}
            title="فهرست علاقه‌مندی‌های شما خالی است"
            description="با زدن دکمه قلب روی کارت هر محصول، آن را برای بررسی بعدی ذخیره کنید."
            action={
              <Link to="/products" className="btn btn-accent">
                مشاهده محصولات
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            }
          />
        </div>
      ) : (
        <>
          <div className="mt-7 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:gap-5">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
          <div className="glass-soft mt-6 flex flex-col items-start justify-between gap-3 rounded-[24px] px-5 py-4 sm:flex-row sm:items-center">
            <p className="text-[12px] leading-6 text-muted">می‌خواهید محصولات را از نظر فنی کنار هم ببینید؟</p>
            <div className="flex flex-wrap gap-2">
              <Link to="/compare" className="btn btn-outline btn-sm">جدول مقایسه</Link>
              <Link to="/products" className="btn btn-outline btn-sm">افزودن محصول بیشتر</Link>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
