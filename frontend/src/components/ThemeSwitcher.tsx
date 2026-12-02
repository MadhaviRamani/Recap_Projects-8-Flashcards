import { useState } from "react";
import { applyTheme, loadTheme, saveTheme, type Theme } from "../theme";

// A toggle switch: on = dark mode, off = light mode.
export function ThemeSwitcher() {
  const [theme, setTheme] = useState<Theme>(loadTheme);
  const isDark = theme === "dark";

  function toggle() {
    const next: Theme = isDark ? "light" : "dark";
    setTheme(next);
    saveTheme(next);
    applyTheme(next);
  }

  return (
    // role="switch" + aria-checked: screen readers announce "Dark mode, switch, on/off"
    <button type="button" role="switch" aria-checked={isDark} onClick={toggle} className="theme-toggle">
      <span className="track" aria-hidden="true">
        <span className="thumb" />
      </span>
      Dark mode
    </button>
  );
}
