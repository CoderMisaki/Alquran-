/** UI primitives: theme, zoom, toast, loader, view switching, modals. */

import { state } from './state.ts';
import { getSafeTheme, safeSetStorage } from './storage.ts';
import { STORAGE_KEYS } from './constants.ts';
import { HAS_DOM, HAS_WINDOW, qs } from './utils.ts';

let toastTimer: ReturnType<typeof setTimeout> | undefined;

export function showToast(msg: unknown): void {
  const toast = qs('toast');
  const body = qs('toast-message');
  if (!toast || !body) return;
  body.textContent = String(msg ?? '');
  toast.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.add('hidden'), 2000);
}

export function applyTheme(theme: string): void {
  if (!HAS_DOM) return;
  const t = theme === 'dark' ? 'dark' : 'light';
  document.body.classList.remove('theme-light', 'theme-dark');
  document.body.classList.add(`theme-${t}`);
  safeSetStorage(STORAGE_KEYS.theme, t);
}

export function runThemeTransition(nextTheme: string): void {
  applyTheme(nextTheme);
}

export function initThemeToggle(): void {
  const btn = qs('theme-toggle');
  if (!btn) return;
  applyTheme(getSafeTheme());
  btn.addEventListener('click', () => runThemeTransition(getSafeTheme() === 'dark' ? 'light' : 'dark'));
}

export function applyZoom(): void {
  if (!HAS_DOM) return;
  const ayahList = qs('ayah-list');
  if (ayahList) ayahList.style.setProperty('--font-scale', String(0.7 + state.currentZoomLevel / 100));
  const z = qs('zoom-value');
  if (z) z.textContent = String(state.currentZoomLevel);
}

export function handleZoomPress(type: 'in' | 'out', delta: number): void {
  state.currentZoomLevel = Math.max(0, Math.min(100, state.currentZoomLevel + delta));
  safeSetStorage(STORAGE_KEYS.zoom, state.currentZoomLevel);
  applyZoom();
  const btn = qs(type === 'out' ? 'btn-zoom-out' : 'btn-zoom-in');
  if (btn) {
    btn.classList.add('pressed');
    setTimeout(() => btn.classList.remove('pressed'), 150);
  }
}

const CLOSABLE_MODALS = ['modal-lock', 'modal-juz'];

export function closeModal(id: string): void {
  if (!CLOSABLE_MODALS.includes(id)) return;
  const m = qs(id);
  if (m) m.classList.add('hidden');
}

export function showLoader(visible: boolean): void {
  qs('loader')?.classList.toggle('hidden', !visible);
}

export function showListView(onLeaveDetail: () => void): void {
  onLeaveDetail();
  showLoader(false);
  qs('view-list')?.classList.remove('hidden');
  qs('view-detail')?.classList.add('hidden');
  if (HAS_DOM) document.body.classList.remove('in-surah-detail');
}

export function showDetailView(): void {
  showLoader(false);
  qs('view-detail')?.classList.remove('hidden');
  if (HAS_DOM) document.body.classList.add('in-surah-detail');
  if (HAS_WINDOW && window.innerWidth < 1024) qs('view-list')?.classList.add('hidden');
}

export function resetDetailScrollPosition(): void {
  const ayahList = qs('ayah-list');
  if (ayahList) ayahList.scrollTop = 0;
  if (HAS_WINDOW) window.scrollTo({ top: 0, behavior: 'auto' });
}

export function toggleBackButtonCollapse(): void {
  qs('back-btn-ui')?.classList.toggle('collapsed');
}

export function updateNavButtonsVisibility(): void {
  const prev = qs('btn-prev-surah');
  const next = qs('btn-next-surah');
  if (!state.currentOpenedSurah) return;
  prev?.classList.toggle('hidden', state.currentOpenedSurah <= 1);
  next?.classList.toggle('hidden', state.currentOpenedSurah >= 114);
}
