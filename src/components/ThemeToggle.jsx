import { useState } from "react";

const root = document.documentElement;
const systemTheme = () => (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");

// Follows the computer's setting until someone presses the button.
// index.html applies the saved choice before the page is drawn.
export default function ThemeToggle() {
  const [theme, setTheme] = useState(() => root.dataset.theme || systemTheme());
  const next = theme === "dark" ? "light" : "dark";

  const change = () => {
    root.dataset.theme = next;
    setTheme(next);
    try {
      localStorage.setItem("suite-scout:theme", next);
    } catch {
      // Storage can be blocked. The button still works for this visit.
    }
  };

  return (
    <button className="theme" onClick={change} aria-label={`Switch to ${next} mode`}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        {next === "light"
          ? <path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6L19 19M5 19l1.4-1.4M17.6 6.4L19 5" />
          : <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" />}
      </svg>
      {next === "light" ? "Light" : "Dark"}
    </button>
  );
}
