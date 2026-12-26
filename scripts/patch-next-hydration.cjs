// Next.js 15.5 streams the RSC flight payload as separate inline <script> chunks.
// React can resolve the root chunk and start hydrating while later chunks are still
// arriving, which intermittently throws React #418 (hydration mismatch) and forces a
// full client re-render. Buffer the chunks until DOMContentLoaded — the same path the
// client already uses for non-streamed responses — so hydration starts with complete
// data. The script is idempotent and runs from `postinstall`.
const fs = require('fs');
const path = require('path');

const FILES = ['client/app-index.js', 'esm/client/app-index.js'];
const MARK = 'PF_HYDRATION_BUFFER_PATCH';

const TEXT_ORIG = `        if (initialServerDataWriter) {
            initialServerDataWriter.enqueue(encoder.encode(seg[1]));
        } else {
            initialServerDataBuffer.push(seg[1]);
        }`;
const TEXT_PATCHED = `        // ${MARK}: hold flight chunks until DOMContentLoaded so hydration never starts mid-stream.
        if (initialServerDataLoaded && initialServerDataWriter && !initialServerDataFlushed) {
            initialServerDataWriter.enqueue(encoder.encode(seg[1]));
        } else if (initialServerDataBuffer) {
            initialServerDataBuffer.push(seg[1]);
        }`;

const BIN_ORIG = `        if (initialServerDataWriter) {
            initialServerDataWriter.enqueue(decodedChunk);
        } else {
            initialServerDataBuffer.push(decodedChunk);
        }`;
const BIN_PATCHED = `        if (initialServerDataLoaded && initialServerDataWriter && !initialServerDataFlushed) {
            initialServerDataWriter.enqueue(decodedChunk);
        } else if (initialServerDataBuffer) {
            initialServerDataBuffer.push(decodedChunk);
        }`;

const REG_ORIG = `function nextServerDataRegisterWriter(ctr) {
    if (initialServerDataBuffer) {
        initialServerDataBuffer.forEach((val)=>{
            ctr.enqueue(typeof val === 'string' ? encoder.encode(val) : val);
        });
        if (initialServerDataLoaded && !initialServerDataFlushed) {`;
const REG_PATCHED_V1 = `function nextServerDataRegisterWriter(ctr) {
    if (initialServerDataBuffer) {
        initialServerDataBuffer.forEach((val)=>{
            ctr.enqueue(typeof val === 'string' ? encoder.encode(val) : val);
        });
        // ${MARK}: the buffer is drained into the stream here; don't replay it on DOMContentLoaded.
        initialServerDataBuffer = [];
        if (initialServerDataLoaded && !initialServerDataFlushed) {`;
const REG_PATCHED = `function nextServerDataRegisterWriter(ctr) {
    // ${MARK}: leave buffered chunks untouched until DOMContentLoaded; only drain
    // and close here when the document has already finished loading.
    if (initialServerDataBuffer && initialServerDataLoaded && !initialServerDataFlushed) {
        if (initialServerDataLoaded && !initialServerDataFlushed) {`;

const DOM_ORIG = `const DOMContentLoaded = function() {
    if (initialServerDataWriter && !initialServerDataFlushed) {
        initialServerDataWriter.close();
        initialServerDataFlushed = true;
        initialServerDataBuffer = undefined;
    }
    initialServerDataLoaded = true;
};`;
const DOM_PATCHED_OLD = `const DOMContentLoaded = function() {
    if (initialServerDataWriter && !initialServerDataFlushed) {
        if (initialServerDataBuffer) {
            initialServerDataBuffer.forEach((val)=>{
                initialServerDataWriter.enqueue(typeof val === 'string' ? encoder.encode(val) : val);
            });
        }
        initialServerDataWriter.close();
        initialServerDataFlushed = true;
        initialServerDataBuffer = undefined;
    }
    initialServerDataLoaded = true;
};`;
const DOM_PATCHED = `const DOMContentLoaded = function() {
    if (initialServerDataWriter && !initialServerDataFlushed) {
        // ${MARK}: flush everything buffered since the last drain, then close.
        if (initialServerDataBuffer) {
            initialServerDataBuffer.forEach((val)=>{
                initialServerDataWriter.enqueue(typeof val === 'string' ? encoder.encode(val) : val);
            });
            initialServerDataBuffer = undefined;
        }
        initialServerDataWriter.close();
        initialServerDataFlushed = true;
        initialServerDataBuffer = undefined;
    }
    initialServerDataLoaded = true;
};`;

const RESTORE = [
  [TEXT_PATCHED, TEXT_ORIG],
  [BIN_PATCHED, BIN_ORIG],
  [REG_PATCHED, REG_ORIG],
  [REG_PATCHED_V1, REG_ORIG],
  [DOM_PATCHED_OLD, DOM_ORIG],
  [DOM_PATCHED, DOM_ORIG],
];

const EDITS = [
  { name: 'text chunk buffering', from: TEXT_ORIG, to: TEXT_PATCHED },
  { name: 'binary chunk buffering', from: BIN_ORIG, to: BIN_PATCHED },
  { name: 'registerWriter defers flush to DOMContentLoaded', from: REG_ORIG, to: REG_PATCHED },
  { name: 'flush on DOMContentLoaded', from: DOM_ORIG, to: DOM_PATCHED },
];

const root = path.join(__dirname, '..', 'node_modules', 'next', 'dist');

// Webpack's persistent cache snapshots node_modules as immutable, so a cached
// module compiled from the unpatched app-index.js survives the edit above.
// `--clean` (used by `npm run build`) drops those caches before `next build`.
if (process.argv.includes('--clean')) {
  for (const dir of ['.next/cache/webpack', '.next/cache/swc']) {
    fs.rmSync(path.join(__dirname, '..', dir), { recursive: true, force: true });
  }
  console.log('[patch-next-hydration] cleared stale webpack/swc build cache');
}

for (const rel of FILES) {
  const file = path.join(root, rel);
  if (!fs.existsSync(file)) continue;
  let src = fs.readFileSync(file, 'utf8');

  for (const [patched, orig] of RESTORE) {
    if (src.includes(patched)) src = src.replace(patched, orig);
  }

  let applied = 0;
  for (const edit of EDITS) {
    if (src.includes(edit.to)) { applied += 1; continue; }
    if (src.includes(edit.from)) {
      src = src.replace(edit.from, edit.to);
      applied += 1;
    }
  }
  if (applied === EDITS.length) {
    fs.writeFileSync(file, src);
    console.log(`[patch-next-hydration] ${rel}: patched (${applied}/${EDITS.length})`);
  } else {
    console.warn(`[patch-next-hydration] ${rel}: skipped (matched ${applied}/${EDITS.length}; upstream code changed?)`);
  }
}
