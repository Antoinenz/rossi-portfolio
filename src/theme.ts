/** The switch in the footer. index.html sets the theme before the first paint, and follows the system until you pick. */
export const toggleTheme = () => {
  const root = document.documentElement;
  const theme = root.dataset.theme === "dark" ? "light" : "dark";
  const system = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  root.dataset.theme = theme;
  try {
    // Back to what the system has: follow it again.
    if (theme === system) localStorage.removeItem("theme");
    else localStorage.setItem("theme", theme);
  } catch {
    // Storage can be blocked. The theme then lasts until the next page load.
  }
};
