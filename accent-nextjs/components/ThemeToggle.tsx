"use client";

import { useTheme } from "@/lib/theme";

export default function ThemeToggle() {
  const { theme, toggle } = useTheme();
  const isDark = theme === "dark";

  return (
    <button
      onClick={toggle}
      aria-label="Toggle dark mode"
      className="glass relative flex items-center w-16 h-8 rounded-full px-1 transition-colors"
      style={{ justifyContent: isDark ? "flex-end" : "flex-start" }}
    >
      <span
        className="relative z-10 w-6 h-6 rounded-full flex items-center justify-center transition-transform duration-300"
        style={{
          background: isDark ? "var(--color-ink-dark)" : "#fff",
          boxShadow: isDark ? "0 0 10px 2px rgba(182,146,196,0.6)" : "0 1px 3px rgba(0,0,0,0.2)",
        }}
      >
        <i
          className={isDark ? "fa-solid fa-moon" : "fa-solid fa-sun"}
          style={{ fontSize: 11, color: isDark ? "var(--color-lilac-bright)" : "#e0a300" }}
        />
      </span>
    </button>
  );
}
