/** Swipe-to-dismiss gesture for the "continue reading" card. */

import { safeRemoveStorage } from './storage.ts';
import { STORAGE_KEYS } from './constants.ts';
import { qs } from './utils.ts';

export interface SwipePointerEvent {
  pointerId: number;
  button?: number;
  clientX: number;
  clientY: number;
}

interface SwipeBannerStyle {
  transform: string;
  opacity: string;
  setProperty(key: string, value: string): void;
  removeProperty(key: string): void;
}

interface SwipeBannerClassList {
  add(...tokens: string[]): void;
  remove(...tokens: string[]): void;
}

/** Structural interface satisfied by the real banner element and by test fakes. */
export interface SwipeBanner {
  style: SwipeBannerStyle;
  classList: SwipeBannerClassList;
  addEventListener(type: string, listener: (event: SwipePointerEvent) => void): void;
  setPointerCapture?(pointerId: number): void;
  hasPointerCapture?(pointerId: number): boolean;
  releasePointerCapture?(pointerId: number): void;
}

export function setupContinueReadingSwipe(onResume: () => void = () => {}): void {
  const banner = qs('continue-reading') as unknown as SwipeBanner | null;
  if (!banner) return;

  const SWIPE_LIMIT = 160;
  const CLOSE_THRESHOLD = 0.62;
  const MOVE_THRESHOLD = 6;
  let pointerId: number | null = null;
  let startX = 0;
  let startY = 0;
  let pendingShift = 0;
  let currentShift = 0;
  let gesture: 'horizontal' | 'vertical' | null = null;
  let didSwipe = false;
  let frameId: number | null = null;

  const resetInlineStyles = () => {
    banner.style.transform = '';
    banner.style.opacity = '';
    banner.style.removeProperty('--swipe-ratio');
    banner.classList.remove('is-pressed');
    pendingShift = 0;
    currentShift = 0;
  };

  const renderShift = () => {
    frameId = null;
    currentShift = Math.max(-SWIPE_LIMIT, Math.min(0, pendingShift));
    const ratio = Math.abs(currentShift) / SWIPE_LIMIT;
    banner.style.transform = `translate3d(${currentShift}px, 0, 0)`;
    banner.style.opacity = String(1 - ratio * 0.28);
    banner.style.setProperty('--swipe-ratio', ratio.toFixed(3));
  };

  const scheduleShift = (shift: number) => {
    pendingShift = shift;
    if (frameId == null) frameId = window.requestAnimationFrame(renderShift);
  };

  const flushShift = () => {
    if (frameId != null) {
      window.cancelAnimationFrame(frameId);
      frameId = null;
      renderShift();
    }
  };

  const snapBack = () => {
    banner.classList.remove('cr-swiping', 'cr-swipe-out-left');
    banner.classList.add('cr-snap-back');
    pendingShift = 0;
    renderShift();
    window.setTimeout(() => {
      banner.classList.remove('cr-snap-back');
      resetInlineStyles();
    }, 260);
  };

  const dismiss = () => {
    safeRemoveStorage(STORAGE_KEYS.lastReadSurah);
    safeRemoveStorage(STORAGE_KEYS.lastReadAyah);
    safeRemoveStorage(STORAGE_KEYS.lastReadJuz);
    banner.classList.remove('cr-swiping', 'cr-snap-back');
    resetInlineStyles();
    banner.classList.add('cr-swipe-out-left');
    window.setTimeout(() => {
      banner.classList.add('hidden');
      banner.classList.remove('cr-swipe-out-left');
      resetInlineStyles();
    }, 320);
  };

  banner.addEventListener('pointerdown', (event) => {
    if (pointerId != null || (event.button !== undefined && event.button !== 0)) return;
    pointerId = event.pointerId;
    startX = event.clientX;
    startY = event.clientY;
    gesture = null;
    didSwipe = false;
    banner.classList.remove('cr-snap-back', 'cr-swipe-out-left');
  });

  banner.addEventListener('pointermove', (event) => {
    if (event.pointerId !== pointerId) return;
    const deltaX = event.clientX - startX;
    const deltaY = event.clientY - startY;
    if (!gesture && Math.max(Math.abs(deltaX), Math.abs(deltaY)) >= MOVE_THRESHOLD) {
      gesture = Math.abs(deltaX) > Math.abs(deltaY) ? 'horizontal' : 'vertical';
      if (gesture === 'horizontal') {
        banner.classList.add('cr-swiping');
        banner.setPointerCapture?.(pointerId);
      }
    }
    if (gesture !== 'horizontal') return;
    didSwipe = didSwipe || Math.abs(deltaX) >= MOVE_THRESHOLD;
    scheduleShift(Math.min(0, deltaX));
  });

  const finishGesture = (event: SwipePointerEvent, cancelled = false) => {
    if (event.pointerId !== pointerId) return;
    if (banner.hasPointerCapture?.(pointerId)) banner.releasePointerCapture?.(pointerId);
    pointerId = null;
    flushShift();
    banner.classList.remove('cr-swiping');
    if (!cancelled && gesture === 'horizontal' && Math.abs(currentShift) >= SWIPE_LIMIT * CLOSE_THRESHOLD) dismiss();
    else if (gesture === 'horizontal') snapBack();
    gesture = null;
  };

  banner.addEventListener('pointerup', (event) => finishGesture(event));
  banner.addEventListener('pointercancel', (event) => finishGesture(event, true));
  banner.addEventListener('click', (event) => {
    if (didSwipe) {
      const e = event as unknown as { preventDefault(): void; stopPropagation(): void };
      e.preventDefault();
      e.stopPropagation();
      didSwipe = false;
      return;
    }
    onResume();
  });
}
