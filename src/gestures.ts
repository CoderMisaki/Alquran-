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
  transition: string;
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
    currentShift = pendingShift; // No clamping

    // Calculate fade progress
    const fadeProgress = Math.min(Math.abs(currentShift) / SWIPE_LIMIT, 1);
    const opacity = Math.max(0, 1 - (fadeProgress * 0.85));
    const scale = Math.max(0.92, 1 - (fadeProgress * 0.08));

    banner.style.transform = `translate3d(${currentShift}px, 0, 0) scale(${scale})`;
    banner.style.opacity = opacity.toString();
    banner.style.setProperty('--swipe-ratio', fadeProgress.toString());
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

    banner.style.transform = 'translate3d(0, 0, 0) scale(1)';
    banner.style.opacity = '1';
    banner.style.setProperty('--swipe-ratio', '0');

    window.setTimeout(() => {
      banner.classList.remove('cr-snap-back');
      resetInlineStyles();
    }, 260);
  };

  const dismiss = (direction = -1) => {
    safeRemoveStorage(STORAGE_KEYS.lastReadSurah);
    safeRemoveStorage(STORAGE_KEYS.lastReadAyah);
    safeRemoveStorage(STORAGE_KEYS.lastReadJuz);

    banner.classList.remove('cr-swiping', 'cr-snap-back', 'is-pressed');
    banner.style.removeProperty('--swipe-ratio');

    banner.style.transition = 'transform 0.3s cubic-bezier(0.2, 0.8, 0.2, 1), opacity 0.3s ease';
    banner.style.transform = `translate3d(${direction * 100}%, 0, 0) scale(0.9)`;
    banner.style.opacity = '0';

    window.setTimeout(() => {
      banner.classList.add('hidden');
      banner.style.transform = '';
      banner.style.opacity = '';
      banner.style.transition = '';
      banner.style.removeProperty('--swipe-ratio');
    }, 300);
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
    scheduleShift(deltaX); // Unconstrained
  });

  const finishGesture = (event: SwipePointerEvent, cancelled = false) => {
    if (event.pointerId !== pointerId) return;
    if (banner.hasPointerCapture?.(pointerId)) banner.releasePointerCapture?.(pointerId);
    pointerId = null;
    flushShift();
    banner.classList.remove('cr-swiping');
    if (!cancelled && gesture === 'horizontal' && Math.abs(currentShift) >= SWIPE_LIMIT * CLOSE_THRESHOLD) {
      dismiss(currentShift > 0 ? 1 : -1);
    }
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
