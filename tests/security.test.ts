import './test-setup.ts';
import test from 'node:test';
import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { contentLengthOf, exceedsResponseLimit, safeFetchJson, validateApiAyahArray } from '../src/api.ts';
import { sanitizeReadingPreferences, sanitizeLastReadPosition } from '../src/storage.ts';
import { createTextElement } from '../src/utils.ts';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function read(file: string): string {
  return fs.readFileSync(path.join(root, file), 'utf8');
}

function readAllSources(): Map<string, string> {
  const srcDir = path.join(root, 'src');
  const files = fs.readdirSync(srcDir).filter((file) => file.endsWith('.ts'));
  return new Map(files.map((file) => [file, fs.readFileSync(path.join(srcDir, file), 'utf8')]));
}

function withMockStorage(seed: Record<string, string>, run: (store: Map<string, string>) => void): void {
  const store = new Map<string, string>(Object.entries(seed || {}));
  const g = globalThis as Record<string, unknown>;
  const original = g.localStorage;
  g.localStorage = {
    getItem: (k: string) => (store.has(k) ? store.get(k) : null),
    setItem: (k: string, v: string) => { store.set(k, String(v)); },
    removeItem: (k: string) => { store.delete(k); },
    clear: () => { store.clear(); }
  };
  try {
    run(store);
  } finally {
    g.localStorage = original;
  }
}

test('createTextElement renders as text not html', () => {
  const el = createTextElement('div', '', '<script>alert(1)</script>');
  assert.strictEqual(el.textContent, '<script>alert(1)</script>');
  assert.notStrictEqual(el.innerHTML, '<script>alert(1)</script>');
});

test('safeFetchJson rejects non-allowlisted domain', async () => {
  await assert.rejects(() => safeFetchJson('https://evil.example.com/x.json'));
});

test('index.html has no inline event handlers', () => {
  assert.doesNotMatch(read('index.html'), /\son[a-z]+\s*=/i);
});

test('no unsafe-inline in index.html/vercel.json', () => {
  assert.doesNotMatch(read('index.html'), /unsafe-inline/i);
  assert.doesNotMatch(read('vercel.json'), /unsafe-inline/i);
});

test('TypeScript sources forbid dangerous DOM/code execution sinks', () => {
  for (const [file, source] of readAllSources()) {
    assert.doesNotMatch(source, /\binnerHTML\s*=/, `innerHTML assignment in ${file}`);
    assert.doesNotMatch(source, /\bouterHTML\s*=/, `outerHTML assignment in ${file}`);
    assert.doesNotMatch(source, /insertAdjacentHTML\s*\(/, `insertAdjacentHTML in ${file}`);
    assert.doesNotMatch(source, /document\.write\s*\(/, `document.write in ${file}`);
    assert.doesNotMatch(source, /\beval\s*\(/, `eval in ${file}`);
    assert.doesNotMatch(source, /new\s+Function\s*\(/, `new Function in ${file}`);
  }
});

test('no fetch() outside safeFetchJson', () => {
  const sources = readAllSources();
  for (const [file, source] of sources) {
    if (file === 'api.ts') {
      const withoutSafeFn = source.replace(/export async function safeFetchJson[\s\S]*?\r?\n}\r?\n/, '');
      assert.doesNotMatch(withoutSafeFn, /\bfetch\s*\(/, 'extra fetch() inside api.ts');
    } else {
      assert.doesNotMatch(source, /\bfetch\s*\(/, `fetch() found in ${file}`);
    }
  }
});

test('tsconfig keeps strict type checking enabled', () => {
  const tsconfig = JSON.parse(read('tsconfig.json')) as { compilerOptions?: { strict?: boolean } };
  assert.strictEqual(tsconfig.compilerOptions?.strict, true);
});

test('sanitizeLastReadPosition resets invalid ayah and surah bounds', () => {
  assert.deepStrictEqual(sanitizeLastReadPosition('2', '9999'), { surah: 2, ayah: 1 });
  assert.deepStrictEqual(sanitizeLastReadPosition('999', '1'), { surah: null, ayah: null });
});

test('sanitizeReadingPreferences hardens storage values', () => {
  withMockStorage({ lastReadSurah: '999', lastReadAyah: '777', quranZoomLevel: '200', lastReadJuz: '31' }, (store) => {
    const output = sanitizeReadingPreferences();
    assert.strictEqual(output.surah, null);
    assert.strictEqual(output.ayah, null);
    assert.strictEqual(output.zoom, 30);
    assert.strictEqual(output.juz, null);
    assert.strictEqual(store.get('quranZoomLevel'), '30');
    assert.strictEqual(store.has('lastReadSurah'), false);
    assert.strictEqual(store.has('lastReadAyah'), false);
  });

  withMockStorage({ lastReadSurah: '2', lastReadAyah: '9999', quranZoomLevel: '-1' }, (store) => {
    const output = sanitizeReadingPreferences();
    assert.strictEqual(output.surah, 2);
    assert.strictEqual(output.ayah, 1);
    assert.strictEqual(output.zoom, 30);
    assert.strictEqual(store.get('lastReadAyah'), '1');
  });
});

test('validateApiAyahArray rejects malformed items and overlong translation', () => {
  const list = validateApiAyahArray([
    { numberInSurah: 1, text: 'ٱلْحَمْدُ', translation: 'ok', juz: 1 },
    { numberInSurah: -1, text: 'bad', translation: 'drop', juz: 2 },
    { numberInSurah: 2, text: 'abc', translation: 'x'.repeat(5001), juz: 99 },
    null,
    'bad'
  ]);
  assert.strictEqual(list.length, 2);
  assert.strictEqual(list[0]?.translation, 'ok');
  assert.strictEqual(list[1]?.translation, '');
  assert.strictEqual(list[1]?.juz, null);
});

test('validateApiAyahArray handles non-array input', () => {
  assert.deepStrictEqual(validateApiAyahArray(null), []);
  assert.deepStrictEqual(validateApiAyahArray(undefined), []);
  assert.deepStrictEqual(validateApiAyahArray({}), []);
  assert.deepStrictEqual(validateApiAyahArray('not an array'), []);
});

test('validateApiAyahArray caps oversized arrays to bound rendering', () => {
  const huge = Array.from({ length: 1000 }, () => ({ numberInSurah: 1, text: 'x', translation: 'y', juz: 1 }));
  assert.strictEqual(validateApiAyahArray(huge).length, 700);
});

test('contentLengthOf parses the Content-Length header defensively', () => {
  assert.strictEqual(contentLengthOf(new Headers({ 'Content-Length': '12345' })), 12345);
  assert.strictEqual(contentLengthOf(new Headers({})), null);
  assert.strictEqual(contentLengthOf(new Headers({ 'Content-Length': 'abc' })), null);
  assert.strictEqual(contentLengthOf(null), null);
  assert.strictEqual(contentLengthOf(undefined), null);
});

test('exceedsResponseLimit rejects oversized responses', () => {
  assert.strictEqual(exceedsResponseLimit(8 * 1024 * 1024 + 1), true);
  assert.strictEqual(exceedsResponseLimit(8 * 1024 * 1024), false);
  assert.strictEqual(exceedsResponseLimit(null), false);
});

test('index.html and 404.html carry a strict meta CSP for every host', () => {
  for (const file of ['index.html', '404.html']) {
    const html = read(file);
    const csp = html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)">/i)?.[1];
    assert.ok(csp, `${file} is missing the meta CSP`);
    assert.match(csp, /default-src 'self'/);
    assert.match(csp, /script-src 'self'/);
    assert.match(csp, /object-src 'none'/);
    assert.match(csp, /base-uri 'self'/);
    assert.doesNotMatch(csp, /unsafe-inline/, `${file} meta CSP must not allow unsafe-inline`);
    assert.doesNotMatch(csp, /unsafe-eval/, `${file} meta CSP must not allow unsafe-eval`);
    assert.doesNotMatch(csp, /upgrade-insecure-requests/, `${file} meta CSP must not break the http dev server`);
  }
});

test('vercel.json hardens transport and cross-origin isolation headers', () => {
  const vercel = read('vercel.json');
  assert.match(vercel, /"key": "Strict-Transport-Security"/);
  assert.match(vercel, /"key": "Cross-Origin-Opener-Policy"/);
  assert.match(vercel, /"key": "Cross-Origin-Resource-Policy"/);
  assert.match(vercel, /autoplay=\(\)/);
  assert.match(vercel, /fullscreen=\(\)/);
  assert.match(vercel, /"source": "\/\.env"/);
});

test('vercel.json route sources use only Vercel-valid patterns', () => {
  const vercel = read('vercel.json');
  const parsed = JSON.parse(vercel) as { rewrites?: Array<{ source: string; destination: string }> };
  for (const { source } of parsed.rewrites ?? []) {
    assert.match(source, /^\//, `source must start with /: ${source}`);
    assert.doesNotMatch(source, /\.\*$/, `source must not end with a bare .* wildcard: ${source}`);
  }
});
