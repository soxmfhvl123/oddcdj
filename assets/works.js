/* Works (index.html): the featured works full-bleed, taking turns, then every work as a grid or an index, filtered by genre,
   model and effect. State lives in the URL: ?genre=&model=&fx=&q=&view=index */
(function () {
  "use strict";
  const C = window.CDJ, esc = C.esc;
  const params = new URLSearchParams(location.search);
  const state = { genre: params.get("genre") || "", model: params.get("model") || "", fx: params.get("fx") || "", q: params.get("q") || "", view: params.get("view") === "index" ? "index" : "grid" };

  const ui = C.shell("works", {
    views: true, search: true, over: true,
    onView: (v) => { state.view = v; draw(); },
    onSearch: (q) => { state.q = q; draw(); },
  });
  ui.setView(state.view);
  if (state.q) ui.openSearch(state.q);
  const box = ui.body;
  let D, hay, filtersEl, listEl;

  C.load().then((data) => {
    D = data;
    hay = new Map(D.works.map((w) => [w.id, [w.id, w.title, w.title_en, w.summary, w.prompt, w.prompt_ko, ...w.genre, ...w.models,
      ...w.effects.map((e) => e.name), ...w.cast.map((id) => { const m = D.castById.get(id); return m ? `${m.display_name} ${m.name} ${id}` : id; }),
      ...w.images.map((i) => i.prompt || "")].join(" ").toLowerCase()]));
    const leads = D.works.filter((w) => w.featured);
    if (!leads.length && D.works[0]) leads.push(D.works[0]);
    box.innerHTML = (leads.length ? opener(leads) : "") + `<p class="tagline">A studio that casts faces for brands.</p><div class="filters" id="filters"></div><div id="list"></div>`;
    filtersEl = box.querySelector("#filters");
    listEl = box.querySelector("#list");
    filtersEl.addEventListener("click", (e) => {
      const b = e.target.closest("[data-k]");
      if (!b) return;
      state[b.dataset.k] = b.dataset.v;
      draw();
    });
    draw();
  }).catch((e) => { console.error(e); C.failMsg(box); });

  // Full-bleed opener: the featured works take turns, each with its facts set quietly in the corners.
  const ROTATE_MS = 3000;
  const FACE_AT = 0.42; // where the face sits in the frame, from the top
  function slide(w, i) {
    const v = w.videos[0];
    const media = v ? `<video ${i ? "data-" : ""}src="${esc(v.src)}" poster="${esc(v.poster)}" muted loop playsinline ${i ? "" : "autoplay"} preload="metadata"></video>`
      : `<img ${i ? "data-" : ""}src="${esc(w.cover_large)}" alt="${esc(w.title)}"${i ? "" : ' fetchpriority="high"'}${w.cover_focus ? ` data-focus="${w.cover_focus.join(",")}"` : ""}>`;
    return `<a class="slide${i ? "" : " on"}" href="${C.url.work(w.id)}"${i ? ' tabindex="-1" aria-hidden="true"' : ""}>${media}
  <span class="corner tl">${esc(C.num(w.id))}</span><span class="corner tr">${esc(w.date.replace(/-/g, "."))}</span>
  <span class="corner bl">${esc(w.models.join(" / ") || "—")}</span><span class="corner br">${esc(w.effects.map((e) => e.name).join(" / ") || "—")}</span>
  <span class="mid corner"><span class="serif">${esc(w.title)}</span>View</span></a>`;
  }
  // Crop each picture so the face stays in frame: work.json "hero_focus": [x, y] (0-1, the face centre).
  function frame(img) {
    const f = (img.dataset.focus || "").split(",").map(Number), box = img.parentElement;
    if (f.length !== 2 || !img.naturalWidth || !box) return;
    const bw = box.clientWidth, bh = box.clientHeight, ir = img.naturalWidth / img.naturalHeight;
    let x = 50, y = 50;
    if (bw / bh > ir) { const h = bw / ir, spare = h - bh; y = spare > 0 ? Math.min(Math.max(f[1] * h - FACE_AT * bh, 0), spare) / spare * 100 : 50; }
    else { const w = bh * ir, spare = w - bw; x = spare > 0 ? Math.min(Math.max(f[0] * w - 0.5 * bw, 0), spare) / spare * 100 : 50; }
    img.style.objectPosition = `${x.toFixed(1)}% ${y.toFixed(1)}%`;
  }
  function frameAll() { box.querySelectorAll(".opener img[data-focus]").forEach(frame); }
  function opener(list) {
    setTimeout(() => {
      box.querySelectorAll(".opener img[data-focus]").forEach((im) => { im.addEventListener("load", () => frame(im)); frame(im); });
      addEventListener("resize", frameAll);
      rotate(list.length);
    }, 0);
    const dots = list.length > 1 ? `<span class="dots" aria-hidden="true">${list.map((_, i) => `<i${i ? "" : ' class="on"'}></i>`).join("")}</span>` : "";
    return `<div class="opener">${list.map(slide).join("")}${dots}</div>`;
  }
  function rotate(n) {
    const root = box.querySelector(".opener");
    if (!root || n < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const slides = [...root.querySelectorAll(".slide")], dots = [...root.querySelectorAll(".dots i")];
    let cur = 0;
    const load = (el) => el.querySelectorAll("[data-src]").forEach((m) => { m.src = m.dataset.src; m.removeAttribute("data-src"); });
    load(slides[1]);
    setInterval(() => {
      if (document.hidden) return;
      const next = (cur + 1) % n;
      load(slides[(next + 1) % n]);
      [[cur, false], [next, true]].forEach(([i, on]) => {
        slides[i].classList.toggle("on", on);
        slides[i].toggleAttribute("aria-hidden", !on);
        slides[i].tabIndex = on ? 0 : -1;
        if (dots[i]) dots[i].classList.toggle("on", on);
        const vid = slides[i].querySelector("video");
        if (vid) on ? vid.play().catch(() => {}) : vid.pause();
      });
      cur = next;
    }, ROTATE_MS);
  }

  const tally = (list) => { const m = new Map(); list.forEach((x) => m.set(x, (m.get(x) || 0) + 1)); return [...m.entries()].sort((a, b) => b[1] - a[1]); };

  function draw() {
    if (!D) return;
    const row = (key, label, items) => items.length ? `<div class="filter" role="group" aria-label="${label}"><span class="k">${label}</span>
      <button type="button" data-k="${key}" data-v="" aria-pressed="${!state[key]}">All</button>
      ${items.map(([v, n]) => `<button type="button" data-k="${key}" data-v="${esc(v)}" aria-pressed="${state[key] === v}">${esc(v)}<span class="n"> ${n}</span></button>`).join("")}</div>` : "";
    filtersEl.innerHTML = row("genre", "Genre", tally(D.works.flatMap((w) => w.genre)))
      + row("model", "Model", tally(D.works.flatMap((w) => w.models)))
      + row("fx", "Effect", tally(D.works.flatMap((w) => w.effects.map((e) => e.name))));

    const q = state.q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const shown = D.works.filter((w) => (!state.genre || w.genre.includes(state.genre)) && (!state.model || w.models.includes(state.model))
      && (!state.fx || w.effects.some((e) => e.name === state.fx)) && q.every((t) => hay.get(w.id).includes(t)));

    if (!shown.length) listEl.innerHTML = `<p class="empty">${D.works.length ? "No work matches." : "Nothing here yet."}</p>`;
    else if (state.view === "index") listEl.innerHTML = `<table class="index"><thead><tr><th class="num">No.</th><th></th><th>Title</th><th class="wide">Note</th><th>Model</th><th class="wide">Effect</th><th class="wide">Date</th></tr></thead><tbody>
      ${shown.map((w) => `<tr data-href="${C.url.work(w.id)}">
        <td class="num">${esc(C.num(w.id))}</td><td><img src="${esc(w.cover)}" alt="" loading="lazy"></td>
        <td class="title"><a href="${C.url.work(w.id)}">${esc(w.title)}</a></td>
        <td class="wide"><span class="clip">${esc(w.summary)}</span></td>
        <td>${esc(w.models.join(", "))}</td>
        <td class="wide">${esc(w.effects.map((e) => e.name).join(", "))}</td><td class="wide dim">${esc(w.date)}</td></tr>`).join("")}</tbody></table>`;
    else listEl.innerHTML = `<ul class="grid">${shown.map((w) => `<li><a class="card" href="${C.url.work(w.id)}">
      <div class="ph"><img src="${esc(w.cover)}" alt="${esc(w.title)}" loading="lazy" decoding="async">${w.draft ? `<span class="tag cap">Draft</span>` : ""}</div>
      <div class="row cap"><span>${esc(C.num(w.id))}</span><span class="dim">${esc(w.models[0] || "")}</span></div>
      <p class="t">${esc(w.title)}</p></a></li>`).join("")}</ul>`;

    const qs = new URLSearchParams(Object.entries(state).filter(([k, v]) => v && !(k === "view" && v === "grid")));
    history.replaceState(null, "", location.pathname + (qs.toString() ? "?" + qs : ""));
  }

  document.addEventListener("click", (e) => {
    const tr = e.target.closest("tr[data-href]");
    if (tr && !e.target.closest("a")) location.href = tr.dataset.href;
  });
})();
