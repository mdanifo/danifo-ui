import "@testing-library/jest-dom/vitest";
import { cleanup, configure } from "@testing-library/react";
import { afterEach, beforeEach } from "vitest";
import { DEFAULT_THEME_STORAGE_KEY, configureTheme } from "./theme.js";

const hasDOM = typeof window !== "undefined";

// Render as the apps do, under StrictMode: effects mount, clean up and mount
// again, so a missing cleanup fails here rather than in an app.
configure({ reactStrictMode: true });

// jsdom's own matchMedia answers for a fixed 1024x768 screen and cannot be told
// the OS turned dark. This one can: shared with the theme watcher so a test can
// flip the color scheme or the lg breakpoint and notify listeners.
const mediaListeners = new Map();

function mediaMatches(query) {
  if (query.includes("prefers-color-scheme: dark")) return window.__prefersDark === true;
  if (query.includes("min-width: 992px")) return window.__isLg === true;
  return false;
}

if (hasDOM) window.matchMedia = (query) => {
  if (!mediaListeners.has(query)) mediaListeners.set(query, new Set());
  const listeners = mediaListeners.get(query);
  return {
    media: query,
    get matches() {
      return mediaMatches(query);
    },
    addListener(fn) {
      listeners.add(fn);
    },
    removeListener(fn) {
      listeners.delete(fn);
    },
    addEventListener(type, fn) {
      if (type === "change") listeners.add(fn);
    },
    removeEventListener(type, fn) {
      listeners.delete(fn);
    },
    dispatchEvent() {
      return false;
    },
    onchange: null,
  };
};

if (hasDOM) window.__notifyMedia = () => {
  for (const [query, listeners] of mediaListeners) {
    const event = { matches: mediaMatches(query), media: query };
    listeners.forEach((fn) => fn(event));
  }
};

beforeEach(() => {
  configureTheme({ storageKey: DEFAULT_THEME_STORAGE_KEY });
  if (!hasDOM) return;
  document.documentElement.removeAttribute("data-bs-theme");
  window.localStorage.clear();
  window.__prefersDark = false;
  window.__isLg = false;
});

// Testing Library only cleans up on its own when vitest globals are enabled.
afterEach(cleanup);
