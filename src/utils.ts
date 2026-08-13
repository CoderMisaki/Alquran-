/** Local utilities: DOM helpers, validation, debounce. */

export const HAS_DOM = typeof document !== 'undefined';
export const HAS_WINDOW = typeof window !== 'undefined';

export function qs(id: string): HTMLElement | null {
  return HAS_DOM ? document.getElementById(id) : null;
}

/** Creates an element whose content is always treated as plain text (XSS-safe). */
export function createTextElement(tag: string, className: string, text: unknown): HTMLElement {
  const el = document.createElement(tag);
  if (className) el.className = className;
  el.textContent = text == null ? '' : String(text);
  return el;
}

export function parseBoundedInt(raw: unknown, min: number, max: number): number | null {
  const num = Number(raw);
  return Number.isInteger(num) && num >= min && num <= max ? num : null;
}

export const isIntRange = (value: unknown, min: number, max: number): boolean => {
  const num = Number(value);
  return Number.isInteger(num) && num >= min && num <= max;
};

export const asPositiveInt = (value: unknown): number | null => {
  const n = Number(value);
  return Number.isInteger(n) && n > 0 ? n : null;
};

export function validSurahNumber(n: unknown): boolean {
  return isIntRange(n, 1, 114);
}

export function validJuz(n: unknown): boolean {
  return isIntRange(n, 1, 30);
}

export function debounce<A extends unknown[]>(fn: (...args: A) => void, delay = 110): (...args: A) => void {
  let timeoutId: ReturnType<typeof setTimeout> | undefined;
  return (...args: A) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), delay);
  };
}
