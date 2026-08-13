/**
 * Network layer. Every external request MUST go through `safeFetchJson`,
 * which enforces the origin allowlist, a timeout and an optional abort signal.
 */

import { ALLOWED_ORIGINS, SURAH_AYAH_LIMITS } from './constants.ts';
import { indoSurahMeta } from './meta.ts';
import { asPositiveInt, HAS_WINDOW, parseBoundedInt, validSurahNumber } from './utils.ts';
import type { Ayah, ApiAyah, FallbackSurahFile, NormalizedAyah, SafeFetchOptions, SurahListItem } from './types.ts';

export async function safeFetchJson<T = unknown>(url: string, options: SafeFetchOptions = {}): Promise<T> {
  const { timeoutMs = 10000, signal = null } = options;
  const parsed = new URL(url, HAS_WINDOW && window.location ? window.location.origin : 'http://localhost');
  if (!ALLOWED_ORIGINS.has(parsed.origin)) throw new Error('URL tidak diizinkan');

  const controller = new AbortController();
  const onExternalAbort = () => controller.abort();
  if (signal) {
    if (signal.aborted) controller.abort();
    else signal.addEventListener('abort', onExternalAbort);
  }
  const timeoutId = (HAS_WINDOW ? window.setTimeout : setTimeout)(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(parsed.toString(), {
      method: 'GET',
      signal: controller.signal,
      headers: { Accept: 'application/json' },
      cache: 'no-store',
      credentials: 'omit',
      referrerPolicy: 'no-referrer'
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return (await response.json()) as T;
  } catch (error) {
    if (error instanceof SyntaxError) throw new Error('JSON invalid');
    if (controller.signal.aborted) {
      const reason = signal?.aborted ? 'Dibatalkan' : 'Waktu habis';
      throw Object.assign(new Error(reason), { name: 'AbortError' });
    }
    throw error;
  } finally {
    (HAS_WINDOW ? window.clearTimeout : clearTimeout)(timeoutId);
    if (signal) signal.removeEventListener('abort', onExternalAbort);
  }
}

/** Validates an untrusted API ayah array, dropping malformed entries. */
export function validateApiAyahArray(
  input: unknown,
  { maxArabicLength = 2000, maxTranslationLength = 4000 }: { maxArabicLength?: number; maxTranslationLength?: number } = {}
): Ayah[] {
  if (!Array.isArray(input)) return [];
  return (input as ApiAyah[]).map((item) => {
    if (!item || typeof item !== 'object') return null;
    const numberInSurah = parseBoundedInt(item.numberInSurah, 1, 286);
    const text = typeof item.text === 'string' && item.text.length <= maxArabicLength ? item.text : '';
    if (!numberInSurah) return null;
    return {
      numberInSurah,
      text,
      translation: typeof item.translation === 'string' && item.translation.length <= maxTranslationLength ? item.translation : '',
      juz: parseBoundedInt(item.juz, 1, 30)
    };
  }).filter((ayah): ayah is Ayah => ayah !== null);
}

export function normalizeAyah(a: unknown): NormalizedAyah | null {
  const source = (a ?? null) as ApiAyah | null;
  const n = parseBoundedInt(source?.numberInSurah, 1, 286);
  if (!n) return null;
  const juzNum = Number(source?.juz);
  const juz = Number.isInteger(juzNum) && juzNum >= 1 && juzNum <= 30 ? juzNum : null;
  return { numberInSurah: n, juz, text: typeof source?.text === 'string' ? source.text : '' };
}

/**
 * Strips the leading bismillah from the first ayah of a surah, except for
 * surah 1 (where it is part of the ayah) and surah 9 (which has none).
 */
export function cleanBismillah(text: unknown, surahNumber: number | undefined): string {
  if (surahNumber === 1 || surahNumber === 9) return String(text ?? '');
  const words = String(text ?? '').trim().split(/\s+/);
  if (words.length > 4 && (words[0] ?? '').replace(/[^\u0621-\u064A]/g, '') === 'بسم') {
    return words.slice(4).join(' ').trim();
  }
  return String(text ?? '');
}

/** Maps a raw alquran.cloud `/surah` payload item to the app list model. */
export function mapApiSurah(raw: unknown): SurahListItem | null {
  if (!raw || typeof raw !== 'object') return null;
  const s = raw as Record<string, unknown>;
  const n = Number(s.number);
  if (!validSurahNumber(n)) return null;
  const meta = indoSurahMeta[n] ?? { name: '', translation: '' };
  return {
    number: n,
    name: typeof s.name === 'string' ? s.name : '',
    indoName: meta.name || (typeof s.englishName === 'string' ? s.englishName : ''),
    indoTranslation: meta.translation || (typeof s.englishNameTranslation === 'string' ? s.englishNameTranslation : ''),
    englishName: typeof s.englishName === 'string' ? s.englishName : '',
    englishNameTranslation: typeof s.englishNameTranslation === 'string' ? s.englishNameTranslation : '',
    numberOfAyahs: asPositiveInt(s.numberOfAyahs) || asPositiveInt(s.number_of_ayah) || SURAH_AYAH_LIMITS[n] || 0,
    revelationType: typeof s.revelationType === 'string' ? s.revelationType : ''
  };
}

/** Offline surah list built entirely from bundled metadata (no network). */
export function buildLocalSurahList(): SurahListItem[] {
  return Object.entries(indoSurahMeta).map(([num, meta]) => {
    const n = Number(num);
    return {
      number: n,
      name: '',
      indoName: meta.name,
      indoTranslation: meta.translation,
      englishName: '',
      englishNameTranslation: meta.translation,
      numberOfAyahs: SURAH_AYAH_LIMITS[n] || 0,
      revelationType: ''
    };
  }).filter((s) => validSurahNumber(s.number));
}

/** Parses one surah entry of the rioastamal/quran-json fallback repository. */
export function parseFallbackSurahEntry(
  fallback: FallbackSurahFile | null | undefined,
  surahNum: number
): { ayahs: NormalizedAyah[]; indoAyahs: NormalizedAyah[] } {
  const entry = fallback?.[String(surahNum)] ?? undefined;
  const textMap = entry && typeof entry.text === 'object' && entry.text ? entry.text : {};
  const indoText = entry?.translations?.id?.text;
  const indoMap = indoText && typeof indoText === 'object' ? indoText : {};
  const ayahs = Object.keys(textMap)
    .map((key): NormalizedAyah | null => {
      const numberInSurah = parseBoundedInt(key, 1, 286);
      if (!numberInSurah) return null;
      const value = textMap[key];
      return { numberInSurah, text: typeof value === 'string' ? value : '', juz: null };
    })
    .filter((ayah): ayah is NormalizedAyah => ayah !== null)
    .sort((a, b) => a.numberInSurah - b.numberInSurah);
  const indoAyahs = ayahs.map((a) => {
    const value = indoMap[String(a.numberInSurah)];
    return { ...a, text: typeof value === 'string' ? value : '' };
  });
  return { ayahs, indoAyahs };
}
