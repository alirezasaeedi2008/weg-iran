import type { ShippingMethod } from '../types';

export const DEMO_DATA_NOTICE =
  'تمام محصولات، قیمت‌ها، موجودی، مشخصات فنی، سفارش‌ها و اطلاعات این نسخه نمایشی و صرفاً برای نمایش قابلیت‌های سیستم است.';

export const DEMO_CONTACT = {
  phoneDisplay: '۰۲۱-۱۲۳۴۵۶۷۸',
  phoneHref: 'tel:+982112345678',
  mobileDisplay: '۰۹۱۲-۱۲۳-۴۵۶۷',
  mobileHref: 'tel:+989121234567',
  email: 'info@wegiran.example',
  address: 'تهران، خیابان نمونه، پلاک ۱۲، طبقه سوم (نشانی نمایشی)',
  hours: 'شنبه تا چهارشنبه ۸:۳۰ تا ۱۷:۳۰ | پنجشنبه ۸:۳۰ تا ۱۳:۰۰ (نمایشی)',
};

export const SHIPPING_METHODS: ShippingMethod[] = [
  {
    id: 'freight',
    title: 'ارسال باربری به سراسر کشور',
    description: 'تحویل به باربری منتخب و ارسال به مقصد؛ هزینه به‌صورت نمایشی محاسبه می‌شود.',
    cost: 450000,
    days: '۳ تا ۵ روز کاری',
  },
  {
    id: 'courier',
    title: 'پیک صنعتی تهران',
    description: 'ویژه شهر تهران و کرج؛ هماهنگی زمان تحویل پس از تأیید سفارش نمایشی.',
    cost: 850000,
    days: '۱ تا ۲ روز کاری',
  },
  {
    id: 'pickup',
    title: 'تحویل حضوری از انبار',
    description: 'دریافت کالا پس از هماهنگی تلفنی از انبار نمایشی.',
    cost: 0,
    days: 'هماهنگی تلفنی',
  },
];

export const IRAN_PROVINCES = [
  'آذربایجان شرقی',
  'آذربایجان غربی',
  'اردبیل',
  'اصفهان',
  'البرز',
  'ایلام',
  'بوشهر',
  'تهران',
  'چهارمحال و بختیاری',
  'خراسان جنوبی',
  'خراسان رضوی',
  'خراسان شمالی',
  'خوزستان',
  'زنجان',
  'سمنان',
  'سیستان و بلوچستان',
  'فارس',
  'قزوین',
  'قم',
  'کردستان',
  'کرمان',
  'کرمانشاه',
  'کهگیلویه و بویراحمد',
  'گلستان',
  'گیلان',
  'لرستان',
  'مازندران',
  'مرکزی',
  'هرمزگان',
  'همدان',
  'یزد',
];

export const POWER_BUCKETS = [
  { key: 'lte-1.1', label: 'تا ۱.۱ کیلووات', min: 0, max: 1.1 },
  { key: '1.5-3', label: '۱.۵ تا ۳ کیلووات', min: 1.11, max: 3 },
  { key: '4-7.5', label: '۴ تا ۷.۵ کیلووات', min: 3.01, max: 7.5 },
  { key: '11-18.5', label: '۱۱ تا ۱۸.۵ کیلووات', min: 7.51, max: 18.5 },
  { key: 'gte-22', label: '۲۲ کیلووات و بیشتر', min: 18.51, max: Infinity },
] as const;

export const PRODUCT_PAGE_SIZE = 9;

export const LOW_STOCK_THRESHOLD = 3;

export const ORDER_STATUS_LABELS = {
  pending: 'در انتظار بررسی',
  confirmed: 'تأیید شده',
  processing: 'در حال پردازش',
  shipped: 'ارسال شده',
  delivered: 'تحویل شده',
  cancelled: 'لغو شده',
} as const;

/** رنگ نمایشی وضعیت سفارش در نمودارها (هم‌راستا با پالت برند). */
export const ORDER_STATUS_COLORS = {
  pending: '#D99A0B',
  confirmed: '#2F7BD9',
  processing: '#14283F',
  shipped: '#F28C28',
  delivered: '#12A15B',
  cancelled: '#DC3D43',
} as const;

export const QUOTE_STATUS_LABELS = {
  pending: 'در انتظار بررسی',
  reviewing: 'در حال بررسی',
  sent: 'پیش‌فاکتور ارسال شد',
  accepted: 'پذیرفته شده',
  rejected: 'رد شده',
} as const;

export const TICKET_STATUS_LABELS = {
  submitted: 'ثبت شده',
  reviewing: 'در حال بررسی',
  answered: 'پاسخ داده شده',
} as const;

export const TICKET_PRIORITY_LABELS = {
  low: 'کم',
  medium: 'متوسط',
  high: 'زیاد',
} as const;

export const SUPPORT_CATEGORIES = [
  'مشاوره فنی',
  'خدمات پس از فروش',
  'پیگیری سفارش',
  'امور گارانتی',
  'خرید سازمانی',
  'سایر موارد',
];

export const ARTICLE_CATEGORY_OPTIONS = [
  'راهنمای خرید',
  'بهره‌وری انرژی',
  'درایو و کنترل',
  'نگهداری و تعمیرات',
  'ایمنی و استاندارد',
];
