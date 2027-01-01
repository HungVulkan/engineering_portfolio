/* Knowledge Hub: file tree from GitHub API, files from raw.githubusercontent.com.
   Push a file to the source repo and it shows up here. No build, no manifest. */
(() => {
  "use strict";

  // Add more repos here
  const SOURCES = [
    { id: "rtl", name: "RTL & Physical Design", repo: "HungVulkan/rtl-pd-learning" },
  ];
  const TEXT = /\.(md|v|vh|sv|svh|tcl|sdc|cst|c|h|cpp|hpp|py|m|sh|json|txt)$/i;
  const LANG = { v: "verilog", vh: "verilog", sv: "verilog", svh: "verilog", tcl: "tcl", sdc: "tcl",
    c: "c", h: "c", cpp: "cpp", hpp: "cpp", py: "python", m: "matlab", sh: "bash", json: "json" };

  const $ = (s) => document.querySelector(s);
  const el = (tag, props = {}) => Object.assign(document.createElement(tag), props);
  const encodePath = (p) => p.split("/").map(encodeURIComponent).join("/");
  const rawUrl = (src, path) => `https://raw.githubusercontent.com/${src.repo}/HEAD/${encodePath(path)}`;
  const route = (src, path) => `#${src.id}/${encodePath(path)}`;
  const VI = /\.vi\.md$/i;
  const known = {}; // source id -> Set of all paths
  let lang = "en";
  try { lang = localStorage.getItem("hub:lang") || "en"; } catch {}
  const setLang = (v) => {
    lang = v;
    try { localStorage.setItem("hub:lang", v); } catch {}
  };

  hljs.registerAliases(["systemverilog"], { languageName: "verilog" });

  /* ---------- data ---------- */
  // Unauthenticated API limit is 60 req/h per IP, so cache for 10 minutes
  async function loadFiles(src) {
    const key = "hub:" + src.repo;
    let cached = null;
    try { cached = JSON.parse(localStorage.getItem(key)); } catch {}
    if (cached && Date.now() - cached.at < 6e5) return cached.files;
    const res = await fetch(`https://api.github.com/repos/${src.repo}/git/trees/HEAD?recursive=1`);
    if (!res.ok) {
      if (cached) return cached.files;
      throw new Error(`GitHub API ${res.status} (${src.repo})`);
    }
    const files = (await res.json()).tree
      .filter((n) => n.type === "blob" && !/(^|\/)\./.test(n.path))
      .map((n) => n.path);
    try { localStorage.setItem(key, JSON.stringify({ at: Date.now(), files })); } catch {}
    return files;
  }

  /* ---------- sidebar ---------- */
  function buildTree(src, files) {
    const root = el("details", { open: true });
    root.append(el("summary", { textContent: src.name }));
    const dirs = { "": root };
    const dirOf = (path) => {
      if (dirs[path]) return dirs[path];
      const cut = path.lastIndexOf("/");
      const box = el("details");
      box.append(el("summary", { textContent: path.slice(cut + 1) }));
      dirOf(cut < 0 ? "" : path.slice(0, cut)).append(box);
      return (dirs[path] = box);
    };
    const all = (known[src.id] = new Set(files));
    // hide x.vi.md when x.md exists
    files.filter((p) => !(VI.test(p) && all.has(p.replace(VI, ".md")))).forEach((path) => {
      const cut = path.lastIndexOf("/");
      const a = el("a", { href: route(src, path), textContent: path.slice(cut + 1) });
      a.dataset.path = path.toLowerCase();
      dirOf(cut < 0 ? "" : path.slice(0, cut)).append(a);
    });
    return root;
  }

  $("#q").addEventListener("input", (e) => {
    const q = e.target.value.trim().toLowerCase();
    document.querySelectorAll("#tree a").forEach((a) => (a.hidden = !a.dataset.path.includes(q)));
    [...document.querySelectorAll("#tree details")].reverse().forEach((d) => {
      d.hidden = !d.querySelector("a:not([hidden])");
      if (q) d.open = true;
    });
  });

  /* ---------- reader ---------- */
  // Keep $...$ away from the Markdown parser so "_" and "\\" survive; code is left untouched
  function renderMarkdown(text) {
    const math = [];
    const safe = text.replace(/(```[\s\S]*?```|`[^`\n]*`)|(\$\$[\s\S]+?\$\$|\$[^$\n]+\$)/g,
      (m, code) => code || `@@M${math.push(m) - 1}@@`);
    const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
    return DOMPurify.sanitize(marked.parse(safe).replace(/@@M(\d+)@@/g, (_, i) => esc(math[i])));
  }

  // Relative links open inside the hub, relative images load from the source repo
  function fixLinks(box, src, path) {
    const base = "https://x/" + encodePath(path);
    const isRelative = (u) => u && !/^([a-z]+:|\/\/|#)/i.test(u);
    const resolve = (u) => decodeURIComponent(new URL(u, base).pathname.slice(1));
    box.querySelectorAll("a[href]").forEach((a) => {
      const href = a.getAttribute("href");
      if (isRelative(href)) a.href = route(src, resolve(href));
    });
    box.querySelectorAll("img[src]").forEach((img) => {
      const u = img.getAttribute("src");
      if (isRelative(u)) img.src = rawUrl(src, resolve(u));
    });
  }

  function addCopyButtons(box) {
    box.querySelectorAll("pre").forEach((pre) => {
      const btn = el("button", { className: "btn copy", type: "button", textContent: "Copy" });
      btn.onclick = async () => {
        try { await navigator.clipboard.writeText(pre.querySelector("code").textContent); btn.textContent = "Copied"; }
        catch { btn.textContent = "Failed"; }
        setTimeout(() => (btn.textContent = "Copy"), 1500);
      };
      pre.append(btn);
    });
  }

  let current = 0; // ignore responses that arrive after the user moved on

  async function show() {
    const ticket = ++current;
    const [id, ...rest] = location.hash.slice(1).split("/");
    const src = SOURCES.find((s) => s.id === id) || SOURCES[0];
    let path = rest.length ? decodeURIComponent(rest.join("/")) : "README.md";
    const all = known[src.id] || new Set();
    const main = path.replace(VI, ".md");
    const vi = main.replace(/\.md$/i, ".vi.md");
    const bilingual = main !== vi && all.has(main) && all.has(vi);
    if (bilingual) {
      if (VI.test(path)) { setLang("vi"); history.replaceState(null, "", route(src, main)); }
      path = lang === "vi" ? vi : main;
    }
    const view = $("#view");

    document.querySelectorAll("#tree a").forEach((a) => {
      const active = a.getAttribute("href") === route(src, bilingual ? main : path);
      a.toggleAttribute("aria-current", active);
      for (let d = a.closest("details"); active && d; d = d.parentElement.closest("details")) d.open = true;
    });
    $("#side").classList.remove("open");
    $("#crumbs").replaceChildren(
      el("span", { textContent: path }),
      el("a", { href: `https://github.com/${src.repo}/blob/HEAD/${encodePath(path)}`, textContent: "View on GitHub", target: "_blank", rel: "noopener" })
    );

    if (bilingual) {
      // both buttons stay visible, the selected one is filled
      const box = el("span");
      [["en", "English"], ["vi", "Tiếng Việt"]].forEach(([code, label]) => {
        const btn = el("button", { className: lang === code ? "btn" : "btn ghost", type: "button", textContent: label });
        btn.setAttribute("aria-pressed", lang === code);
        btn.onclick = () => { setLang(code); show(); };
        box.append(btn, " ");
      });
      $("#crumbs").lastChild.before(box);
    }

    if (!TEXT.test(path)) {
      view.replaceChildren(el("a", { className: "btn", href: rawUrl(src, path), textContent: "Open file", target: "_blank" }));
      return;
    }
    view.textContent = "Loading…";
    try {
      const res = await fetch(rawUrl(src, path));
      if (!res.ok) throw new Error(`Cannot load ${path} (${res.status})`);
      const text = await res.text();
      if (ticket !== current) return;

      const ext = path.split(".").pop().toLowerCase();
      if (ext === "md") {
        view.innerHTML = renderMarkdown(text.replace(/^(?=.*English)(?=.*Tiếng Việt).*\n/, ""));
        fixLinks(view, src, path);
      } else {
        const code = el("code", { className: "language-" + (LANG[ext] || "plaintext"), textContent: text });
        const pre = el("pre");
        pre.append(code);
        view.replaceChildren(pre);
      }
      view.querySelectorAll("pre code").forEach((c) => hljs.highlightElement(c));
      addCopyButtons(view);
      renderMathInElement(view, { delimiters: [
        { left: "$$", right: "$$", display: true }, { left: "$", right: "$", display: false }] });
      scrollTo({ top: 0, behavior: "instant" });
    } catch (err) {
      if (ticket === current) view.textContent = err.message;
    }
  }

  /* ---------- mobile menu (theme lives in ../assets/theme.js) ---------- */
  $("#menu").onclick = (e) => e.target.setAttribute("aria-expanded", $("#side").classList.toggle("open"));

  /* ---------- start ---------- */
  Promise.all(SOURCES.map(async (src) => {
    try { return buildTree(src, await loadFiles(src)); }
    catch (err) { return el("p", { textContent: err.message }); }
  })).then((trees) => { $("#tree").replaceChildren(...trees); show(); });
  addEventListener("hashchange", show);
})();
