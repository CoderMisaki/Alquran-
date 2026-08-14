/** Application orchestration: data loading, navigation, last-read, lock mode, wiring. */

import {
  buildLocalSurahList,
  mapApiSurah,
  parseFallbackSurahEntry,
  safeFetchJson
} from './api.ts';
import { API_BASE, FALLBACK_SURAH_DETAIL_BASE, MAX_API_ITEMS, STORAGE_KEYS, SURAH_AYAH_LIMITS } from './constants.ts';
import { setupContinueReadingSwipe } from './gestures.ts';
import { indoSurahMeta } from './meta.ts';
import {
  clearSearch,
  filterSurahsBySearch,
  renderJuzSurahList,
  renderSurahDetail,
  renderSurahList,
  renderJuzSpecificSurahDetail,
  updateSearchClearVisibility
} from './render.ts';
import {
  currentSurahAbortController,
  setCurrentSurahAbortController,
  state,
  surahDetailCache
} from './state.ts';
import {
  getSafeLastRead,
  safeGetStorage,
  safeRemoveStorage,
  safeSetStorage
} from './storage.ts';
import {
  closeModal,
  handleZoomPress,
  initThemeToggle,
  applyZoom,
  resetDetailScrollPosition,
  showDetailView,
  showListView,
  showLoader,
  showToast,
  toggleBackButtonCollapse,
  updateNavButtonsVisibility
} from './ui.ts';
import { debounce, HAS_DOM, HAS_WINDOW, parseBoundedInt, qs, validJuz, validSurahNumber } from './utils.ts';
import type { FallbackSurahFile, JuzSurahRecord, NormalizedAyah, SurahListItem } from './types.ts';

/* ---------------------------------- last read ---------------------------------- */

export function updateLastReadFromAyah(ayahNumber: unknown, juzNumber: unknown = null): void {
  if (!state.currentOpenedSurah) return;
  const ayah = parseBoundedInt(ayahNumber, 1, SURAH_AYAH_LIMITS[state.currentOpenedSurah] || 286);
  if (!ayah) return;
  safeSetStorage(STORAGE_KEYS.lastReadSurah, state.currentOpenedSurah);
  safeSetStorage(STORAGE_KEYS.lastReadAyah, ayah);
  if (validJuz(juzNumber)) safeSetStorage(STORAGE_KEYS.lastReadJuz, Number(juzNumber));
  else safeRemoveStorage(STORAGE_KEYS.lastReadJuz);
}

/**
 * Remembers the ayah nearest to the middle of the viewport as last read.
 * Only runs while the surah detail view is actually visible: when the list
 * view is shown the detail is display:none, so every ayah rect is 0,0 and
 * the first item would otherwise be picked and overwrite the real position.
 */
export function saveVisibleAyahAsLastRead(): void {
  if (!HAS_DOM) return;
  const body = document.body;
  if (!body || !body.classList.contains('in-surah-detail')) return;
  const items = Array.from(document.querySelectorAll('.ayah-item')) as HTMLElement[];
  if (!items.length) return;
  const viewportMid = window.innerHeight * 0.5;
  let chosen: HTMLElement | null = null;
  let minDist = Number.POSITIVE_INFINITY;
  items.forEach((item) => {
    const rect = item.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) return; // display:none (hidden/locked ayah)
    if (rect.bottom < 0 || rect.top > window.innerHeight) return;
    const dist = Math.abs(rect.top - viewportMid);
    if (dist < minDist) {
      minDist = dist;
      chosen = item;
    }
  });
  if (chosen) {
    const chosenEl = chosen as HTMLElement;
    const oldAyah = getSafeLastRead().ayah;
    updateLastReadFromAyah(chosenEl.dataset.ayah, chosenEl.dataset.juz);
    if (oldAyah !== Number(chosenEl.dataset.ayah)) checkLastRead();
  }
}

export function checkLastRead(): void {
  const lr = getSafeLastRead();
  const card = qs('continue-reading');
  if (!card) return;
  if (!lr.surah || !lr.ayah) return card.classList.add('hidden');
  const meta = state.allSurahs.find((s) => s.number === lr.surah);
  if (!meta) return card.classList.add('hidden');
  const surahName = meta.indoName || meta.name || '';
  const nameEl = qs('cr-surah-name');
  const infoEl = qs('cr-ayah-info');
  if (nameEl) nameEl.textContent = surahName ? `Surah ${surahName}` : 'Surah';
  if (infoEl) infoEl.textContent = `Ayat ${lr.ayah}${lr.juz ? ` • Juz ${lr.juz}` : ''}`;
  card.classList.remove('hidden', 'cr-swipe-out-left');
}

export async function resumeReading(): Promise<void> {
  const lr = getSafeLastRead();
  if (!lr.surah) return;
  const meta = state.allSurahs.find((s) => s.number === lr.surah);
  if (!meta) return;
  await fetchSurahDetail(lr.surah, meta);
  const target = document.querySelector(`.ayah-item[data-ayah="${lr.ayah || 1}"]`);
  if (target) {
    requestAnimationFrame(() => {
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }
}

/* ---------------------------------- data loading ---------------------------------- */

interface SurahListResponse {
  data?: unknown;
}

interface SurahDetailResponse {
  data?: { ayahs?: unknown };
}

export async function fetchAllSurahs(): Promise<void> {
  try {
    const payload = await safeFetchJson<SurahListResponse>(`${API_BASE}/surah`);
    const list = Array.isArray(payload?.data) ? payload.data.slice(0, MAX_API_ITEMS) : null;
    if (list) {
      const mapped = list.map(mapApiSurah).filter((s): s is SurahListItem => s !== null);
      if (mapped.length) {
        state.allSurahs = mapped;
        renderSurahList(state.allSurahs, openSurah);
        showListView();
        return;
      }
    }
  } catch {
    /* fall through to the bundled offline list */
  }
  state.allSurahs = buildLocalSurahList();
  renderSurahList(state.allSurahs, openSurah);
  showListView();
}

export function openSurah(surahNumber: number, meta: SurahListItem): void {
  void fetchSurahDetail(surahNumber, meta);
}

export async function fetchSurahDetail(surahNumber: unknown, meta: SurahListItem): Promise<void> {
  const safeSurahNum = parseBoundedInt(surahNumber, 1, 114);
  if (!safeSurahNum) {
    showToast('Nomor surah tidak valid');
    return;
  }

  window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;

  // Sembunyikan daftar surah utama & tampilkan loader / detail secara instan
  showLoader(true);
  document.getElementById('view-list')?.classList.add('hidden');
  document.getElementById('view-detail')?.classList.remove('hidden');
  document.getElementById('ayah-list')?.replaceChildren();

  const previousSurah = Number(safeGetStorage(STORAGE_KEYS.lastReadSurah));
  safeSetStorage(STORAGE_KEYS.lastReadSurah, safeSurahNum);
  if (previousSurah !== safeSurahNum) {
    safeSetStorage(STORAGE_KEYS.lastReadAyah, 1);
    safeRemoveStorage(STORAGE_KEYS.lastReadJuz);
  }
  state.currentOpenedSurah = safeSurahNum;
  state.cachedAyahItems = null;
  resetLockState();

  if (currentSurahAbortController) currentSurahAbortController.abort();

  if (surahDetailCache.has(safeSurahNum)) {
    const cached = surahDetailCache.get(safeSurahNum);
    renderSurahDetail(meta, cached?.ar, cached?.id, cached?.lat);
    showDetailView();
    resetDetailScrollPosition();
    updateNavButtonsVisibility();
    checkLastRead();
    return;
  }

  const controller = new AbortController();
  setCurrentSurahAbortController(controller);
  const signal = controller.signal;

  try {
    const [ar, id, lat] = await Promise.all([
      safeFetchJson<SurahDetailResponse>(`${API_BASE}/surah/${safeSurahNum}/quran-uthmani`, { signal }),
      safeFetchJson<SurahDetailResponse>(`${API_BASE}/surah/${safeSurahNum}/id.indonesian`, { signal }),
      safeFetchJson<SurahDetailResponse>(`${API_BASE}/surah/${safeSurahNum}/en.transliteration`, { signal })
    ]);
    surahDetailCache.set(safeSurahNum, { ar: ar?.data?.ayahs as NormalizedAyah[] | undefined, id: id?.data?.ayahs as NormalizedAyah[] | undefined, lat: lat?.data?.ayahs as NormalizedAyah[] | undefined });
    renderSurahDetail(meta, ar?.data?.ayahs, id?.data?.ayahs, lat?.data?.ayahs);
    showDetailView();
    resetDetailScrollPosition();
    updateNavButtonsVisibility();
    checkLastRead();
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError' && signal.aborted) return;
    try {
      const fallback = await safeFetchJson<FallbackSurahFile>(`${FALLBACK_SURAH_DETAIL_BASE}/${safeSurahNum}.json`);
      const { ayahs, indoAyahs } = parseFallbackSurahEntry(fallback, safeSurahNum);
      if (!ayahs.length) throw new Error('Fallback kosong');
      renderSurahDetail(meta, ayahs, indoAyahs, []);
      showDetailView();
      resetDetailScrollPosition();
      updateNavButtonsVisibility();
      checkLastRead();
    } catch (fallbackErr) {
      showLoader(false);
      console.warn('Fallback fetch failed', fallbackErr);
      showToast('Gagal memuat detail surah.');
      showListView();
    }
  }
}

export function navigateSurah(dir: 1 | -1): void {
  if (!state.currentOpenedSurah) return;
  const next = state.currentOpenedSurah + dir;
  if (!validSurahNumber(next)) return;
  const meta = state.allSurahs.find((s) => s.number === next);
  if (meta) void fetchSurahDetail(next, meta);
}

/* ---------------------------------- juz filter ---------------------------------- */

interface JuzApiResponse {
  data?: { ayahs?: Array<{ numberInSurah?: unknown; text?: unknown; surah?: Record<string, unknown> }> };
}

export function setupJuzGrid(): void {
  const c = qs('juz-grid-container');
  if (!c) return;
  c.replaceChildren();
  const frag = document.createDocumentFragment();
  for (let i = 1; i <= 30; i += 1) {
    const b = document.createElement('button');
    b.className = 'juz-btn tap-effect';
    b.type = 'button';
    b.textContent = `Juz ${i}`;
    b.addEventListener('click', () => selectJuz(i));
    frag.appendChild(b);
  }
  c.appendChild(frag);
}

export function selectJuz(juz: number): void {
  if (!validJuz(juz)) return;
  void fetchJuzAndShowCards(juz);
}

export async function fetchJuzAndShowCards(juzNumber: number): Promise<void> {
  if (!validJuz(juzNumber)) return;
  try {
    const res = await safeFetchJson<JuzApiResponse>(`${API_BASE}/juz/${juzNumber}/quran-uthmani`);
    const ayahs = Array.isArray(res?.data?.ayahs) ? res.data.ayahs.slice(0, MAX_API_ITEMS) : [];
    const map = new Map<number, JuzSurahRecord>();

    ayahs.forEach((a) => {
      const s = Number(a?.surah?.number);
      const n = parseBoundedInt(a?.numberInSurah, 1, 286);
      if (!validSurahNumber(s) || !n) return;
      if (!map.has(s)) {
        map.set(s, {
          meta: {
            number: s,
            name: typeof a.surah?.name === 'string' ? a.surah.name : '',
            indoName: indoSurahMeta[s]?.name || (typeof a.surah?.englishName === 'string' ? a.surah.englishName : ''),
            indoTranslation: indoSurahMeta[s]?.translation || (typeof a.surah?.englishNameTranslation === 'string' ? a.surah.englishNameTranslation : ''),
            englishName: typeof a.surah?.englishName === 'string' ? a.surah.englishName : '',
            englishNameTranslation: typeof a.surah?.englishNameTranslation === 'string' ? a.surah.englishNameTranslation : '',
            numberOfAyahs: Number(a.surah?.numberOfAyahs) || SURAH_AYAH_LIMITS[s] || 0
          },
          ayahsAr: [],
          ayahsId: [],
          ayahsLat: []
        });
      }
      const rec = map.get(s);
      if (!rec) return;
      const text = typeof a.text === 'string' ? a.text : '';
      rec.ayahsAr.push({ numberInSurah: n, text, juz: juzNumber });
      rec.ayahsId.push({ numberInSurah: n, text: '', juz: juzNumber });
      rec.ayahsLat.push({ numberInSurah: n, text: '', juz: juzNumber });
    });

    state.activeJuzFilter = juzNumber;
    state.currentJuzData = Array.from(map.values());
    renderJuzSurahList(state.currentJuzData, openJuzSurah);
    closeModal('modal-juz');
    showListView();
  } catch (e) {
    console.warn(e);
    showToast('Gagal memuat data juz.');
  }
}

export function openJuzSurah(record: JuzSurahRecord): void {
  window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;

  state.currentOpenedSurah = record.meta.number;
  state.cachedAyahItems = null;
  resetLockState();
  renderJuzSpecificSurahDetail(record.meta, record.ayahsAr, record.ayahsId, record.ayahsLat);
  showDetailView();
  resetDetailScrollPosition();
  updateNavButtonsVisibility();
  checkLastRead();
}

export function resetJuzFilter(): void {
  state.activeJuzFilter = null;
  state.currentJuzData = null;
  renderSurahList(state.allSurahs, openSurah);
  closeModal('modal-juz');
}

/* ---------------------------------- search ---------------------------------- */

export function applySearchAndFilter(): void {
  const input = qs('search-input') as HTMLInputElement | null;
  const key = input?.value || '';
  updateSearchClearVisibility(key);
  if (state.activeJuzFilter && Array.isArray(state.currentJuzData)) {
    renderJuzSurahList(filterJuzRecordsBySearch(state.currentJuzData, key), openJuzSurah);
  } else {
    renderSurahList(filterSurahsBySearch(state.allSurahs, key), openSurah);
  }
}

function filterJuzRecordsBySearch(records: JuzSurahRecord[], query: unknown): JuzSurahRecord[] {
  return records.filter((record) =>
    filterSurahsBySearch([{
      number: record.meta.number,
      name: record.meta.name,
      indoName: record.meta.indoName,
      indoTranslation: record.meta.indoTranslation,
      englishName: record.meta.englishName,
      englishNameTranslation: record.meta.englishNameTranslation,
      numberOfAyahs: record.meta.numberOfAyahs,
      revelationType: ''
    }], query).length > 0
  );
}

export function handleClearSearch(): void {
  clearSearch();
  applySearchAndFilter();
}

/* ---------------------------------- lock (memorization) mode ---------------------------------- */

export function handleLockToggle(): void {
  if (state.isLocked) {
    unlockAyahs();
    return;
  }
  qs('modal-lock')?.classList.remove('hidden');
}

function collectAyahItems(): HTMLElement[] {
  if (!state.cachedAyahItems || !state.cachedAyahItems[0]?.isConnected) {
    state.cachedAyahItems = Array.from(document.querySelectorAll('.ayah-item')) as HTMLElement[];
  }
  return state.cachedAyahItems;
}

export function applyLock(): void {
  const ayahs = collectAyahItems();
  if (!ayahs.length) return showToast('Belum ada ayat.');
  const start = Number((qs('input-start-ayah') as HTMLInputElement | null)?.value);
  const end = Number((qs('input-end-ayah') as HTMLInputElement | null)?.value);
  if (!Number.isInteger(start) || !Number.isInteger(end) || start < 1 || end < 1 || start > end || end > ayahs.length) {
    return showToast('Rentang ayat tidak valid.');
  }
  ayahs.forEach((n) => {
    const x = Number(n.dataset.ayah);
    n.classList.toggle('hidden', !(x >= start && x <= end));
  });
  state.isLocked = true;
  qs('icon-lock')?.classList.remove('hidden');
  qs('icon-unlock')?.classList.add('hidden');
  closeModal('modal-lock');
}

export function unlockAyahs(): void {
  collectAyahItems().forEach((n) => n.classList.remove('hidden'));
  resetLockState();
}

export function resetLockState(): void {
  state.isLocked = false;
  qs('icon-lock')?.classList.add('hidden');
  qs('icon-unlock')?.classList.remove('hidden');
}

/* ---------------------------------- press feedback ---------------------------------- */

export function setupPressFeedback(): void {
  const clearPressState = (el: Element | null) => el?.classList.remove('is-pressed');
  document.addEventListener('pointerdown', (e) => {
    const target = e.target instanceof Element ? e.target.closest('.tap-effect, button, .search-clear-btn, [role="button"]') : null;
    if (!target || target.hasAttribute('disabled')) return;
    target.classList.add('is-pressed');
  }, { passive: true });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach((evt) => {
    document.addEventListener(evt, (e) => {
      const target = e.target instanceof Element ? e.target.closest('.tap-effect, button, .search-clear-btn, [role="button"]') : null;
      clearPressState(target);
    }, { passive: true });
  });
}

/* ---------------------------------- wiring & bootstrap ---------------------------------- */

export function bindEvents(): void {
  qs('btn-open-juz')?.addEventListener('click', () => qs('modal-juz')?.classList.remove('hidden'));
  qs('btn-close-juz')?.addEventListener('click', () => closeModal('modal-juz'));
  qs('btn-reset-juz')?.addEventListener('click', resetJuzFilter);
  qs('search-input')?.addEventListener('input', debounce(applySearchAndFilter, 110));
  qs('search-clear')?.addEventListener('click', handleClearSearch);
  qs('btn-back-main')?.addEventListener('click', () => showListView());
  qs('btn-back-toggle')?.addEventListener('click', toggleBackButtonCollapse);
  qs('btn-prev-surah')?.addEventListener('click', () => navigateSurah(-1));
  qs('btn-next-surah')?.addEventListener('click', () => navigateSurah(1));
  qs('lock-btn')?.addEventListener('click', handleLockToggle);
  qs('btn-cancel-lock')?.addEventListener('click', () => closeModal('modal-lock'));
  qs('btn-apply-lock')?.addEventListener('click', applyLock);
  qs('btn-zoom-out')?.addEventListener('click', () => handleZoomPress('out', -10));
  qs('btn-zoom-in')?.addEventListener('click', () => handleZoomPress('in', 10));

  // Delegated ayah click: mark tapped ayah as last read.
  qs('ayah-list')?.addEventListener('click', (e) => {
    const target = e.target instanceof Element ? e.target.closest('.ayah-item') : null;
    if (target instanceof HTMLElement) updateLastReadFromAyah(target.dataset.ayah, target.dataset.juz);
  });

  const saveVisibleAyahDebounced = debounce(saveVisibleAyahAsLastRead, 150);
  if (HAS_WINDOW) window.addEventListener('scroll', saveVisibleAyahDebounced, { passive: true });
  qs('ayah-list')?.addEventListener('scroll', saveVisibleAyahDebounced, { passive: true });
}

export function bootstrap(): void {
  initThemeToggle();
  applyZoom();
  setupJuzGrid();
  setupContinueReadingSwipe(() => void resumeReading());
  setupPressFeedback();
  bindEvents();
  void fetchAllSurahs().then(checkLastRead);
}
