import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ChevronDown, Headphones, MessageCircleQuestion } from 'lucide-react';
import { Breadcrumbs } from '../components/ui/Primitives';

const faqs: { question: string; answer: string }[] = [
  {
    question: 'آیا قیمت‌ها و موجودی محصولات واقعی است؟',
    answer:
      'خیر. این وب‌سایت یک نسخه نمایشی است و تمام محصولات، مدل‌ها، قیمت‌ها، موجودی، گارانتی و مشخصات فنی آن نمایشی هستند. برای خرید واقعی باید استعلام رسمی و پیش‌فاکتور سازنده یا تأمین‌کننده دریافت شود.',
  },
  {
    question: 'تفاوت حالت‌های فروش «قیمت ثابت»، «استعلامی» و «ترکیبی» چیست؟',
    answer:
      'در حالت قیمت ثابت، محصول قیمت نمایشی دارد و می‌توانید آن را به سبد خرید اضافه کنید. در حالت استعلامی، قیمت در صفحه نمایش داده نمی‌شود و باید درخواست استعلام ثبت کنید. در حالت ترکیبی، هر دو مسیر خرید با قیمت ثابت و ثبت درخواست استعلام سازمانی فعال است.',
  },
  {
    question: 'درخواست استعلام قیمت چگونه ثبت می‌شود؟',
    answer:
      'از صفحه «استعلام قیمت» یا دکمه استعلام در صفحه محصول، محصولات موردنیاز را انتخاب کنید، تعداد هر قلم را مشخص کنید و اطلاعات شرکت، پروژه و محل تحویل را وارد کنید. پس از ثبت، یک شماره پیگیری نمایشی صادر می‌شود و وضعیت درخواست در حساب کاربری قابل مشاهده است.',
  },
  {
    question: 'وضعیت‌های درخواست استعلام به چه معناست؟',
    answer:
      'وضعیت‌ها عبارت‌اند از: در انتظار بررسی، در حال بررسی، پیش‌فاکتور ارسال شد، پذیرفته شده و رد شده. در نسخه نمایشی، تغییر وضعیت از پنل مدیریت انجام می‌شود تا گردش کار قابل مشاهده باشد.',
  },
  {
    question: 'آیا پرداخت آنلاین واقعی انجام می‌شود؟',
    answer:
      'خیر. فرایند تسویه نمایشی است و هیچ درگاه پرداختی متصل نیست. سفارش با وضعیت «در انتظار بررسی» در حافظه همین مرورگر ذخیره می‌شود و پرداخت در نسخه واقعی باید به درگاه بانکی متصل شود.',
  },
  {
    question: 'داده‌های من کجا ذخیره می‌شود؟',
    answer:
      'سبد خرید، علاقه‌مندی‌ها، مقایسه، پیش‌نویس استعلام و داده‌های سفارش و حساب کاربری در localStorage همین مرورگر ذخیره می‌شوند. با پاک کردن داده‌های مرورگر یا استفاده از مرورگر دیگر، این اطلاعات در دسترس نخواهد بود. معماری داده به‌گونه‌ای طراحی شده که در آینده به Supabase یا بک‌اند مشابه متصل شود.',
  },
  {
    question: 'دسترسی پنل مدیریت چگونه است و آیا امن است؟',
    answer:
      'ورود مدیریت در این نسخه نمایشی است: نام کاربری admin و رمز عبور admin123. این احراز هویت صرفاً در sessionStorage مرورگر نگه داشته می‌شود و امنیت واقعی ندارد. برای محیط عملیاتی، احراز هویت و کنترل دسترسی باید در سمت سرور و با سرویسی مانند Supabase Auth پیاده‌سازی شود.',
  },
  {
    question: 'آیا فایل‌های ضمیمه‌شده در استعلام واقعاً ارسال می‌شوند؟',
    answer:
      'در این نسخه فقط نام، حجم و نوع فایل‌ها ذخیره می‌شود و محتوای فایل ارسال نمی‌شود. برای بارگذاری واقعی مدارک فنی باید فضای ذخیره‌سازی سرور یا سرویس ابری متصل شود.',
  },
  {
    question: 'گارانتی محصولات چگونه است؟',
    answer:
      'مدت گارانتی نمایشی روی صفحه هر محصول درج شده و صرفاً برای نمایش ساختار اطلاعات است. شرایط واقعی گارانتی باید در پیش‌فاکتور و برگه گارانتی سازنده یا تأمین‌کننده درج شود.',
  },
  {
    question: 'چطور می‌توانم محصولات را مقایسه کنم؟',
    answer:
      'از دکمه مقایسه روی کارت محصولات یا صفحه جزئیات استفاده کنید. حداکثر ۴ محصول را می‌توانید هم‌زمان در جدول مقایسه ببینید و مشخصاتی مانند قیمت نمایشی، موجودی، توان، دور، ولتاژ، حفاظت IP، راندمان و نوع نصب را کنار هم بررسی کنید.',
  },
];

export default function FaqPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="container-page py-7 lg:py-9">
      <Breadcrumbs items={[{ label: 'سوالات متداول' }]} />

      <div className="mx-auto max-w-3xl">
        <div className="text-center">
          <span className="section-eyebrow">راهنمای استفاده</span>
          <h1 className="page-title">سوالات متداول</h1>
          <p className="page-lead mx-auto mt-3 max-w-2xl">
            پاسخ پرسش‌های رایج درباره محصولات، حالت‌های فروش، استعلام قیمت، تسویه نمایشی و ذخیره‌سازی اطلاعات.
          </p>
        </div>

        <div className="mt-8 space-y-2.5">
          {faqs.map((faq, index) => {
            const open = openIndex === index;
            return (
              <div
                key={faq.question}
                className={`overflow-hidden rounded-[22px] transition-all duration-300 ${open ? 'glass shadow-glass' : 'glass-soft hover:bg-white/55'}`}
              >
                <h2>
                  <button
                    type="button"
                    onClick={() => setOpenIndex(open ? null : index)}
                    aria-expanded={open}
                    aria-controls={`faq-panel-${index}`}
                    id={`faq-button-${index}`}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-right"
                  >
                    <span className="flex items-start gap-3">
                      <span className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${open ? 'bg-accent text-navy' : 'glass-inset text-muted'}`}>
                        {new Intl.NumberFormat('fa-IR').format(index + 1)}
                      </span>
                      <span className={`text-[13px] font-semibold leading-7 ${open ? 'text-navy' : 'text-ink/80'}`}>{faq.question}</span>
                    </span>
                    <ChevronDown className={`h-4 w-4 shrink-0 text-navy/35 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
                  </button>
                </h2>
                {open ? (
                  <div id={`faq-panel-${index}`} role="region" aria-labelledby={`faq-button-${index}`} className="border-t border-navy/[0.06] px-5 pb-5 pt-4 sm:ps-14">
                    <p className="text-[12.5px] leading-8 text-muted">{faq.answer}</p>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>

        <div className="glass mt-8 rounded-[28px] p-5 sm:p-6">
          <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3.5">
              <span className="glass-inset flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-navy">
                <MessageCircleQuestion className="h-[18px] w-[18px]" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-[14.5px] font-bold text-navy">پاسخ سوال خود را پیدا نکردید؟</h2>
                <p className="mt-1 text-[11.5px] leading-6 text-muted">درخواست پشتیبانی ثبت کنید؛ پاسخ در بخش «درخواست‌های پشتیبانی» حساب کاربری نمایش داده می‌شود.</p>
              </div>
            </div>
            <Link to="/contact" className="btn btn-accent btn-sm shrink-0">
              <Headphones className="h-4 w-4" aria-hidden="true" />
              تماس با پشتیبانی
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
