/** Rendering: surah list, surah detail, juz cards and search filtering. */

import { cleanBismillah, normalizeAyah, validateApiAyahArray } from './api.ts';
import { indoSurahMeta } from './meta.ts';
import { createTextElement, qs, validSurahNumber } from './utils.ts';
import type { JuzMappedSurah, JuzSurahRecord, LocalSurahMeta, NormalizedAyah, SurahDetailMeta, SurahListItem } from './types.ts';

export type SurahOpenHandler = (surahNumber: number, meta: SurahListItem) => void;
export type JuzSurahOpenHandler = (record: JuzSurahRecord, mapped: JuzMappedSurah) => void;

export function renderSurahList(surahs: SurahListItem[], onOpen: SurahOpenHandler): void {
  const grid = qs('surah-grid');
  if (!grid) return;

  const frag = document.createDocumentFragment();
  grid.replaceChildren();

  (Array.isArray(surahs) ? surahs : []).forEach((s) => {
    if (!validSurahNumber(s.number)) return;

    const b = createTextElement('button', 'surah-card tap-effect', '');
    (b as HTMLButtonElement).type = 'button';
    b.addEventListener('click', () => onOpen(s.number, s));

    const left = createTextElement('div', 'surah-info-left', '');

    const numberBox = document.createElement('div');
    numberBox.className = 'surah-number';

    const numberSpan = document.createElement('span');
    numberSpan.textContent = String(s.number);

    const det = createTextElement('div', 'surah-details', '');
    det.append(
      createTextElement('h3', '', s.indoName || ''),
      createTextElement('p', '', `${s.indoTranslation || ''} • ${s.numberOfAyahs || 0} Ayat`)
    );

    numberBox.appendChild(numberSpan);
    left.append(numberBox, det);

    b.append(left, createTextElement('div', 'surah-arabic-name', s.name || ''));
    frag.appendChild(b);
  });

  if (!frag.childNodes.length) {
    frag.appendChild(createTextElement('p', 'empty-state', 'Pencarian tidak ditemukan.'));
  }

  grid.appendChild(frag);
}

export function mapJuzSurahData(list: JuzSurahRecord[]): JuzMappedSurah[] {
  return (Array.isArray(list) ? list : []).map((item) => {
    const ar = item?.ayahsAr ?? [];
    return {
      ...item.meta,
      juzStartAyah: ar[0]?.numberInSurah ?? '-',
      juzEndAyah: ar.length ? (ar[ar.length - 1]?.numberInSurah ?? '-') : '-',
      _src: item
    };
  });
}

export function createJuzSurahCard(m: JuzMappedSurah, onOpen: JuzSurahOpenHandler): HTMLElement | null {
  if (!validSurahNumber(m.number)) return null;

  const b = createTextElement('button', 'surah-card tap-effect', '');
  (b as HTMLButtonElement).type = 'button';

  b.addEventListener('click', () => {
    const src = m._src;
    if (src?.ayahsAr) onOpen(src, m);
  });

  const left = createTextElement('div', 'surah-info-left', '');

  const nb = document.createElement('div');
  nb.className = 'surah-number';

  const sp = document.createElement('span');
  sp.textContent = String(m.number);
  nb.appendChild(sp);

  const det = createTextElement('div', 'surah-details', '');
  det.append(
    createTextElement('h3', '', m.indoName || indoSurahMeta[m.number]?.name || ''),
    createTextElement('p', '', `${m.indoTranslation || ''} • Ayat ${m.juzStartAyah}-${m.juzEndAyah}`)
  );

  left.append(nb, det);
  b.append(left, createTextElement('div', 'surah-arabic-name', m.name || ''));

  return b;
}

export function renderJuzSurahList(list: JuzSurahRecord[], onOpen: JuzSurahOpenHandler): void {
  const grid = qs('surah-grid');
  if (!grid) return;

  grid.replaceChildren();

  const mapped = mapJuzSurahData(list);
  const frag = document.createDocumentFragment();

  mapped.forEach((m) => {
    const card = createJuzSurahCard(m, onOpen);
    if (card) frag.appendChild(card);
  });

  if (!frag.childNodes.length) {
    frag.appendChild(createTextElement('p', 'empty-state', 'Pencarian tidak ditemukan.'));
  }

  grid.appendChild(frag);
}

export function renderJuzSpecificSurahDetail(
  meta: SurahDetailMeta | null | undefined,
  ar: NormalizedAyah[] | null | undefined,
  id: NormalizedAyah[] | null | undefined,
  lat: NormalizedAyah[] | null | undefined
): void {
  const head = qs('surah-header-detail');
  const list = qs('ayah-list');
  if (!head || !list) return;

  head.replaceChildren(
    createTextElement('h2', '', meta?.indoName || ''),
    createTextElement('p', '', `Surah ke-${meta?.number || ''} • ${meta?.numberOfAyahs || 0} Ayat`)
  );
  list.replaceChildren();

  const frag = document.createDocumentFragment();
  const arArr = Array.isArray(ar) ? ar : [];
  const idArr = Array.isArray(id) ? id : [];
  const latArr = Array.isArray(lat) ? lat : [];

  arArr.forEach((a, idx) => {
    const va = normalizeAyah(a);
    if (!va) return;
    const vi = normalizeAyah(idArr[idx]);
    const vl = normalizeAyah(latArr[idx]);

    const item = createTextElement('div', 'ayah-item', '');
    item.dataset.ayah = String(va.numberInSurah);
    if (va.juz) item.dataset.juz = String(va.juz);

    const ayahTop = createTextElement('div', 'ayah-top', '');
    const numberBadge = createTextElement('div', 'ayah-number-badge', `Ayat ${va.numberInSurah}`);
    const isFirst = idx === 0 || va.numberInSurah === 1;
    const arabicDiv = createTextElement('div', 'ayah-arabic', isFirst ? cleanBismillah(va.text, meta?.number) : va.text);
    ayahTop.append(numberBadge, arabicDiv);

    const translations = createTextElement('div', 'ayah-translations', '');
    const latinDiv = createTextElement('div', 'ayah-latin', vl?.text || '');
    const indoDiv = createTextElement('div', 'ayah-indo', vi?.text || '');
    translations.append(latinDiv, indoDiv);

    item.append(ayahTop, translations);
    frag.appendChild(item);
  });

  list.appendChild(frag);
}

export function renderSurahDetail(
  meta: SurahDetailMeta | null | undefined,
  ar: unknown,
  id: unknown,
  lat: unknown
): void {
  renderJuzSpecificSurahDetail(meta, validateApiAyahArray(ar), validateApiAyahArray(id), validateApiAyahArray(lat));
}

export function normalizeSearchText(value: unknown): string {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[’‘`´]/g, "'")
    .replace(/[-_]+/g, ' ')
    .replace(/[^\p{L}\p{N}'\s]+/gu, ' ')
    .replace(/'+/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function getSurahSearchText(surah: SurahListItem | null | undefined): string {
  const meta = (surah ?? {}) as Partial<SurahListItem>;
  const localMeta: LocalSurahMeta = indoSurahMeta[Number(meta.number)] ?? { name: '', translation: '' };
  const values: unknown[] = [
    meta.number, meta.indoName, localMeta.name, ...(localMeta.aliases || []), meta.name,
    meta.indoTranslation, localMeta.translation, meta.englishName, meta.englishNameTranslation,
    meta.revelationType
  ];
  const normalized = values.map(normalizeSearchText).filter(Boolean);
  return `${normalized.join(' ')} ${normalized.map((value) => value.replace(/\s+/g, '')).join(' ')}`;
}

export function matchesSurahSearch(surah: SurahListItem, query: unknown): boolean {
  const normalizedQuery = normalizeSearchText(query);
  if (!normalizedQuery) return true;
  const searchText = getSurahSearchText(surah);
  return searchText.includes(normalizedQuery) || searchText.includes(normalizedQuery.replace(/\s+/g, ''));
}

export function filterSurahsBySearch(surahs: SurahListItem[] | null | undefined, query: unknown): SurahListItem[] {
  return (Array.isArray(surahs) ? surahs : []).filter((surah) => matchesSurahSearch(surah, query));
}

export function updateSearchClearVisibility(query: unknown): void {
  qs('search-clear')?.classList.toggle('hidden', !String(query ?? '').trim());
}

export function clearSearch(): void {
  const input = qs('search-input') as HTMLInputElement | null;
  if (input) input.value = '';
}
