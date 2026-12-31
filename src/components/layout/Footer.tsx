import { Link } from 'react-router-dom';
import { Instagram, Linkedin, Mail, Phone, Send } from 'lucide-react';
import { DEMO_CONTACT } from '../../data/constants';
import { Logo } from './Logo';

const socialLinks = [
  { href: 'https://www.instagram.com/', label: 'اینستاگرام WEG Iran (نمایشی)', Icon: Instagram },
  { href: 'https://telegram.org/', label: 'تلگرام WEG Iran (نمایشی)', Icon: Send },
  { href: 'https://www.linkedin.com/', label: 'لینکدین WEG Iran (نمایشی)', Icon: Linkedin },
];

const footerLinks = [
  { to: '/products', label: 'محصولات' },
  { to: '/quote', label: 'استعلام قیمت' },
  { to: '/compare', label: 'مقایسه' },
  { to: '/articles', label: 'مقالات' },
  { to: '/about', label: 'درباره ما' },
  { to: '/contact', label: 'تماس' },
  { to: '/faq', label: 'سوالات متداول' },
  { to: '/admin', label: 'پنل مدیریت' },
];

export function Footer() {
  const year = new Intl.DateTimeFormat('fa-IR', { year: 'numeric' }).format(new Date());

  return (
    <footer className="relative z-10 mt-12 px-3 pb-4 sm:px-5 sm:pb-5">
      <div className="glass mx-auto max-w-[1240px] rounded-[28px] px-4 py-5 sm:px-7 sm:py-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-4">
            <Logo />
            <p className="hidden max-w-xs text-[11.5px] leading-6 text-muted md:block">
              تأمین و استعلام الکتروموتور صنعتی برای خریداران شخصی و سازمانی.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href={DEMO_CONTACT.phoneHref}
              className="chip gap-1.5 px-3 py-1.5 text-[11px] font-medium text-navy"
              aria-label="تلفن تماس (نمایشی)"
            >
              <Phone className="h-3.5 w-3.5 text-accent-600" aria-hidden="true" />
              <span dir="ltr">{DEMO_CONTACT.phoneDisplay}</span>
            </a>
            <a
              href={`mailto:${DEMO_CONTACT.email}`}
              className="chip gap-1.5 px-3 py-1.5 text-[11px] font-medium text-navy"
              aria-label="ایمیل (نمایشی)"
            >
              <Mail className="h-3.5 w-3.5 text-accent-600" aria-hidden="true" />
              <span dir="ltr">{DEMO_CONTACT.email}</span>
            </a>
            {socialLinks.map(({ href, label, Icon }) => (
              <a
                key={href}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                title={label}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/65 bg-white/45 text-navy/65 transition-all duration-300 hover:bg-white hover:text-navy"
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-3 border-t border-navy/[0.06] pt-4 sm:flex-row sm:items-center sm:justify-between">
          <nav aria-label="پیوندهای فوتر" className="flex flex-wrap gap-x-4 gap-y-1.5 text-[11.5px] font-medium text-ink/70">
            {footerLinks.map((link) => (
              <Link key={link.to} to={link.to} className="transition-colors hover:text-navy">
                {link.label}
              </Link>
            ))}
          </nav>
          <p className="text-[10.5px] leading-5 text-muted/80">
            © {year} WEG Iran · نسخه نمایشی؛ قیمت‌ها و موجودی نمایشی است.
          </p>
        </div>
      </div>
    </footer>
  );
}
