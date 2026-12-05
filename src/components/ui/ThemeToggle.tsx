"use client";

import { LuMoon, LuSun } from "react-icons/lu";

type Theme = "light" | "dark";

function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  try {
    window.localStorage.setItem("theme", theme);
  } catch {
    // storage can be blocked (private mode) — the theme still applies for this visit
  }
}

export function ThemeToggle({ className = "" }: { className?: string }) {
  const toggle = () => {
    const current: Theme =
      document.documentElement.dataset.theme === "light" ? "light" : "dark";
    applyTheme(current === "light" ? "dark" : "light");
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Toggle light and dark theme"
      title="Toggle theme"
      className={`group flex h-9 w-9 items-center justify-center rounded-md border border-border text-text-muted transition-all duration-200 hover:border-accent-border hover:bg-accent-muted hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${className}`}
    >
      <LuSun
        className="icon-when-dark h-[18px] w-[18px] transition-transform duration-300 group-hover:rotate-45"
        aria-hidden="true"
      />
      <LuMoon
        className="icon-when-light h-[18px] w-[18px] transition-transform duration-300 group-hover:-rotate-12"
        aria-hidden="true"
      />
    </button>
  );
}
