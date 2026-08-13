/** Domain model shared across the application. */

export interface LocalSurahMeta {
  name: string;
  translation: string;
  aliases?: string[];
}

export interface SurahListItem {
  number: number;
  /** Arabic name from the API (may be empty in offline mode). */
  name: string;
  indoName: string;
  indoTranslation: string;
  englishName: string;
  englishNameTranslation: string;
  numberOfAyahs: number;
  revelationType: string;
}

/** Loose shape of an ayah object coming from the alquran.cloud API. */
export interface ApiAyah {
  numberInSurah?: unknown;
  text?: unknown;
  translation?: unknown;
  juz?: unknown;
}

/** Validated ayah rendered in the detail view. */
export interface Ayah {
  numberInSurah: number;
  text: string;
  translation: string;
  juz: number | null;
}

/** Ayah normalized for rendering (no translation field). */
export interface NormalizedAyah {
  numberInSurah: number;
  text: string;
  juz: number | null;
}

export interface SurahDetailMeta {
  indoName?: string;
  number?: number;
  numberOfAyahs?: number;
}

export interface JuzSurahMeta {
  number: number;
  name: string;
  indoName: string;
  indoTranslation: string;
  englishName: string;
  englishNameTranslation: string;
  numberOfAyahs: number;
}

export interface JuzSurahRecord {
  meta: JuzSurahMeta;
  ayahsAr: NormalizedAyah[];
  ayahsId: NormalizedAyah[];
  ayahsLat: NormalizedAyah[];
}

export interface JuzMappedSurah extends Partial<JuzSurahMeta> {
  number: number;
  juzStartAyah: number | string;
  juzEndAyah: number | string;
  _src?: JuzSurahRecord;
}

export interface ReadingPreferences {
  zoom: number;
  surah: number | null;
  ayah: number | null;
  juz: number | null;
}

export interface SafeFetchOptions {
  timeoutMs?: number;
  signal?: AbortSignal | null;
}

/** Shape of one surah entry in the rioastamal/quran-json fallback repository. */
export interface FallbackSurahEntry {
  number?: unknown;
  name?: unknown;
  number_of_ayah?: unknown;
  text?: Record<string, unknown>;
  translations?: {
    id?: {
      name?: unknown;
      text?: Record<string, unknown>;
    };
  };
}

export interface FallbackSurahFile {
  [surahNumber: string]: FallbackSurahEntry | undefined;
}
