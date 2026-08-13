import './test-setup.ts';
import test from 'node:test';
import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { cleanBismillah } from '../src/api.ts';
import { indoSurahMeta } from '../src/meta.ts';
import {
  filterSurahsBySearch,
  matchesSurahSearch,
  normalizeSearchText,
  updateSearchClearVisibility
} from '../src/render.ts';
import { handleClearSearch } from '../src/app.ts';
import { sanitizeLastReadPosition } from '../src/storage.ts';
import { setupContinueReadingSwipe } from '../src/gestures.ts';
import { safeGetStorage, safeRemoveStorage, safeSetStorage } from '../src/storage.ts';
import type { SurahListItem } from '../src/types.ts';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/* ------------------------------ cleanBismillah ------------------------------ */

test('cleanBismillah', async (t) => {
  await t.test('returns original text for surah 1', () => {
    const text = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ ٱلْحَمْدُ لِلَّهِ رَبِّ ٱلْعَـٰلَمِينَ';
    assert.strictEqual(cleanBismillah(text, 1), text);
  });

  await t.test('returns original text for surah 9', () => {
    const text = 'بَرَآءَةٌۭ مِّنَ ٱللَّهِ وَرَسُولِهِۦٓ إِلَى ٱلَّذِينَ عَـٰهَدتُّم مِّنَ ٱلْمُشْرِكِينَ';
    assert.strictEqual(cleanBismillah(text, 9), text);
  });

  await t.test('trims bismillah for other surahs', () => {
    const text = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ الٓمٓ';
    assert.strictEqual(cleanBismillah(text, 2), 'الٓمٓ');
  });

  await t.test('returns original text if it does not start with bismillah', () => {
    const text = 'الٓمٓ ذَٰلِكَ ٱلْكِتَـٰبُ لَا رَيْبَ ۛ فِيهِ ۛ هُدًۭى لِّلْمُتَّقِينَ';
    assert.strictEqual(cleanBismillah(text, 2), text);
  });

  await t.test('returns original text if words < 5', () => {
    const text = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ';
    assert.strictEqual(cleanBismillah(text, 2), text);
  });

  await t.test('returns empty string for null text', () => {
    assert.strictEqual(cleanBismillah(null, 2), '');
  });
});

/* ------------------------------ surah search ------------------------------ */

function surah(number: number, extra: Partial<SurahListItem> = {}): SurahListItem {
  const meta = indoSurahMeta[number] ?? { name: '', translation: '' };
  return {
    number,
    name: '',
    indoName: meta.name,
    indoTranslation: meta.translation,
    englishName: '',
    englishNameTranslation: meta.translation,
    numberOfAyahs: 0,
    revelationType: '',
    ...extra
  };
}

for (const query of ['baqarah', 'al baqarah', 'al-baqarah']) {
  test(`search ${JSON.stringify(query)} finds Al-Baqarah`, () => {
    assert.strictEqual(matchesSurahSearch(surah(2), query), true);
  });
}

for (const query of ['annas', 'an nas', 'an-nas']) {
  test(`search ${JSON.stringify(query)} finds An-Nas`, () => {
    assert.strictEqual(matchesSurahSearch(surah(114), query), true);
  });
}

test('search supports surah number and Ya-Sin aliases', () => {
  assert.strictEqual(matchesSurahSearch(surah(36), '36'), true);
  assert.strictEqual(matchesSurahSearch(surah(36), 'yasin'), true);
  assert.strictEqual(matchesSurahSearch(surah(36), 'yaa siin'), true);
});

test('search normalization removes latin diacritics and light punctuation', () => {
  assert.strictEqual(normalizeSearchText('  Al—Baqarāh__  '), 'al baqarah');
});

test('search filters lists and preserves an empty result', () => {
  const juzOne = [surah(1), surah(2)];
  assert.deepStrictEqual(filterSurahsBySearch(juzOne, 'baqarah').map(({ number }) => number), [2]);
  assert.deepStrictEqual(filterSurahsBySearch(juzOne, 'an-nas'), []);
  assert.deepStrictEqual(filterSurahsBySearch(juzOne, '').map(({ number }) => number), [1, 2]);
});

test('search filters handles non-array input gracefully', () => {
  assert.deepStrictEqual(filterSurahsBySearch(null, 'baqarah'), []);
  assert.deepStrictEqual(filterSurahsBySearch(undefined, 'baqarah'), []);
});

test('clear search empties input and hides its clear button', () => {
  const originalDocument = (globalThis as Record<string, unknown>).document;
  const classes = new Set<string>();
  const input = { value: 'baqarah' };
  const clearButton = {
    classList: { toggle: (value: string, enabled: boolean) => (enabled ? classes.add(value) : classes.delete(value)) }
  };
  (globalThis as Record<string, unknown>).document = {
    ...(originalDocument as object),
    getElementById: (id: string) => (({ 'search-input': input, 'search-clear': clearButton }) as Record<string, unknown>)[id] ?? null
  };
  try {
    updateSearchClearVisibility(input.value);
    assert.strictEqual(classes.has('hidden'), false);
    handleClearSearch();
    assert.strictEqual(input.value, '');
    assert.strictEqual(classes.has('hidden'), true);
  } finally {
    (globalThis as Record<string, unknown>).document = originalDocument;
  }
});

/* ------------------------------ metadata & sanitize ------------------------------ */

test('all 114 local surah metadata entries are named without placeholders', () => {
  assert.strictEqual(Object.keys(indoSurahMeta).length, 114);
  for (let number = 1; number <= 114; number += 1) {
    assert.ok(indoSurahMeta[number]?.name);
    assert.doesNotMatch(indoSurahMeta[number]?.name ?? '', /^Surah\s+\d+$/i);
  }
});

test('sanitizeLastReadPosition remains safe for valid and invalid positions', () => {
  assert.deepStrictEqual(sanitizeLastReadPosition('36', '83'), { surah: 36, ayah: 83 });
  assert.deepStrictEqual(sanitizeLastReadPosition('36', '84'), { surah: 36, ayah: 1 });
});

/* ------------------------------ swipe gesture ------------------------------ */

interface SwipeHarness {
  card: Record<string, unknown>;
  classes: Set<string>;
  listeners: Map<string, (event: unknown) => void>;
  storage: Map<string, string>;
  styleValues: Map<string, string>;
  restore(): void;
}

function createSwipeHarness(): SwipeHarness {
  const listeners = new Map<string, (event: unknown) => void>();
  const classes = new Set<string>();
  const storage = new Map<string, string>([
    ['lastReadSurah', '2'],
    ['lastReadAyah', '25'],
    ['lastReadJuz', '1']
  ]);
  const g = globalThis as Record<string, unknown>;
  const originalDocument = g.document;
  const originalWindow = g.window;
  const originalStorage = g.localStorage;
  const styleValues = new Map<string, string>();
  const card = {
    style: {
      transform: '',
      opacity: '',
      setProperty: (key: string, value: string) => styleValues.set(key, String(value)),
      removeProperty: (key: string) => styleValues.delete(key)
    },
    classList: {
      add: (...values: string[]) => values.forEach((value) => classes.add(value)),
      remove: (...values: string[]) => values.forEach((value) => classes.delete(value))
    },
    addEventListener: (type: string, listener: (event: unknown) => void) => listeners.set(type, listener),
    setPointerCapture: () => {},
    hasPointerCapture: () => false
  };
  g.document = { ...(originalDocument as object), getElementById: (id: string) => (id === 'continue-reading' ? card : null) };
  g.window = {
    ...(originalWindow as object),
    requestAnimationFrame: (fn: () => void) => { fn(); return 1; },
    cancelAnimationFrame: () => {},
    setTimeout: (fn: () => void) => { fn(); return 1; }
  };
  g.localStorage = {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => { storage.set(key, String(value)); },
    removeItem: (key: string) => { storage.delete(key); }
  };
  const restore = () => {
    g.document = originalDocument;
    g.window = originalWindow;
    g.localStorage = originalStorage;
  };
  return { card: card as unknown as Record<string, unknown>, classes, listeners, storage, styleValues, restore };
}

function dispatchSwipe(harness: SwipeHarness, fromX: number, toX: number, y = 10): void {
  harness.listeners.get('pointerdown')?.({ pointerId: 1, button: 0, clientX: fromX, clientY: y });
  harness.listeners.get('pointermove')?.({ pointerId: 1, clientX: toX, clientY: y });
  harness.listeners.get('pointerup')?.({ pointerId: 1, clientX: toX, clientY: y });
}

test('small last-read drag snaps back without clearing storage', () => {
  const harness = createSwipeHarness();
  try {
    setupContinueReadingSwipe(() => {});
    dispatchSwipe(harness, 200, 170);
    assert.strictEqual(harness.storage.get('lastReadSurah'), '2');
    assert.strictEqual((harness.card as { style: { transform: string } }).style.transform, '');
    assert.strictEqual((harness.card as { style: { opacity: string } }).style.opacity, '');
  } finally { harness.restore(); }
});

test('last-read drag beyond threshold clears storage and hides card', () => {
  const harness = createSwipeHarness();
  try {
    setupContinueReadingSwipe(() => {});
    dispatchSwipe(harness, 200, 70);
    assert.strictEqual(harness.storage.has('lastReadSurah'), false);
    assert.strictEqual(harness.storage.has('lastReadAyah'), false);
    assert.strictEqual(harness.storage.has('lastReadJuz'), false);
    assert.strictEqual(harness.classes.has('hidden'), true);
  } finally { harness.restore(); }
});

test('last-read click without drag resumes reading', () => {
  const harness = createSwipeHarness();
  let resumed = 0;
  try {
    setupContinueReadingSwipe(() => { resumed += 1; });
    harness.listeners.get('pointerdown')?.({ pointerId: 1, button: 0, clientX: 200, clientY: 10 });
    harness.listeners.get('pointerup')?.({ pointerId: 1, clientX: 200, clientY: 10 });
    harness.listeners.get('click')?.({ preventDefault: () => {}, stopPropagation: () => {} });
    assert.strictEqual(resumed, 1);
  } finally { harness.restore(); }
});

test('last-read swipe does not resume reading and clears transient styles and classes', () => {
  const harness = createSwipeHarness();
  let resumed = 0;
  try {
    harness.classes.add('is-pressed');
    setupContinueReadingSwipe(() => { resumed += 1; });
    dispatchSwipe(harness, 200, 70);
    harness.listeners.get('click')?.({ preventDefault: () => {}, stopPropagation: () => {} });
    assert.strictEqual(resumed, 0);
    assert.strictEqual((harness.card as { style: { transform: string } }).style.transform, '');
    assert.strictEqual((harness.card as { style: { opacity: string } }).style.opacity, '');
    assert.strictEqual(harness.styleValues.has('--swipe-ratio'), false);
    for (const name of ['is-pressed', 'cr-swiping', 'cr-snap-back', 'cr-swipe-out-left']) {
      assert.strictEqual(harness.classes.has(name), false);
    }
  } finally { harness.restore(); }
});

test('vertical last-read gesture keeps native scrolling behavior without swipe styles', () => {
  const harness = createSwipeHarness();
  try {
    setupContinueReadingSwipe(() => {});
    harness.listeners.get('pointerdown')?.({ pointerId: 1, button: 0, clientX: 200, clientY: 10 });
    harness.listeners.get('pointermove')?.({ pointerId: 1, clientX: 198, clientY: 80 });
    harness.listeners.get('pointerup')?.({ pointerId: 1, clientX: 198, clientY: 80 });
    assert.strictEqual((harness.card as { style: { transform: string } }).style.transform, '');
    assert.strictEqual((harness.card as { style: { opacity: string } }).style.opacity, '');
    assert.strictEqual(harness.classes.has('cr-swiping'), false);
    assert.strictEqual(harness.storage.get('lastReadSurah'), '2');
  } finally { harness.restore(); }
});

test('last-read swipe setup is safe when the card is absent', () => {
  const g = globalThis as Record<string, unknown>;
  const originalDocument = g.document;
  g.document = { ...(originalDocument as object), getElementById: () => null };
  try {
    assert.doesNotThrow(() => setupContinueReadingSwipe(() => {}));
  } finally {
    g.document = originalDocument;
  }
});

/* ------------------------------ static file integrity ------------------------------ */

test('style.css contains CSS only, without accidentally embedded JavaScript', () => {
  const css = fs.readFileSync(path.join(root, 'assets/css/style.css'), 'utf8');
  assert.doesNotMatch(css, /\bfunction\s+[A-Za-z_$]/);
  assert.doesNotMatch(css, /\b(?:let|const|var)\s+[A-Za-z_$]/);
  assert.doesNotMatch(css, /document\.|localStorage|API_BASE/);
  assert.doesNotMatch(css, /^(?:<<<<<<<|=======|>>>>>>>|PATH:)/m);
  assert.match(css, /\.empty-state\s*\{[^}]*grid-column:\s*1\s*\/\s*-1;/s);
});

test('target logic is declared exactly once across the TypeScript sources', () => {
  const srcDir = path.join(root, 'src');
  const combined = fs.readdirSync(srcDir)
    .filter((file) => file.endsWith('.ts'))
    .map((file) => fs.readFileSync(path.join(srcDir, file), 'utf8'))
    .join('\n');
  assert.doesNotMatch(combined, /^(?:<<<<<<<|=======|>>>>>>>|PATH:)/m);
  for (const name of ['bindEvents', 'setupContinueReadingSwipe', 'applySearchAndFilter']) {
    const matches = combined.match(new RegExp(`function ${name}\\(`, 'g')) ?? [];
    assert.strictEqual(matches.length, 1, `${name} must have one declaration`);
  }
});

/* ------------------------------ safe storage ------------------------------ */

test('safeGetStorage returns value when localStorage works', () => {
  const g = globalThis as Record<string, unknown>;
  const storage = g.localStorage as { getItem: (key: string) => string | null };
  const originalGet = storage.getItem;
  storage.getItem = (key: string) => (key === 'test_key' ? 'test_val' : null);
  try {
    assert.strictEqual(safeGetStorage('test_key'), 'test_val');
  } finally {
    storage.getItem = originalGet;
  }
});

test('safeGetStorage returns null and does not throw when localStorage fails', () => {
  const g = globalThis as Record<string, unknown>;
  const storage = g.localStorage as { getItem: (key: string) => string | null };
  const originalGet = storage.getItem;
  storage.getItem = () => { throw new Error('QuotaExceeded'); };
  try {
    assert.doesNotThrow(() => {
      const val = safeGetStorage('test_key');
      assert.strictEqual(val, null);
    });
  } finally {
    storage.getItem = originalGet;
  }
});

test('safeSetStorage sets value as string when localStorage works', () => {
  const g = globalThis as Record<string, unknown>;
  const storage = g.localStorage as { setItem: (key: string, value: string) => void };
  const originalSet = storage.setItem;
  let storedKey: string | null = null;
  let storedVal: string | null = null;
  storage.setItem = (key: string, val: string) => { storedKey = key; storedVal = val; };
  try {
    safeSetStorage('test_key', 123);
    assert.strictEqual(storedKey, 'test_key');
    assert.strictEqual(storedVal, '123');
  } finally {
    storage.setItem = originalSet;
  }
});

test('safeSetStorage does not throw when localStorage fails', () => {
  const g = globalThis as Record<string, unknown>;
  const storage = g.localStorage as { setItem: (key: string, value: string) => void };
  const originalSet = storage.setItem;
  storage.setItem = () => { throw new Error('QuotaExceeded'); };
  try {
    assert.doesNotThrow(() => safeSetStorage('test_key', 'val'));
  } finally {
    storage.setItem = originalSet;
  }
});

test('safeRemoveStorage removes value when localStorage works', () => {
  const g = globalThis as Record<string, unknown>;
  const storage = g.localStorage as { removeItem: (key: string) => void };
  const originalRemove = storage.removeItem;
  let removedKey: string | null = null;
  storage.removeItem = (key: string) => { removedKey = key; };
  try {
    safeRemoveStorage('test_key');
    assert.strictEqual(removedKey, 'test_key');
  } finally {
    storage.removeItem = originalRemove;
  }
});

test('safeRemoveStorage does not throw when localStorage fails', () => {
  const g = globalThis as Record<string, unknown>;
  const storage = g.localStorage as { removeItem: (key: string) => void };
  const originalRemove = storage.removeItem;
  storage.removeItem = () => { throw new Error('SecurityError'); };
  try {
    assert.doesNotThrow(() => safeRemoveStorage('test_key'));
  } finally {
    storage.removeItem = originalRemove;
  }
});
