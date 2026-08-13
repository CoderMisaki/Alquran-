/** Minimal browser-like globals so pure modules can be tested under node:test. */

const elementStub = () => ({
  tagName: 'DIV',
  className: '',
  textContent: '',
  innerHTML: '',
  appendChild() {},
  append() {},
  setAttribute() {},
  dataset: {}
});

(globalThis as Record<string, unknown>).document = {
  documentElement: { style: { setProperty: () => {} } },
  getElementById: () => ({
    classList: { add: () => {}, remove: () => {} },
    addEventListener: () => {}
  }),
  addEventListener: () => {},
  createElement: () => elementStub()
};

(globalThis as Record<string, unknown>).window = {
  addEventListener: () => {},
  createElement: () => elementStub()
};

(globalThis as Record<string, unknown>).localStorage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
  clear: () => {}
};
