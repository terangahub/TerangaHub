"use client";

import { createContext, useContext, useEffect, useRef, useState, useCallback } from "react";
import { flushSync } from "react-dom";

export type Theme = "light" | "premium";

const STORAGE_KEY = "ts-theme";

interface ThemeContextValue {
  theme: Theme;
  setTheme: (t: Theme) => void;
  toggleTheme: () => void;
  /** Same as toggleTheme, but animates a "lamp" reveal centered on (x, y) - screen coordinates, e.g. from a click event. */
  toggleThemeAt: (x: number, y: number) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function applyTheme(theme: Theme) {
  document.documentElement.setAttribute("data-theme", theme === "premium" ? "dark" : "light");
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>("light");
  // Mirrors `theme` synchronously - the View Transitions callback can fire
  // across an async gap, so reads must not rely on a React-state closure
  // that might be stale by the time it runs (that caused a real race where
  // two rapid toggles both computed the same "next" value).
  const themeRef = useRef<Theme>("light");
  const transitioningRef = useRef(false);

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY) as Theme | null;
    if (stored === "light" || stored === "premium") {
      themeRef.current = stored;
      setThemeState(stored);
      // Belt-and-suspenders: the inline beforeInteractive script normally
      // sets this before paint, but re-apply here too so the DOM attribute
      // can never drift out of sync with the stored preference/React state.
      applyTheme(stored);
    }
  }, []);

  const commit = useCallback((next: Theme) => {
    themeRef.current = next;
    setThemeState(next);
    window.localStorage.setItem(STORAGE_KEY, next);
    applyTheme(next);
  }, []);

  const setTheme = useCallback((t: Theme) => commit(t), [commit]);

  const toggleTheme = useCallback(() => {
    commit(themeRef.current === "light" ? "premium" : "light");
  }, [commit]);

  const toggleThemeAt = useCallback((x: number, y: number) => {
    // Ignore a second click while the reveal is still animating - avoids the
    // two invocations racing each other (and the browser throwing
    // InvalidStateError from an overlapping startViewTransition call).
    if (transitioningRef.current) return;

    const next: Theme = themeRef.current === "light" ? "premium" : "light";
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const supportsViewTransitions = typeof document.startViewTransition === "function";

    if (!supportsViewTransitions || reduceMotion) {
      commit(next);
      return;
    }

    const root = document.documentElement;
    // Radius that guarantees the circle reaches every corner of the viewport.
    const r = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );
    root.style.setProperty("--vt-x", `${x}px`);
    root.style.setProperty("--vt-y", `${y}px`);
    root.style.setProperty("--vt-r", `${Math.ceil(r)}px`);
    // "on" = switching to Light (lamp switching on, light floods outward).
    // "off" = switching to Premium (lamp switching off, light collapses to the point).
    root.setAttribute("data-theme-transition", next === "light" ? "on" : "off");

    // The browser can reject/abort a view transition for reasons outside our
    // control (document not fully active yet, another transition mid-flight,
    // etc.) - in that case the update callback may never run. Track whether
    // we've actually applied the theme so it always happens exactly once,
    // with or without the animated reveal.
    let committed = false;
    const commitOnce = () => {
      if (committed) return;
      committed = true;
      commit(next);
    };
    const cleanup = () => {
      transitioningRef.current = false;
      root.removeAttribute("data-theme-transition");
    };

    transitioningRef.current = true;
    try {
      const transition = document.startViewTransition(() => {
        flushSync(commitOnce);
      });
      transition.ready.catch(commitOnce);
      transition.finished.catch(() => {}).finally(cleanup);
    } catch {
      // startViewTransition can throw synchronously (e.g. document hidden) -
      // fall back to an instant toggle rather than leaving the UI stuck.
      cleanup();
      commitOnce();
    }
  }, [commit]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme, toggleThemeAt }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within a ThemeProvider");
  return ctx;
}
