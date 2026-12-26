'use client';

import { useCallback, useRef, useState, type DragEvent } from 'react';
import { BadgeCheck, ExternalLink, FileSearch, Loader2, ShieldAlert, ShieldCheck, UploadCloud } from 'lucide-react';
import { CopyButton } from '@/components/site/copy-button';
import { formatBytes } from '@/lib/utils';
import { cn } from '@/lib/utils';

export type VerifierAsset = {
  id: string;
  appName: string;
  fileName: string;
  versionName: string | null;
  versionCode: number | null;
  packageName: string | null;
  sha256: string;
  size: number;
  releaseName: string;
  releaseUrl: string | null;
  downloadUrl: string;
};

type State =
  | { kind: 'idle' }
  | { kind: 'hashing'; fileName: string; size: number }
  | { kind: 'matched'; fileName: string; size: number; hash: string; asset: VerifierAsset }
  | { kind: 'unmatched'; fileName: string; size: number; hash: string }
  | { kind: 'error'; message: string };

function normalize(hash: string) {
  return hash.trim().toLowerCase().replace(/[^a-f0-9]/g, '');
}

function toHex(buffer: ArrayBuffer) {
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function ApkVerifier({ assets }: { assets: VerifierAsset[] }) {
  const [state, setState] = useState<State>({ kind: 'idle' });
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const verify = useCallback(
    async (file: File) => {
      setState({ kind: 'hashing', fileName: file.name, size: file.size });
      try {
        if (!window.crypto?.subtle) {
          setState({ kind: 'error', message: 'This browser does not expose Web Crypto, so the file cannot be hashed here. Compare the SHA-256 on the download card manually.' });
          return;
        }
        const buffer = await file.arrayBuffer();
        const digest = await window.crypto.subtle.digest('SHA-256', buffer);
        const hash = toHex(digest);
        const asset = assets.find((a) => normalize(a.sha256) === hash) ?? null;
        if (asset) {
          setState({ kind: 'matched', fileName: file.name, size: file.size, hash, asset });
        } else {
          setState({ kind: 'unmatched', fileName: file.name, size: file.size, hash });
        }
      } catch {
        setState({ kind: 'error', message: 'The file could not be read. Try again, or pick the .apk from your downloads folder.' });
      }
    },
    [assets],
  );

  function onDrop(e: DragEvent<HTMLLabelElement>) {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) void verify(file);
  }

  const busy = state.kind === 'hashing';

  return (
    <div className="overflow-hidden rounded-3xl border border-site-line bg-site-panel shadow-site">
      <div className="flex flex-col gap-5 p-6 sm:p-7 lg:flex-row lg:items-center">
        <div className="max-w-xl">
          <p className="inline-flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-site-accent">
            <span className="h-px w-6 bg-site-accent/70" aria-hidden="true" /> Live proof
          </p>
          <h2 className="site-heading mt-3 text-[24px] leading-tight text-site-ink sm:text-[30px]">
            Verify a build <span className="italic text-site-accent">right here</span>
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-site-ink2">
            Pick a downloaded <span className="font-mono text-[13px] text-site-ink">.apk</span>. Your browser computes its SHA-256 on this device and matches it
            against the {assets.length} checksums published in this catalog. Nothing is uploaded anywhere.
          </p>
        </div>

        <div className="lg:ml-auto lg:w-[380px] lg:shrink-0">
          <label
            htmlFor="apk-verify-input"
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            className={cn(
              'flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed px-5 py-7 text-center transition-all duration-200 focus-within:border-site-accent focus-within:ring-4 focus-within:ring-site-accent/15',
              dragging ? 'scale-[0.99] border-site-accent bg-site-accent-soft' : 'border-site-line2 bg-site-panel2 hover:border-site-accent/50',
            )}
          >
            <span className={cn('grid size-11 place-items-center rounded-xl bg-site-accent-soft text-site-accent transition-transform duration-200', dragging && 'scale-110')}>
              {busy ? <Loader2 className="size-5 animate-spin" /> : <UploadCloud className="size-5" />}
            </span>
            <span className="mt-3 text-sm font-semibold text-site-ink">{busy ? 'Computing SHA-256…' : 'Drop an APK here or click to choose'}</span>
            <span className="mt-1 text-xs text-site-muted">Checked locally against {assets.length} published builds</span>
            <input
              ref={inputRef}
              id="apk-verify-input"
              type="file"
              accept=".apk,application/vnd.android.package-archive"
              className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void verify(file);
                e.target.value = '';
              }}
            />
          </label>
        </div>
      </div>

      <div aria-live="polite">
        {state.kind === 'hashing' ? (
          <div className="flex items-center gap-3 border-t border-site-line2 bg-site-panel2/60 px-6 py-4 text-sm text-site-ink2 sm:px-7">
            <Loader2 className="size-4 shrink-0 animate-spin text-site-accent" />
            <span className="truncate">
              Hashing <span className="font-medium text-site-ink">{state.fileName}</span> ({formatBytes(state.size)}) on this device…
            </span>
          </div>
        ) : null}

        {state.kind === 'matched' ? (
          <div className="border-t border-site-accent/25 bg-site-accent-soft px-6 py-5 sm:px-7">
            <div className="flex items-start gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-site-accent-deep text-site-accent-ink">
                <BadgeCheck className="size-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[15px] font-semibold text-site-ink">Verified — this file matches a published build</p>
                <p className="mt-1 text-sm text-site-ink2">
                  <span className="font-semibold text-site-ink">{state.asset.appName}</span>
                  {state.asset.versionName ? ` · v${state.asset.versionName}` : ''}
                  {state.asset.versionCode != null ? ` (build ${state.asset.versionCode})` : ''}
                  {state.asset.packageName ? <> · <span className="font-mono text-[12.5px]">{state.asset.packageName}</span></> : null}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
                  <span className="break-all font-mono text-[11.5px] text-site-muted">SHA-256 {state.hash}</span>
                  <CopyButton value={state.hash} label="Copy hash" />
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {state.asset.releaseUrl ? (
                    <a
                      href={state.asset.releaseUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex h-9 items-center gap-1.5 rounded-full border border-site-accent/50 px-3.5 text-[13px] font-semibold text-site-accent transition-colors hover:bg-site-accent-deep hover:text-site-accent-ink active:scale-[0.97]"
                    >
                      Open GitHub release <ExternalLink className="size-3.5" />
                    </a>
                  ) : null}
                  <a
                    href={state.asset.downloadUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-9 items-center gap-1.5 rounded-full border border-site-line bg-site-panel px-3.5 text-[13px] font-semibold text-site-ink transition-colors hover:border-site-accent/50 active:scale-[0.97]"
                  >
                    View file on GitHub
                  </a>
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {state.kind === 'unmatched' ? (
          <div className="border-t border-amber-400/25 bg-amber-400/10 px-6 py-5 sm:px-7">
            <div className="flex items-start gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-amber-400/15 text-amber-300">
                <ShieldAlert className="size-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[15px] font-semibold text-site-ink">No match in this catalog</p>
                <p className="mt-1 text-sm text-site-ink2">
                  <span className="font-medium text-site-ink">{state.fileName}</span> ({formatBytes(state.size)}) hashes to the value below. It does not match any of the{' '}
                  {assets.length} published builds — it may be a modified file, a newer build, or simply another app.
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
                  <span className="break-all font-mono text-[11.5px] text-site-muted">SHA-256 {state.hash}</span>
                  <CopyButton value={state.hash} label="Copy hash" />
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {state.kind === 'error' ? (
          <div className="flex items-start gap-3 border-t border-red-400/25 bg-red-500/10 px-6 py-4 text-sm text-red-300 sm:px-7">
            <ShieldAlert className="mt-0.5 size-4 shrink-0" />
            <span>{state.message}</span>
          </div>
        ) : null}

        {state.kind === 'idle' ? (
          <div className="flex items-center gap-2.5 border-t border-site-line2 px-6 py-3.5 text-xs text-site-muted sm:px-7">
            <FileSearch className="size-3.5 shrink-0 text-site-accent" />
            Runs entirely client-side with the Web Crypto API — works offline once the page has loaded.
            <ShieldCheck className="ml-auto hidden size-3.5 shrink-0 text-site-accent sm:block" />
          </div>
        ) : null}
      </div>
    </div>
  );
}
