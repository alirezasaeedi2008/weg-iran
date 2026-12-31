import { useId, useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import { ImagePlus, Loader2, Trash2, Upload } from 'lucide-react';
import { cn } from '../../lib/cn';
import { formatFileSize } from '../../lib/format';
import { dataUrlSizeInBytes, optimizeImageFile, type OptimizeImageOptions } from '../../lib/image';

interface ImageUploadProps {
  label: string;
  value?: string;
  onChange: (value: string | undefined) => void;
  hint?: string;
  error?: string;
  maxDimension?: number;
  quality?: number;
  aspectClass?: string;
  fit?: 'contain' | 'cover';
}

export function ImageUpload({
  label,
  value,
  onChange,
  hint,
  error,
  maxDimension = 1000,
  quality = 0.78,
  aspectClass = 'aspect-[16/10]',
  fit = 'cover',
}: ImageUploadProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [localError, setLocalError] = useState('');
  const [dragging, setDragging] = useState(false);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    setLocalError('');
    try {
      const options: OptimizeImageOptions = { maxDimension, quality };
      const optimized = await optimizeImageFile(file, options);
      onChange(optimized);
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'آپلود تصویر ممکن نشد.');
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const onInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    void handleFile(event.target.files?.[0]);
  };

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    void handleFile(event.dataTransfer.files?.[0]);
  };

  const shownError = localError || error;

  return (
    <div>
      <span className="label">{label}</span>
      <div
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={cn(
          'rounded-[22px] border border-dashed p-3 transition-colors',
          dragging ? 'border-brand bg-brand/[0.06]' : 'border-navy/15 bg-white/35',
          shownError && 'border-danger-400',
        )}
      >
        {value ? (
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className={cn('relative w-full shrink-0 overflow-hidden rounded-[18px] border border-white/70 bg-white/70 sm:w-40', aspectClass)}>
              <img
                src={value}
                alt="پیش‌نمایش تصویر آپلودشده"
                className={cn('h-full w-full', fit === 'contain' ? 'object-contain p-1.5' : 'object-cover')}
              />
            </div>
            <div className="min-w-0 flex-1 space-y-2">
              <p className="text-[12px] font-semibold text-navy">تصویر بارگذاری شد</p>
              <p className="text-[10.5px] leading-5 text-muted">
                حجم تقریبی: {formatFileSize(dataUrlSizeInBytes(value))} — تصویر در مرورگر فشرده و ذخیره شده است.
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <button type="button" onClick={() => inputRef.current?.click()} className="btn btn-outline btn-sm" disabled={busy}>
                  {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" /> : <Upload className="h-3.5 w-3.5" aria-hidden="true" />}
                  تغییر تصویر
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onChange(undefined);
                    setLocalError('');
                  }}
                  className="btn btn-outline btn-sm text-danger-600"
                  disabled={busy}
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  حذف تصویر
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center gap-2 px-3 py-5 text-center">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand/[0.08] text-brand">
              {busy ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> : <ImagePlus className="h-5 w-5" aria-hidden="true" />}
            </span>
            <p className="text-[12px] font-semibold text-navy">{busy ? 'در حال پردازش تصویر…' : 'تصویر را اینجا رها کنید یا انتخاب کنید'}</p>
            <p className="text-[10.5px] leading-5 text-muted">PNG، JPG، WebP یا SVG — حداکثر ۸ مگابایت</p>
            <button type="button" onClick={() => inputRef.current?.click()} className="btn btn-outline btn-sm mt-1" disabled={busy}>
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              انتخاب تصویر
            </button>
          </div>
        )}

        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/svg+xml"
          className="sr-only"
          onChange={onInputChange}
          aria-label={label}
        />
      </div>
      {hint ? <p className="mt-1.5 text-[10.5px] leading-5 text-muted">{hint}</p> : null}
      {shownError ? (
        <p role="alert" className="mt-1.5 text-[11.5px] font-medium leading-5 text-danger-600">
          {shownError}
        </p>
      ) : null}
    </div>
  );
}
