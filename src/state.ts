/** Mutable application state (single source of truth). */

import { getSafeZoom } from './storage.ts';
import type { JuzSurahRecord, NormalizedAyah, SurahListItem } from './types.ts';

export interface SurahDetailCacheEntry {
  ar: NormalizedAyah[] | undefined;
  id: NormalizedAyah[] | undefined;
  lat: NormalizedAyah[] | undefined;
}

export interface AppState {
  allSurahs: SurahListItem[];
  currentOpenedSurah: number | null;
  activeJuzFilter: number | null;
  currentJuzData: JuzSurahRecord[] | null;
  isLocked: boolean;
  cachedAyahItems: HTMLElement[] | null;
  currentZoomLevel: number;
}

export const state: AppState = {
  allSurahs: [],
  currentOpenedSurah: null,
  activeJuzFilter: null,
  currentJuzData: null,
  isLocked: false,
  cachedAyahItems: null,
  currentZoomLevel: getSafeZoom()
};

/** Aborts in-flight surah detail requests when the user switches surahs. */
export let currentSurahAbortController: AbortController | null = null;

export function setCurrentSurahAbortController(controller: AbortController | null): void {
  currentSurahAbortController = controller;
}

/** In-memory cache of already fetched surah details. */
export const surahDetailCache = new Map<number, SurahDetailCacheEntry>();
