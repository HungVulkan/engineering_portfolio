/* Shared dark/light theme: applied early to avoid a flash, button added to the nav */
(() => {
  "use strict";
  const KEY = "hub:theme";
  const root = document.documentElement;

  function setTheme(t) {
    root.dataset.theme = t;
    const hl = document.getElementById("hl-theme"); // code colors, hub only
    if (hl) hl.href = `https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/styles/${t === "dark" ? "github-dark" : "github"}.min.css`;
  }

  let saved = null;
  try { saved = localStorage.getItem(KEY); } catch {}
  setTheme(saved || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));

  document.addEventListener("DOMContentLoaded", () => {
    let btn = document.getElementById("theme");
    if (!btn) {
      btn = Object.assign(document.createElement("button"), { id: "theme", type: "button", className: "btn ghost", textContent: "Theme" });
      document.querySelector(".nav").append(btn);
    }
    btn.onclick = () => {
      const next = root.dataset.theme === "dark" ? "light" : "dark";
      setTheme(next);
      try { localStorage.setItem(KEY, next); } catch {}
    };
  });
})();
