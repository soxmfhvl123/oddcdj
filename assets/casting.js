/* Casting (casting.html): every virtual model as a grid or an index, filtered by gender, ethnicity, look, age.
   Models already in a work come first. State lives in the URL: ?g=&e=&l=&a=&in=1&view=index */
(function () {
  "use strict";
  const C = window.CDJ, esc = C.esc;
  const p = new URLSearchParams(location.search);
  const state = { g: p.get("g") || "", e: p.get("e") || "", l: p.get("l") || "", a: p.get("a") || "", in: p.get("in") || "", q: p.get("q") || "", view: p.get("view") === "index" ? "index" : "grid" };
  const ROWS = [
    ["g", "Gender", [["F", "Female"], ["M", "Male"]]],
    ["e", "Ethnicity", [["ASIAN", "Asian"], ["BLACK", "Black"], ["WHITE", "White"], ["LATIN", "Latino"], ["MIXED", "Mixed"], ["PACIFIC", "Pacific Islander"]]],
    ["l", "Look", [["B", "Beauty"], ["P", "Everyday"], ["U", "Character"], ["Q", "Eccentric"]]],
    ["a", "Age", [["20", "20s"], ["30", "30s"]]],
    ["in", "Cast", [["1", "In a work"]]],
  ];
  const ETH = Object.fromEntries(ROWS[1][2]);
  const ui = C.shell("casting", { views: true, search: true, onView: (v) => { state.view = v; draw(); }, onSearch: (q) => { state.q = q; draw(); } });
  ui.setView(state.view);
  if (state.q) ui.openSearch(state.q);
  const box = ui.body;
  let D, list, filtersEl, listEl;

  C.load().then((data) => {
    D = data;
    list = D.cast.slice().sort((a, b) => (b.works.length - a.works.length) || a.id.localeCompare(b.id));
    box.innerHTML = `<div class="filters" id="filters"></div><div id="list"></div>`;
    filtersEl = box.querySelector("#filters");
    listEl = box.querySelector("#list");
    filtersEl.addEventListener("click", (e) => {
      const b = e.target.closest("[data-k]");
      if (b) { state[b.dataset.k] = b.dataset.v; draw(); }
    });
    draw();
  }).catch((e) => { console.error(e); C.failMsg(box); });

  function draw() {
    if (!D) return;
    filtersEl.innerHTML = ROWS.map(([k, label, opts]) => `<div class="filter" role="group" aria-label="${label}"><span class="k">${label}</span>
      <button type="button" data-k="${k}" data-v="" aria-pressed="${!state[k]}">All</button>
      ${opts.map(([v, t]) => `<button type="button" data-k="${k}" data-v="${v}" aria-pressed="${state[k] === v}">${t}</button>`).join("")}</div>`).join("");
    const q = state.q.trim().toLowerCase();
    const shown = list.filter((m) => (!state.g || m.gender === state.g) && (!state.e || m.ethnicity === state.e) && (!state.l || m.look.code === state.l)
      && (!state.a || String(Math.floor(m.age / 10) * 10) === state.a) && (!state.in || m.works.length)
      && (!q || `${m.id} ${m.name} ${m.display_name} ${m.city} ${m.nationality}`.toLowerCase().includes(q)));
    if (!shown.length) listEl.innerHTML = `<p class="empty">No one matches.</p>`;
    else if (state.view === "index") listEl.innerHTML = `<table class="index"><thead><tr><th class="num">No.</th><th></th><th>Name</th><th>Age</th><th class="wide">Nationality</th><th class="wide">Ethnicity</th><th class="wide">City</th><th>Works</th></tr></thead><tbody>
      ${shown.map((m) => `<tr data-href="${C.url.model(m.id)}"><td class="num">${esc(m.id.slice(4))}</td><td><img src="${esc(m.avatar)}" alt="" loading="lazy" style="width:40px;height:40px"></td>
        <td class="title"><a href="${C.url.model(m.id)}">${esc(m.display_name)}</a>${m.display_name !== m.name ? ` <span class="dim">${esc(m.name)}</span>` : ""}</td>
        <td>${m.age}</td><td class="wide">${esc(m.nationality)}</td><td class="wide">${esc(ETH[m.ethnicity] || "")}</td><td class="wide">${esc(m.city)}</td><td>${m.works.length || ""}</td></tr>`).join("")}</tbody></table>`;
    else listEl.innerHTML = `<ul class="grid cast">${shown.map((m) => `<li><a class="card" href="${C.url.model(m.id)}">
      <div class="ph"><img src="${esc(m.photo)}" alt="${esc(m.display_name)}" loading="lazy" decoding="async"></div>
      <div class="row cap"><span>${esc(m.id.slice(4))}</span><span class="dim">${esc(m.nationality)}, ${m.age}</span></div>
      <p class="t">${esc(m.display_name)}${m.works.length ? ` <span class="cap dim">· ${m.works.length}</span>` : ""}</p></a></li>`).join("")}</ul>`;
    const qs = new URLSearchParams(Object.entries(state).filter(([k, v]) => v && !(k === "view" && v === "grid")));
    history.replaceState(null, "", location.pathname + (qs.toString() ? "?" + qs : ""));
  }

  document.addEventListener("click", (e) => {
    const tr = e.target.closest("tr[data-href]");
    if (tr && !e.target.closest("a")) location.href = tr.dataset.href;
  });
})();
