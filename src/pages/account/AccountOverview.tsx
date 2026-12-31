import { Link } from 'react-router-dom';
import { ArrowLeft, Building2, FileText, Heart, MapPin, Package, Plus, ShoppingBag } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useStore } from '../../context/StoreContext';
import { formatDate, formatNumber } from '../../lib/format';
import { normalizePhone } from '../../lib/validation';
import { OrderStatusBadge, QuoteStatusBadge } from '../../components/ui/Primitives';

export default function AccountOverview() {
  const { db } = useData();
  const { phone } = useAuth();
  const { wishlistCount } = useStore();
  const profile = db.user.profile;
  const company = db.user.company;
  const currentPhone = normalizePhone(phone ?? '');

  const orders = db.orders
    .filter((o) => normalizePhone(o.phone) === currentPhone)
    .slice()
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  const quotes = db.quotations
    .filter((q) => normalizePhone(q.phone) === currentPhone)
    .slice()
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const openOrders = orders.filter((o) => !['delivered', 'cancelled'].includes(o.status)).length;
  const openQuotes = quotes.filter((q) => ['pending', 'reviewing'].includes(q.status)).length;
  const firstName = profile.fullName.trim().split(' ')[0] || 'کاربر';

  const stats = [
    {
      label: 'سفارش‌های من',
      value: orders.length,
      hint: openOrders > 0 ? `${formatNumber(openOrders)} سفارش در حال پیگیری` : 'همه سفارش‌ها نهایی شده‌اند',
      Icon: Package,
      to: '/account/orders',
    },
    {
      label: 'استعلام‌های قیمت',
      value: quotes.length,
      hint: openQuotes > 0 ? `${formatNumber(openQuotes)} درخواست در انتظار بررسی` : 'درخواست بازی وجود ندارد',
      Icon: FileText,
      to: '/account/quotes',
    },
    {
      label: 'علاقه‌مندی‌ها',
      value: wishlistCount,
      hint: 'محصولات ذخیره‌شده برای بررسی',
      Icon: Heart,
      to: '/account/wishlist',
    },
    {
      label: 'نشانی‌های ذخیره‌شده',
      value: db.user.addresses.length,
      hint: 'برای درج سریع‌تر در درخواست‌ها',
      Icon: MapPin,
      to: '/account/addresses',
    },
  ];

  return (
    <div className="space-y-5">
      <section className="glass relative overflow-hidden rounded-[30px] p-6 sm:p-8">
        <div className="absolute -left-16 -top-20 h-56 w-56 rounded-full bg-accent/20 blur-[80px]" aria-hidden="true" />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-[11.5px] text-muted">خوش آمدید</p>
            <h2 className="mt-1.5 text-[24px] font-black leading-[1.55] text-navy sm:text-[30px]">سلام، {firstName} عزیز</h2>
            <p className="mt-3 max-w-xl text-[12.5px] leading-7 text-muted">
              {profile.buyerType === 'business'
                ? `شما با پرونده خرید سازمانی «${company.name || 'شرکت شما'}» وارد شده‌اید. سفارش‌ها و استعلام‌های خود را از این داشبورد پیگیری کنید.`
                : 'سفارش‌ها، علاقه‌مندی‌ها و اطلاعات حساب خود را از این داشبورد مدیریت کنید.'}
            </p>
          </div>
          <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
            <Link to="/quote" className="btn btn-accent">
              <Plus className="h-4 w-4" aria-hidden="true" />
              ثبت درخواست استعلام
            </Link>
            <Link to="/products" className="btn btn-outline">مشاهده محصولات</Link>
          </div>
        </div>
      </section>

      <section aria-label="خلاصه فعالیت حساب" className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {stats.map((stat) => (
          <Link
            key={stat.label}
            to={stat.to}
            className="glass-soft group rounded-[24px] p-4 transition-all duration-500 ease-apple hover:-translate-y-1 hover:bg-white/65 hover:shadow-glass"
          >
            <div className="flex items-start justify-between gap-2">
              <span className="glass-inset flex h-10 w-10 items-center justify-center rounded-full text-navy">
                <stat.Icon className="h-4 w-4" aria-hidden="true" />
              </span>
              <ArrowLeft className="h-4 w-4 -translate-x-1 text-navy/20 transition-all duration-500 group-hover:translate-x-0 group-hover:text-navy/50" aria-hidden="true" />
            </div>
            <p className="mt-4 text-[26px] font-black leading-none text-navy">{formatNumber(stat.value)}</p>
            <p className="mt-1.5 text-[12px] font-semibold text-navy/85">{stat.label}</p>
            <p className="mt-1 text-[10px] leading-5 text-muted">{stat.hint}</p>
          </Link>
        ))}
      </section>

      <div className="grid gap-5 xl:grid-cols-2">
        <section className="glass rounded-[28px] p-2 sm:p-3" aria-labelledby="overview-orders-title">
          <div className="flex items-center justify-between gap-2 px-3 pb-1 pt-3 sm:px-4">
            <h2 id="overview-orders-title" className="flex items-center gap-2 text-[13.5px] font-black text-navy">
              <Package className="h-4 w-4 text-navy/45" aria-hidden="true" />
              آخرین سفارش‌ها
            </h2>
            <Link to="/account/orders" className="inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-semibold text-navy transition-colors hover:bg-white/55">
              مشاهده همه
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
          {orders.length === 0 ? (
            <div className="flex flex-col items-center px-4 pb-7 pt-5 text-center">
              <span className="glass-inset flex h-12 w-12 items-center justify-center rounded-full text-navy">
                <ShoppingBag className="h-5 w-5" aria-hidden="true" />
              </span>
              <p className="mt-3 text-[13px] font-semibold text-navy">هنوز سفارشی ثبت نکرده‌اید</p>
              <p className="mt-1 max-w-xs text-[11px] leading-6 text-muted">محصولات موردنیاز خود را از کاتالوگ انتخاب و درخواست استعلام ثبت کنید.</p>
              <Link to="/products" className="btn btn-outline btn-sm mt-4">مشاهده محصولات</Link>
            </div>
          ) : (
            <ul className="divide-y divide-navy/[0.05]">
              {orders.slice(0, 3).map((order) => (
                <li key={order.id} className="flex flex-wrap items-center justify-between gap-3 px-3 py-3.5 sm:px-4">
                  <div className="min-w-0">
                    <p className="font-mono text-[12px] font-bold text-navy" dir="ltr">{order.code}</p>
                    <p className="mt-1 text-[10.5px] text-muted">
                      {formatDate(order.createdAt)} · {formatNumber(order.items.length)} ردیف کالا
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-left">
                      <p className="text-[12px] font-black text-navy">{formatNumber(order.total)} تومان</p>
                      <div className="mt-1.5"><OrderStatusBadge status={order.status} /></div>
                    </div>
                    <Link to={`/account/orders/${order.id}`} className="btn btn-outline btn-sm h-9 px-3 text-[11px]">جزئیات</Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="glass rounded-[28px] p-2 sm:p-3" aria-labelledby="overview-quotes-title">
          <div className="flex items-center justify-between gap-2 px-3 pb-1 pt-3 sm:px-4">
            <h2 id="overview-quotes-title" className="flex items-center gap-2 text-[13.5px] font-black text-navy">
              <FileText className="h-4 w-4 text-navy/45" aria-hidden="true" />
              آخرین استعلام‌ها
            </h2>
            <Link to="/account/quotes" className="inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-semibold text-navy transition-colors hover:bg-white/55">
              مشاهده همه
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
          {quotes.length === 0 ? (
            <div className="flex flex-col items-center px-4 pb-7 pt-5 text-center">
              <span className="glass-inset flex h-12 w-12 items-center justify-center rounded-full text-navy">
                <FileText className="h-5 w-5" aria-hidden="true" />
              </span>
              <p className="mt-3 text-[13px] font-semibold text-navy">هنوز درخواست استعلامی ثبت نکرده‌اید</p>
              <p className="mt-1 max-w-xs text-[11px] leading-6 text-muted">چند محصول را انتخاب کنید و درخواست پیش‌فاکتور سازمانی ثبت کنید.</p>
              <Link to="/quote" className="btn btn-outline btn-sm mt-4">ثبت درخواست استعلام</Link>
            </div>
          ) : (
            <ul className="divide-y divide-navy/[0.05]">
              {quotes.slice(0, 3).map((quote) => (
                <li key={quote.id} className="flex flex-wrap items-center justify-between gap-3 px-3 py-3.5 sm:px-4">
                  <div className="min-w-0">
                    <p className="font-mono text-[12px] font-bold text-navy" dir="ltr">{quote.ref}</p>
                    <p className="mt-1 text-[10.5px] text-muted">
                      {formatDate(quote.createdAt)} · {formatNumber(quote.items.length)} قلم کالا
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <QuoteStatusBadge status={quote.status} />
                    <Link to="/account/quotes" className="btn btn-outline btn-sm h-9 px-3 text-[11px]">مشاهده</Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="glass-soft rounded-[26px] p-5" aria-labelledby="overview-company-title">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3.5">
            <span className="glass-inset flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-navy">
              <Building2 className="h-[18px] w-[18px]" aria-hidden="true" />
            </span>
            <div>
              <h2 id="overview-company-title" className="text-[13.5px] font-bold text-navy">پرونده خرید سازمانی</h2>
              <p className="mt-1 text-[12px] leading-6 text-muted">
                {company.name || 'هنوز نام شرکتی ثبت نشده است.'}
                {company.contactPerson ? ` · رابط: ${company.contactPerson}` : ''}
              </p>
              <p className="mt-1 text-[10.5px] text-muted/85">
                نوع خریدار: {profile.buyerType === 'business' ? 'سازمانی' : 'شخصی'}
                {company.industry ? ` · حوزه فعالیت: ${company.industry}` : ''}
              </p>
            </div>
          </div>
          <Link to="/account/company" className="btn btn-outline btn-sm shrink-0">ویرایش اطلاعات شرکت</Link>
        </div>
      </section>
    </div>
  );
}
