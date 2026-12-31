/* ODDCDJ — shared helpers for every page.
   CDJ.load()                data/works.json + cast.json + tools.json → maps
   CDJ.shell(active, opts)   header line (sections with counts, search, grid/index) + footer; returns the page box
   CDJ.esc, CDJ.url, CDJ.slug, CDJ.copy, CDJ.toast, CDJ.firstPrompt, CDJ.failMsg */
(function () {
  "use strict";

  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  const url = {
    works: (q) => "old/" + (q ? "?" + new URLSearchParams(q) : ""),
    work: (id) => "work.html?id=" + encodeURIComponent(id),
    lab: () => "compare.html",
    casting: () => "casting.html",
    model: (id) => "model.html?id=" + encodeURIComponent(id),
    tools: (hash) => "tools.html" + (hash ? "#" + hash : ""),
    effect: (name) => "tools.html#fx-" + slug(name),
    about: () => "about.html",
  };

  // 12/16: Model Lab and Tools taken off the menu (pages kept, not linked).
  const SECTIONS = [
    ["works", "Works", url.works(), (D) => D.works.length],
    ["casting", "Casting", url.casting(), (D) => D.cast.length],
    ["about", "About", url.about(), null],
  ];

  // opts.views: show grid / index switch; opts.search: show the search toggle. Callbacks: onView(view), onSearch(text).
  function shell(active, opts) {
    const o = opts || {};
    const page = document.getElementById("main");
    page.className = "page";
    page.innerHTML = "";
    const head = document.createElement("header");
    // brand | Works, Model Lab | Casting, Tools | About | search · grid · index — spread over the width
    head.className = "head" + (o.over ? " over" : "");
    const link = ([k, label, href]) => `<a href="${href}" data-sec="${k}"${k === active ? ' aria-current="page"' : ""}>${label}<span class="n"></span></a>`;
    head.innerHTML = `<a class="brand" href="${url.works()}" aria-label="ODDCDJ — Works"></a>
  <nav aria-label="Menu"><div>${link(SECTIONS[0])}</div><div>${link(SECTIONS[1])}</div><div>${link(SECTIONS[2])}</div></nav>
  <div class="tools">
    ${o.search ? `<button type="button" data-search aria-pressed="false">Search</button>` : ""}
    ${o.views ? `<button type="button" data-view="grid" aria-pressed="true">Grid</button><button type="button" data-view="index" aria-pressed="false">Index</button>` : ""}
  </div>`;
    const searchBox = document.createElement("div");
    searchBox.className = "search";
    searchBox.innerHTML = `<input type="search" placeholder="Title, prompt, model, cast" aria-label="Search">`;
    const body = document.createElement("div");
    page.append(head, searchBox, body);
    const foot = document.createElement("footer");
    foot.className = "foot";
    foot.innerHTML = `<span>ODDCDJ — Seoul</span><span>All figures are AI-generated</span>`;
    page.after(foot);

    const input = searchBox.querySelector("input");
    const toggleSearch = (on) => {
      searchBox.classList.toggle("on", on);
      const b = head.querySelector("[data-search]");
      if (b) b.setAttribute("aria-pressed", String(on));
      if (on) input.focus(); else if (input.value) { input.value = ""; o.onSearch && o.onSearch(""); }
    };
    head.addEventListener("click", (e) => {
      if (e.target.closest("[data-search]")) { toggleSearch(!searchBox.classList.contains("on")); return; }
      const v = e.target.closest("[data-view]");
      if (v) {
        head.querySelectorAll("[data-view]").forEach((b) => b.setAttribute("aria-pressed", String(b === v)));
        o.onView && o.onView(v.dataset.view);
      }
    });
    let typing;
    input.addEventListener("input", () => { clearTimeout(typing); typing = setTimeout(() => o.onSearch && o.onSearch(input.value), 120); });
    if (o.search) document.addEventListener("keydown", (e) => {
      if (e.key === "/" && !e.target.closest("input, textarea")) { e.preventDefault(); toggleSearch(true); }
      if (e.key === "Escape" && searchBox.classList.contains("on")) toggleSearch(false);
    });

    load().then((D) => SECTIONS.forEach(([k, , , count]) => {
      const n = head.querySelector(`[data-sec="${k}"] .n`);
      if (n && count) n.textContent = ` ${count(D)}`;
    })).catch(() => {});

    const setView = (v) => head.querySelectorAll("[data-view]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.view === v)));
    return { body, setView, openSearch: (text) => { toggleSearch(true); input.value = text; } };
  }

  let loading;
  function load() {
    if (loading) return loading;
    const get = (n) => fetch("data/" + n + ".json").then((r) => { if (!r.ok) throw new Error(n + ".json " + r.status); return r.json(); });
    loading = Promise.all([get("works"), get("cast"), get("tools")]).then(([w, c, t]) => ({
      works: w.works, cast: c.cast, tools: t,
      workById: new Map(w.works.map((x) => [x.id, x])),
      castById: new Map(c.cast.map((x) => [x.id, x])),
    }));
    return loading;
  }

  const firstPrompt = (w) => w.prompt || ((w.images.find((i) => i.prompt) || w.videos.find((v) => v.prompt) || {}).prompt) || "";
  // A work's running number as people read it: W001 -> 001
  const num = (id) => String(id).replace(/^W/, "");

  let toastEl, toastTimer;
  function toast(msg) {
    if (!toastEl) { toastEl = document.createElement("div"); toastEl.className = "toast"; toastEl.setAttribute("role", "status"); document.body.append(toastEl); }
    toastEl.textContent = msg;
    toastEl.classList.add("on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("on"), 1400);
  }

  function copy(text) {
    const done = () => toast("Copied");
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, () => fallback(text, done));
    else fallback(text, done);
  }
  function fallback(text, done) {
    const t = document.createElement("textarea");
    t.value = text; t.style.position = "fixed"; t.style.opacity = "0";
    document.body.append(t); t.select();
    try { document.execCommand("copy"); done(); } catch (e) { toast("Copy failed"); }
    t.remove();
  }

  const failMsg = (box) => {
    box.innerHTML = `<p class="empty">Could not load the data. ${location.protocol === "file:" ? "Open the site with OPEN_SITE.bat." : "Please try again in a moment."}</p>`;
  };

  window.CDJ = { esc, slug, url, shell, load, firstPrompt, num, copy, toast, failMsg };
})();
