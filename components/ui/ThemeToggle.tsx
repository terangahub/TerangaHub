"use client";

import { Sparkles, Sun } from "lucide-react";
import { useTheme } from "@/lib/theme-context";

/**
 * Light / Premium theme switch. Rendered as a two-icon pill track with a
 * sliding knob - deliberately not a generic sun/moon checkbox, to read as
 * a considered piece of UI rather than a default component.
 */
export default function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const { theme, toggleThemeAt } = useTheme();
  const isPremium = theme === "premium";

  function handleClick(e: React.MouseEvent<HTMLButtonElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    toggleThemeAt(rect.left + rect.width / 2, rect.top + rect.height / 2);
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      role="switch"
      aria-checked={isPremium}
      aria-label={isPremium ? "Passer en mode Light" : "Passer en mode Premium"}
      title={isPremium ? "Mode Premium" : "Mode Light"}
      style={{
        position: "relative",
        display: "flex",
        alignItems: "center",
        width: compact ? 56 : 60,
        height: 32,
        borderRadius: 999,
        padding: 3,
        border: "1px solid var(--c-glass-border)",
        background: isPremium ? "var(--c-tint)" : "var(--c-glass)",
        cursor: "pointer",
        flexShrink: 0,
        transition: "background 0.25s ease, border-color 0.25s ease",
      }}
    >
      <span
        aria-hidden
        style={{
          position: "absolute",
          top: 3,
          left: isPremium ? "calc(100% - 29px)" : 3,
          width: 26,
          height: 26,
          borderRadius: "50%",
          background: isPremium
            ? "linear-gradient(135deg, var(--c-accent) 0%, var(--c-accent-hover) 100%)"
            : "var(--c-surface)",
          boxShadow: "var(--s-sm)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transition: "left 0.3s cubic-bezier(0.22,1,0.36,1), background 0.3s ease",
        }}
      >
        {isPremium ? (
          <Sparkles size={13} style={{ color: "#171513" }} />
        ) : (
          <Sun size={13} style={{ color: "var(--c-accent)" }} />
        )}
      </span>
    </button>
  );
}
