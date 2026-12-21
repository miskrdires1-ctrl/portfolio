'use client';

import { useState } from 'react';
import { ImagePlus, X } from 'lucide-react';
import { Label } from '@/components/ui/field';
import { formatBytes } from '@/lib/utils';

const TARGET_BYTES = 1.8 * 1024 * 1024;
const MAX_DIMENSION = 1920;
const HARD_LIMIT = 4 * 1024 * 1024;

async function optimize(file: File): Promise<{ file: File; note: string }> {
  if (!/^image\/(png|jpeg|webp)$/.test(file.type)) {
    throw new Error('Unsupported file type. Use PNG, JPEG or WebP.');
  }
  if (file.size <= TARGET_BYTES) return { file, note: `${formatBytes(file.size)} — uploaded as-is.` };

  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_DIMENSION / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Your browser could not resize this image.');
  ctx.drawImage(bitmap, 0, 0, width, height);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/webp', 0.86));
  if (!blob) throw new Error('Could not compress the image in your browser.');
  const out = new File([blob], file.name.replace(/\.[^.]+$/, '') + '.webp', { type: 'image/webp' });
  if (out.size > HARD_LIMIT) throw new Error('Even after resizing the image is larger than 4 MB. Crop it or use a smaller screenshot.');
  return { file: out, note: `Resized to ${width}×${height} and compressed to ${formatBytes(out.size)} (was ${formatBytes(file.size)}).` };
}

export function ImageUploadField({
  name,
  label,
  hint,
  required = false,
  existingUrl,
  removeName,
}: {
  name: string;
  label: string;
  hint?: string;
  required?: boolean;
  existingUrl?: string | null;
  removeName?: string;
}) {
  const [preview, setPreview] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onChange(event: React.ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const original = input.files?.[0];
    setError(null);
    setNote(null);
    if (!original) {
      setPreview(null);
      return;
    }
    setBusy(true);
    try {
      const { file, note: info } = await optimize(original);
      if (file !== original) {
        const dt = new DataTransfer();
        dt.items.add(file);
        input.files = dt.files;
      }
      setPreview(URL.createObjectURL(file));
      setNote(info);
    } catch (err) {
      input.value = '';
      setPreview(null);
      setError(err instanceof Error ? err.message : 'Could not read that image.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={`upload-${name}`}>{label}</Label>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <label
          htmlFor={`upload-${name}`}
          className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-lg border border-line bg-white px-4 text-sm font-semibold text-ink transition-colors hover:border-line-strong hover:bg-brand-50/60"
        >
          <ImagePlus className="size-4" /> Choose image
        </label>
        <input id={`upload-${name}`} name={name} type="file" accept="image/png,image/jpeg,image/webp" required={required} onChange={onChange} className="sr-only" aria-describedby={`upload-${name}-note`} />
        <span id={`upload-${name}-note`} className="text-xs leading-relaxed text-muted">
          {busy ? 'Optimizing image…' : error ? <span className="font-medium text-danger-600">{error}</span> : note || 'PNG, JPEG or WebP up to 4 MB. Larger images are resized in your browser before upload.'}
        </span>
      </div>
      {hint ? <p className="text-xs text-muted">{hint}</p> : null}

      {preview || existingUrl ? (
        <div className="relative mt-1 w-fit overflow-hidden rounded-xl border border-line bg-canvas">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={preview ?? existingUrl ?? ''} alt="Preview" className="max-h-48 max-w-full object-contain" />
          <span className="absolute right-1.5 top-1.5 rounded-md bg-navy-950/70 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-white">
            {preview ? 'New' : 'Current'}
          </span>
        </div>
      ) : null}

      {removeName && existingUrl ? (
        <label className="mt-1 inline-flex w-fit cursor-pointer items-center gap-2 text-xs font-medium text-danger-600">
          <input type="checkbox" name={removeName} className="size-3.5 accent-[#b83232]" /> Remove current image
        </label>
      ) : null}

      {preview ? (
        <button type="button" onClick={() => setPreview(null)} className="mt-1 inline-flex w-fit items-center gap-1 text-xs text-muted hover:text-ink">
          <X className="size-3.5" /> Clear preview
        </button>
      ) : null}
    </div>
  );
}
