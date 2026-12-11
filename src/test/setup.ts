import "@testing-library/jest-dom/vitest";
import { afterEach } from "vitest";
import { cleanup } from "@testing-library/react";

// Vitest runs with `globals: false`, so Testing Library's automatic
// cleanup is not registered — unmount after every test ourselves, otherwise
// timers and effects from one test keep running into the next.
afterEach(() => {
  cleanup();
});

// jsdom does not implement IntersectionObserver, which the infinite game
// feed uses to load more challenges. Provide a no-op stub.
class IntersectionObserverStub implements IntersectionObserver {
  readonly root: Element | null = null;
  readonly rootMargin = "";
  readonly thresholds: ReadonlyArray<number> = [];
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords(): IntersectionObserverEntry[] {
    return [];
  }
}
Object.defineProperty(window, "IntersectionObserver", {
  writable: true,
  value: IntersectionObserverStub,
});
Object.defineProperty(globalThis, "IntersectionObserver", {
  writable: true,
  value: IntersectionObserverStub,
});

// jsdom does not implement canvas 2d contexts, which the hero mini-game
// uses. Return a stub that absorbs every method call / property write.
HTMLCanvasElement.prototype.getContext = function () {
  return new Proxy(
    {},
    {
      get(_target, prop) {
        if (prop === "canvas") return this;
        return () => {};
      },
      set() {
        return true;
      },
    },
  ) as unknown as CanvasRenderingContext2D;
} as unknown as typeof HTMLCanvasElement.prototype.getContext;

// jsdom does not implement window.matchMedia, which some components
// (e.g. the mobile-detection hook) rely on. Provide a minimal stub.
Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  }),
});
