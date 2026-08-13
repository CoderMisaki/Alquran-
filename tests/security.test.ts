import './test-setup.ts';
import test from 'node:test';
import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { safeFetchJson, validateApiAyahArray } from '../src/api.ts';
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
