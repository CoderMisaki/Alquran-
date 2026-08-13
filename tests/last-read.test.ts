import './test-setup.ts';
import test from 'node:test';
import assert from 'node:assert';

import { checkLastRead, saveVisibleAyahAsLastRead, updateLastReadFromAyah } from '../src/app.ts';
import { state } from '../src/state.ts';
import { showListView } from '../src/ui.ts';
import type { SurahListItem } from '../src/types.ts';

interface FakeRect {
  top: number;
  bottom: number;
  width: number;
  height: number;
}

function ayahItem(ayah: string, rect: FakeRect): HTMLElement {
  return {
    dataset: { ayah, juz: '1' },
    getBoundingClientRect: () => rect
  } as unknown as HTMLElement;
}

const surahTwoMeta: SurahListItem = {
  number: 2,
  name: '',
  indoName: 'Al-Baqarah',
  indoTranslation: 'Sapi Betina',
  englishName: '',
  englishNameTranslation: '',
  numberOfAyahs: 286,
  revelationType: ''
};

interface HarnessOptions {
  detailVisible: boolean;
  items?: HTMLElement[];
  innerHeight?: number;
  ids?: Record<string, unknown>;
}

function withHarness(
  seed: Record<string, string>,
  opts: HarnessOptions,
  run: (store: Map<string, string>) => void
): void {
  const store = new Map<string, string>(Object.entries(seed));
  const g = globalThis as Record<string, unknown>;
  const originalDocument = g.document;
  const originalWindow = g.window;
  const originalStorage = g.localStorage;
  const originalOpenedSurah = state.currentOpenedSurah;
  const originalAllSurahs = state.allSurahs;

  const elStub = () => ({
    classList: { add() {}, remove() {}, toggle() {} },
    textContent: ''
  });
  const ids: Record<string, unknown> = opts.ids ?? {};

  state.currentOpenedSurah = 2;
  state.allSurahs = [surahTwoMeta];

  g.document = {
    ...(originalDocument as object),
    body: {
      classList: {
        contains: (cls: string) => opts.detailVisible && cls === 'in-surah-detail',
        remove() {}
      }
    },
    querySelectorAll: (sel: string) => (sel === '.ayah-item' ? (opts.items ?? []) : []),
    getElementById: (id: string) => (id in ids ? ids[id] : elStub())
  };
  g.window = { ...(originalWindow as object), innerHeight: opts.innerHeight ?? 1000 };
  g.localStorage = {
    getItem: (k: string) => (store.has(k) ? store.get(k) : null),
    setItem: (k: string, v: string) => { store.set(k, String(v)); },
    removeItem: (k: string) => { store.delete(k); },
    clear: () => { store.clear(); }
  };

  try {
    run(store);
  } finally {
    g.document = originalDocument;
    g.window = originalWindow;
    g.localStorage = originalStorage;
    state.currentOpenedSurah = originalOpenedSurah;
    state.allSurahs = originalAllSurahs;
  }
}

test('scroll-save ignores the hidden detail view (banner no longer stuck at ayah 1)', () => {
  withHarness(
    { lastReadSurah: '2', lastReadAyah: '7' },
    {
      detailVisible: false,
      items: [ayahItem('1', { top: 0, bottom: 100, width: 300, height: 100 })]
    },
    (store) => {
      saveVisibleAyahAsLastRead();
      assert.strictEqual(store.get('lastReadAyah'), '7');
    }
  );
});

test('scroll-save picks the ayah at the middle of the viewport', () => {
  withHarness(
    { lastReadSurah: '2', lastReadAyah: '1' },
    {
      detailVisible: true,
      innerHeight: 1000,
      items: [
        ayahItem('1', { top: 100, bottom: 200, width: 300, height: 100 }),
        ayahItem('7', { top: 500, bottom: 600, width: 300, height: 100 })
      ]
    },
    (store) => {
      saveVisibleAyahAsLastRead();
      assert.strictEqual(store.get('lastReadAyah'), '7');
    }
  );
});

test('scroll-save skips ayahs hidden with display:none', () => {
  withHarness(
    { lastReadSurah: '2', lastReadAyah: '1' },
    {
      detailVisible: true,
      innerHeight: 1000,
      items: [
        ayahItem('1', { top: 100, bottom: 200, width: 300, height: 100 }),
        ayahItem('5', { top: 0, bottom: 0, width: 0, height: 0 }),
        ayahItem('7', { top: 500, bottom: 600, width: 300, height: 100 })
      ]
    },
    (store) => {
      saveVisibleAyahAsLastRead();
      assert.strictEqual(store.get('lastReadAyah'), '7');
    }
  );
});

test('tapping an ayah stores it as the last read position', () => {
  withHarness({}, { detailVisible: true }, (store) => {
    updateLastReadFromAyah('7', '1');
    assert.strictEqual(store.get('lastReadSurah'), '2');
    assert.strictEqual(store.get('lastReadAyah'), '7');
    assert.strictEqual(store.get('lastReadJuz'), '1');
  });
});

test('banner renders the stored ayah, not ayah 1', () => {
  const info = { textContent: '' };
  withHarness(
    { lastReadSurah: '2', lastReadAyah: '7', lastReadJuz: '1' },
    { detailVisible: true, ids: { 'cr-ayah-info': info } },
    () => {
      checkLastRead();
      assert.strictEqual(info.textContent, 'Ayat 7 • Juz 1');
    }
  );
});

test('going back to the list does not overwrite the last read position', () => {
  withHarness(
    { lastReadSurah: '2', lastReadAyah: '7' },
    { detailVisible: false },
    (store) => {
      showListView();
      assert.strictEqual(store.get('lastReadSurah'), '2');
      assert.strictEqual(store.get('lastReadAyah'), '7');
    }
  );
});
