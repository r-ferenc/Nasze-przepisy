(() => {
  let saved;
  try { saved = localStorage.getItem("nasze-przepisy-theme"); } catch {}
  const dark = saved === "dark" || (saved !== "light" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.dataset.recipeTheme = dark ? "dark" : "light";
})();
