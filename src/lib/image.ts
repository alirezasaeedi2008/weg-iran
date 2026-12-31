const MAX_FILE_SIZE = 8 * 1024 * 1024;
const MAX_SVG_SIZE = 300 * 1024;

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('خواندن فایل تصویر ممکن نشد.'));
    reader.readAsDataURL(file);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('تصویر انتخاب‌شده معتبر نیست یا باز نمی‌شود.'));
    image.src = src;
  });
}

export interface OptimizeImageOptions {
  /** بزرگ‌ترین بُعد تصویر خروجی به پیکسل. */
  maxDimension?: number;
  /** کیفیت فشرده‌سازی بین ۰ تا ۱. */
  quality?: number;
}

/**
 * تصویر آپلودشده را برای ذخیره‌سازی نمایشی (localStorage) بهینه می‌کند:
 * تغییر اندازه به بزرگ‌ترین بُعد مشخص و فشرده‌سازی به WebP (با پشتیبان JPEG).
 * در نسخه واقعی، این تصاویر باید در Supabase Storage بارگذاری و آدرس آن‌ها ذخیره شود.
 */
export async function optimizeImageFile(file: File, options: OptimizeImageOptions = {}): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('فقط فایل تصویری مجاز است (PNG، JPG، WebP یا SVG).');
  }
  if (file.size > MAX_FILE_SIZE) {
    throw new Error('حجم تصویر نباید بیشتر از ۸ مگابایت باشد.');
  }
  if (file.type === 'image/svg+xml') {
    if (file.size > MAX_SVG_SIZE) {
      throw new Error('حجم فایل SVG نباید بیشتر از ۳۰۰ کیلوبایت باشد.');
    }
    return readAsDataUrl(file);
  }
  if (file.type === 'image/gif') {
    throw new Error('فرمت GIF پشتیبانی نمی‌شود؛ از PNG، JPG یا WebP استفاده کنید.');
  }

  const dataUrl = await readAsDataUrl(file);
  const image = await loadImage(dataUrl);
  const maxDimension = options.maxDimension ?? 1000;
  const quality = options.quality ?? 0.78;
  const longestSide = Math.max(image.naturalWidth, image.naturalHeight);
  const scale = longestSide > maxDimension ? maxDimension / longestSide : 1;
  const width = Math.max(1, Math.round(image.naturalWidth * scale));
  const height = Math.max(1, Math.round(image.naturalHeight * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('پردازش تصویر در این مرورگر ممکن نیست.');
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = 'high';
  context.drawImage(image, 0, 0, width, height);

  const webp = canvas.toDataURL('image/webp', quality);
  if (webp.startsWith('data:image/webp')) return webp;

  // پشتیبان برای مرورگرهای بدون پشتیبانی از WebP: زمینه سفید + JPEG
  const fallback = document.createElement('canvas');
  fallback.width = width;
  fallback.height = height;
  const fallbackContext = fallback.getContext('2d');
  if (!fallbackContext) return dataUrl;
  fallbackContext.fillStyle = '#ffffff';
  fallbackContext.fillRect(0, 0, width, height);
  fallbackContext.drawImage(image, 0, 0, width, height);
  return fallback.toDataURL('image/jpeg', quality);
}

/** حجم تقریبی یک data URL را برمی‌گرداند (برای نمایش راهنما). */
export function dataUrlSizeInBytes(dataUrl: string): number {
  const commaIndex = dataUrl.indexOf(',');
  if (commaIndex < 0) return 0;
  const base64 = dataUrl.slice(commaIndex + 1);
  return Math.floor((base64.length * 3) / 4);
}
