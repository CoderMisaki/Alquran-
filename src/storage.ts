/** Safe localStorage access and reading-preferences sanitization. */

import { SAFE_STORAGE_DEFAULTS, STORAGE_KEYS, SURAH_AYAH_LIMITS } from './constants.ts';
import { parseBoundedInt } from './utils.ts';
import type { ReadingPreferences } from './types.ts';

export function safeGetStorage(key: string): string | null {
  try { return localStorage.getItem(key); } catch { return null; }
}

export function safeSetStorage(key: string, value: unknown): void {
  try { localStorage.setItem(key, String(value)); } catch { /* storage unavailable */ }
}

export function safeRemoveStorage(key: string): void {
  try { localStorage.removeItem(key); } catch { /* storage unavailable */ }
}

export function sanitizeLastReadPosition(
  surahRaw: string | null,
  ayahRaw: string | null
): { surah: number | null; ayah: number | null } {
  const surah = parseBoundedInt(surahRaw, 1, 114);
  if (!surah) return { surah: SAFE_STORAGE_DEFAULTS.surah, ayah: SAFE_STORAGE_DEFAULTS.ayah };
  const maxAyah = SURAH_AYAH_LIMITS[surah] || 286;
  const ayah = parseBoundedInt(ayahRaw, 1, maxAyah);
  if (!ayah) return { surah, ayah: 1 };
  return { surah, ayah };
}

/** Reads, validates and re-persists all reading preferences. */
export function sanitizeReadingPreferences(): ReadingPreferences {
  const zoom = parseBoundedInt(safeGetStorage(STORAGE_KEYS.zoom), 0, 100) ?? SAFE_STORAGE_DEFAULTS.zoom;
  const sanitizedRead = sanitizeLastReadPosition(
    safeGetStorage(STORAGE_KEYS.lastReadSurah),
    safeGetStorage(STORAGE_KEYS.lastReadAyah)
  );
  const juz = parseBoundedInt(safeGetStorage(STORAGE_KEYS.lastReadJuz), 1, 30) ?? SAFE_STORAGE_DEFAULTS.juz;

  safeSetStorage(STORAGE_KEYS.zoom, zoom);
  if (sanitizedRead.surah === null) {
    safeRemoveStorage(STORAGE_KEYS.lastReadSurah);
    safeRemoveStorage(STORAGE_KEYS.lastReadAyah);
  } else {
    safeSetStorage(STORAGE_KEYS.lastReadSurah, sanitizedRead.surah);
    safeSetStorage(STORAGE_KEYS.lastReadAyah, sanitizedRead.ayah);
  }
  if (juz === null) safeRemoveStorage(STORAGE_KEYS.lastReadJuz);
  else safeSetStorage(STORAGE_KEYS.lastReadJuz, juz);

  return { zoom, ...sanitizedRead, juz };
}

export function getSafeTheme(): 'dark' | 'light' {
  const v = safeGetStorage(STORAGE_KEYS.theme);
  return v === 'dark' || v === 'light' ? v : 'light';
}

export function getSafeZoom(): number {
  return sanitizeReadingPreferences().zoom;
}

export function getSafeLastRead(): { surah: number | null; ayah: number | null; juz: number | null } {
  const pref = sanitizeReadingPreferences();
  return { surah: pref.surah, ayah: pref.ayah, juz: pref.juz };
}
