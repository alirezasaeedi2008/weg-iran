import { Link } from 'react-router-dom';
import { Clock, Instagram, Linkedin, Mail, MapPin, Phone, Send } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { DEMO_CONTACT, DEMO_DATA_NOTICE } from '../../data/constants';
import { Logo } from './Logo';

const socialLinks = [
  { href: 'https://www.instagram.com/', label: 'اینستاگرام WEG Iran (نمایشی)', Icon: Instagram },
  { href: 'https://telegram.org/', label: 'تلگرام WEG Iran (نمایشی)', Icon: Send },
  { href: 'https://www.linkedin.com/', label: 'لینکدین WEG Iran (نمایشی)', Icon: Linkedin },
];

export function Footer() {
  const { db } = useData();
  const categories = db.categories.slice().sort((a, b) => a.order - b.order);
  const year = new Intl.DateTimeFormat('fa-IR', { year: 'numeric' }).format(new Date());

  return (
    <footer className="relative z-10 mt-16 px-3 pb-4 sm:px-5 sm:pb-6">
      <div className="glass mx-auto max-w-[1240px] rounded-[32px] px-5 py-9 sm:px-8 sm:py-10 lg:px-10">
        <div className="grid gap-9 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4">
            <Logo />
            <p className="mt-4 max-w-xs text-[12.5px] leading-7 text-muted">
              تجربه‌ای ساده و شفاف برای انتخاب، استعلام و تأمین الکتروموتور صنعتی؛ برای خریداران شخصی و سازمانی.
            </p>
            <div className="mt-5 flex items-center gap-2">
              {socialLinks.map(({ href, label, Icon }) => (
                <a
                  key={href}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  title={label}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/65 bg-white/45 text-navy/65 transition-all duration-300 hover:-translate-y-0.5 hover:bg-white hover:text-navy"
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>

          <div className="lg:col-span-2">
            <h2 className="mb-3.5 text-[12px] font-semibold text-navy/80">دسترسی</h2>
            <ul className="space-y-2.5 text-[12.5px] text-muted">
              <li><Link to="/products" className="transition-colors hover:text-navy">محصولات</Link></li>
              <li><Link to="/quote" className="transition-colors hover:text-navy">استعلام قیمت</Link></li>
              <li><Link to="/compare" className="transition-colors hover:text-navy">مقایسه محصولات</Link></li>
              <li><Link to="/articles" className="transition-colors hover:text-navy">مقالات فنی</Link></li>
              <li><Link to="/faq" className="transition-colors hover:text-navy">سوالات متداول</Link></li>
              <li><Link to="/account" className="transition-colors hover:text-navy">حساب کاربری</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h2 className="mb-3.5 text-[12px] font-semibold text-navy/80">دسته‌بندی‌ها</h2>
            <ul className="space-y-2.5 text-[12.5px] text-muted">
              {categories.map((category) => (
                <li key={category.id}>
                  <Link to={`/products?category=${category.slug}`} className="transition-colors hover:text-navy">
                    {category.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h2 className="mb-3.5 flex items-center gap-2 text-[12px] font-semibold text-navy/80">
              اطلاعات تماس
              <span className="rounded-full bg-navy/[0.05] px-2 py-0.5 text-[10px] font-medium text-muted">نمایشی</span>
            </h2>
            <ul className="space-y-3 text-[12px] leading-6 text-muted">
              <li className="flex gap-2.5">
                <MapPin className="mt-1 h-4 w-4 shrink-0 text-navy/35" aria-hidden="true" />
                <span>{DEMO_CONTACT.address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-navy/35" aria-hidden="true" />
                <a href={DEMO_CONTACT.phoneHref} className="font-medium text-navy transition-colors hover:text-accent-700">
                  <span dir="ltr">{DEMO_CONTACT.phoneDisplay}</span>
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-navy/35" aria-hidden="true" />
                <a href={`mailto:${DEMO_CONTACT.email}`} className="font-medium text-navy transition-colors hover:text-accent-700" dir="ltr">
                  {DEMO_CONTACT.email}
                </a>
              </li>
              <li className="flex gap-2.5">
                <Clock className="mt-1 h-4 w-4 shrink-0 text-navy/35" aria-hidden="true" />
                <span>{DEMO_CONTACT.hours}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-navy/[0.06] pt-5">
          <p className="text-[11px] leading-6 text-muted/80">{DEMO_DATA_NOTICE}</p>
          <div className="mt-3 flex flex-col items-start justify-between gap-2 text-[11px] text-muted/80 sm:flex-row sm:items-center">
            <p>© {year} WEG Iran — نسخه نمایشی</p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <Link to="/about" className="transition-colors hover:text-navy">درباره ما</Link>
              <Link to="/contact" className="transition-colors hover:text-navy">تماس و پشتیبانی</Link>
              <Link to="/admin" className="transition-colors hover:text-navy">پنل مدیریت</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
