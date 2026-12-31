import { Link } from 'react-router-dom';
import { ArrowLeft, BarChart3, CheckCircle2, FileText, Layers, ShieldCheck, Users } from 'lucide-react';
import { useData } from '../context/DataContext';
import { formatNumber } from '../lib/format';
import { Breadcrumbs } from '../components/ui/Primitives';
import { MotorVisual } from '../components/visuals/MotorVisual';

export default function AboutPage() {
  const { db } = useData();
  const activeProducts = db.products.filter((p) => p.active).length;
  const publishedArticles = db.articles.filter((a) => a.published).length;

  const values = [
    {
      Icon: ShieldCheck,
      title: 'شفافیت درباره داده‌ها',
      desc: 'در همه صفحات مشخص است که قیمت، موجودی، گارانتی و مشخصات فنی نمایشی هستند و نباید مبنای خرید واقعی قرار گیرند.',
    },
    {
      Icon: Layers,
      title: 'یک پلتفرم برای خرید شخصی و سازمانی',
      desc: 'خریدار شخصی سریع به اطلاعات فنی و قیمت نمایشی می‌رسد و خریدار سازمانی می‌تواند چند محصول را هم‌زمان استعلام و پیگیری کند.',
    },
    {
      Icon: Users,
      title: 'تجربه کاربری قابل اتکا',
      desc: 'ساختار منو، فیلترها، فرم‌ها و داشبوردها برای کاهش خطا و تمرکز روی تصمیم فنی طراحی شده است.',
    },
  ];

  const stats = [
    { value: formatNumber(activeProducts), label: 'محصول فعال نمونه' },
    { value: formatNumber(db.categories.length), label: 'دسته‌بندی محصول' },
    { value: formatNumber(db.brands.length), label: 'برند در کاتالوگ' },
    { value: formatNumber(publishedArticles), label: 'مقاله منتشرشده' },
    { value: formatNumber(3), label: 'حالت فروش محصول' },
    { value: formatNumber(2), label: 'داشبورد مشتری و مدیر' },
  ];

  return (
    <div className="container-page py-7 lg:py-9">
      <Breadcrumbs items={[{ label: 'درباره ما' }]} />

      <div className="max-w-3xl">
        <span className="section-eyebrow">درباره WEG Iran</span>
        <h1 className="page-title">تجربه‌ای شفاف برای تأمین الکتروموتور صنعتی</h1>
        <p className="page-lead mt-3">
          WEG Iran در این نسخه، یک پلتفرم نمایشی فروش و استعلام الکتروموتور صنعتی است که مسیرهای خرید شخصی و سازمانی را در یک ساختار یکپارچه کنار هم قرار می‌دهد.
        </p>
      </div>

      <section className="glass relative mt-7 overflow-hidden rounded-[32px] p-4 sm:p-6 lg:p-8">
        <div className="grid items-center gap-8 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="p-2 sm:p-3">
            <span className="text-[11.5px] font-medium text-accent-700">نسخه نمایشی محصول</span>
            <h2 className="mt-3 text-[24px] font-black leading-[1.55] text-navy sm:text-[30px]">روایت ما در این نسخه</h2>
            <div className="mt-4 space-y-3.5 text-[13px] leading-8 text-muted">
              <p>
                هدف این نمونه، نمایش کامل یک تجربه استعلام صنعتی است: از جستجو و فیلتر فنی تا مقایسه محصولات، ثبت درخواست استعلام چندمحصولی و مدیریت استعلام‌ها و سفارش‌های نمایشی در داشبورد مشتری و مدیر.
              </p>
              <p>
                همه محصولات، مدل‌ها، قیمت‌ها، موجودی‌ها و اطلاعات تماس این نسخه ساختگی و نمایشی هستند و هیچ رابطه تجاری یا نمایندگی رسمی با برندهای نام‌برده‌شده وجود ندارد.
              </p>
            </div>
            <div className="mt-7 flex flex-col gap-2.5 sm:flex-row">
              <Link to="/products" className="btn btn-accent">
                مشاهده کاتالوگ محصولات
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link to="/quote" className="btn btn-outline">ثبت درخواست استعلام</Link>
            </div>
          </div>

          <div className="glass-stage relative aspect-[4/3] overflow-hidden rounded-[28px] p-5 sm:p-8">
            <div className="absolute inset-[12%] rounded-full border border-white/60" aria-hidden="true" />
            <div className="absolute inset-x-[18%] bottom-[10%] h-8 rounded-full bg-brand/30 blur-2xl" aria-hidden="true" />
            <MotorVisual
              categorySlug="three-phase"
              brandSlug="motogen"
              model="WI-SERIES"
              brandName="WEG IRAN"
              className="relative h-full w-full drop-shadow-[0_30px_36px_rgba(20,40,63,0.2)]"
            />
          </div>
        </div>
      </section>

      <section className="mt-8" aria-labelledby="about-values-title">
        <div className="mb-5 max-w-2xl">
          <span className="section-eyebrow">اصول طراحی این نسخه</span>
          <h2 id="about-values-title" className="text-[22px] font-black text-navy sm:text-[26px]">چه چیزی را در اولویت قرار داده‌ایم؟</h2>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {values.map((value) => (
            <div key={value.title} className="glass-soft rounded-[26px] p-5 sm:p-6">
              <span className="glass-inset flex h-11 w-11 items-center justify-center rounded-full text-navy">
                <value.Icon className="h-[18px] w-[18px]" aria-hidden="true" />
              </span>
              <h3 className="mt-5 text-[14.5px] font-bold text-navy">{value.title}</h3>
              <p className="mt-2 text-[12px] leading-7 text-muted">{value.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="glass-soft mt-8 rounded-[28px] p-5 sm:p-6" aria-labelledby="about-stats-title">
        <h2 id="about-stats-title" className="flex items-center gap-2 text-[12.5px] font-semibold text-navy">
          <BarChart3 className="h-4 w-4 text-navy/45" aria-hidden="true" />
          آمار کاتالوگ نمایشی
        </h2>
        <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 lg:grid-cols-6">
          {stats.map((stat) => (
            <div key={stat.label}>
              <dd className="text-[26px] font-black leading-none text-navy">{stat.value}</dd>
              <dt className="mt-2 text-[10.5px] leading-5 text-muted">{stat.label}</dt>
            </div>
          ))}
        </dl>
      </section>

      <section className="glass-inset mt-6 rounded-[26px] p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-3.5">
            <span className="glass-strong flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-navy">
              <FileText className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="max-w-2xl">
              <h2 className="text-[14px] font-bold text-navy">شفافیت درباره ماهیت نمایشی داده‌ها</h2>
              <p className="mt-1.5 text-[12px] leading-7 text-muted">
                این وب‌اپلیکیشن یک نمونه اولیه کامل برای نمایش قابلیت‌های یک فروشگاه صنعتی است. اطلاعات در حافظه محلی مرورگر ذخیره می‌شود، پرداخت واقعی انجام نمی‌شود و برای بهره‌برداری واقعی به بک‌اند، احراز هویت و درگاه پرداخت نیاز دارد.
              </p>
            </div>
          </div>
          <Link to="/faq" className="btn btn-outline btn-sm shrink-0">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            مطالعه سوالات متداول
          </Link>
        </div>
      </section>
    </div>
  );
}
