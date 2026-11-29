"use client";

import { useEffect, useState } from "react";

type ThemeChoice = "light" | "dark" | "system";

const STORAGE_KEY = "theme";

function applyTheme(choice: ThemeChoice) {
  const root = document.documentElement;
  if (choice === "system") {
    root.removeAttribute("data-theme");
  } else {
    root.setAttribute("data-theme", choice);
  }
}

/** Light / dark / system theme switch. The choice persists in localStorage and survives a reload. */
export function ThemeSwitch() {
  const [choice, setChoice] = useState<ThemeChoice>("system");

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY) as ThemeChoice | null;
    if (stored === "light" || stored === "dark" || stored === "system") {
      setChoice(stored);
    }
  }, []);

  function choose(next: ThemeChoice) {
    setChoice(next);
    window.localStorage.setItem(STORAGE_KEY, next);
    applyTheme(next);
  }

  return (
    <div role="group" aria-label="Theme" style={{ display: "flex", gap: 4 }}>
      {(["light", "dark", "system"] as const).map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={choice === option}
          onClick={() => choose(option)}
          style={{
            padding: "4px 10px",
            borderRadius: "var(--md-sys-shape-corner-full)",
            border: `1px solid var(--md-sys-color-outline-variant)`,
            background: choice === option ? "var(--md-sys-color-primary-container)" : "transparent",
            color: choice === option ? "var(--md-sys-color-on-primary-container)" : "var(--md-sys-color-on-surface)",
            cursor: "pointer",
          }}
        >
          {option[0].toUpperCase() + option.slice(1)}
        </button>
      ))}
    </div>
  );
}

/** Inline script that applies the stored theme before paint, so there is no flash of the wrong theme. */
export function ThemeScript() {
  const code = `(function(){try{var t=window.localStorage.getItem("${STORAGE_KEY}");if(t==="light"||t==="dark"){document.documentElement.setAttribute("data-theme",t);}}catch(e){}})();`;
  return <script dangerouslySetInnerHTML={{ __html: code }} />;
}
