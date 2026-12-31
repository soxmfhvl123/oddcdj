/* Tools (tools.html): the tools behind the works, as plain lists — EFFECTSHOP effects (with the works that used
   each), presets, sandbox, ComfyUI workflows, skills, guides. #fx-<effect> lands on one effect. */
(function () {
  "use strict";
  const C = window.CDJ, esc = C.esc;
  const ui = C.shell("tools", { search: true, onSearch: (q) => { state.q = q; draw(); } });
  const box = ui.body;
  const state = { tab: "effects", cat: "", q: "" };
  const TABS = [["effects", "이펙트"], ["presets", "프리셋"], ["sandbox", "샌드박스"], ["workflows", "워크플로"], ["skills", "스킬"], ["guides", "가이드"]];
  let D, t;

  C.load().then((data) => {
    D = data; t = D.tools;
    const hash = decodeURIComponent(location.hash.slice(1));
    if (TABS.some(([k]) => k === hash)) state.tab = hash;
    box.innerHTML = `<div class="filters" id="filters"></div><div id="list"></div>`;
    box.querySelector("#filters").addEventListener("click", (e) => {
      const b = e.target.closest("[data-k]");
      if (!b) return;
      state[b.dataset.k] = b.dataset.v;
      if (b.dataset.k === "tab") { state.cat = ""; history.replaceState(null, "", "#" + state.tab); }
      draw();
    });
    draw();
    if (hash.startsWith("fx-")) {
      const el = document.getElementById(hash);
      if (el) { el.scrollIntoView({ block: "center" }); el.style.background = "rgba(0,0,0,.05)"; }
    }
  }).catch((e) => { console.error(e); C.failMsg(box); });

  function draw() {
    if (!D) return;
    const counts = { effects: t.effects.length, presets: t.presets.length, sandbox: t.sandbox.length, workflows: t.workflows.length, skills: t.skills.length, guides: t.guides.length };
    box.querySelector("#filters").innerHTML = `<div class="filter">${TABS.map(([k, l]) => `<button type="button" data-k="tab" data-v="${k}" aria-pressed="${state.tab === k}">${l} <span class="n">${counts[k]}</span></button>`).join("")}
      <a class="dim u" href="${esc(t.effectshop.url)}" target="_blank" rel="noopener" style="margin-left:auto">effectshop.shop ↗</a></div>` +
      (state.tab === "effects" ? `<div class="filter"><span class="k">분류</span><button type="button" data-k="cat" data-v="" aria-pressed="${!state.cat}">전체</button>${t.effect_categories.map((c) =>
        `<button type="button" data-k="cat" data-v="${c.id}" aria-pressed="${state.cat === c.id}">${esc(c.ko)} <span class="n">${t.effects.filter((e) => e.category === c.id).length}</span></button>`).join("")}</div>` : "");
    const q = state.q.trim().toLowerCase();
    const hit = (...xs) => !q || xs.join(" ").toLowerCase().includes(q);
    const used = t.effect_usage || {};
    const L = box.querySelector("#list");
    const table = (head, rows) => rows.length ? `<table class="index"><thead><tr>${head}</tr></thead><tbody>${rows.join("")}</tbody></table>` : `<p class="empty">없어요.</p>`;

    if (state.tab === "effects") {
      const cat = (id) => (t.effect_categories.find((c) => c.id === id) || {}).ko || "";
      L.innerHTML = `<p class="dim" style="max-width:640px;margin-bottom:24px">${esc(t.effectshop.about)}</p>` + table(`<th class="num">#</th><th>이름</th><th>분류</th><th class="wide">설명</th><th>쓴 작업</th>`,
        t.effects.filter((e) => (!state.cat || e.category === state.cat) && hit(e.name, cat(e.category), e.desc)).map((e, i) => {
          const ws = (used[e.name] || []).map((id) => D.workById.get(id)).filter(Boolean);
          return `<tr id="fx-${esc(C.slug(e.name))}"><td class="num">${String(i + 1).padStart(2, "0")}</td><td>${esc(e.name)}</td><td>${esc(cat(e.category))}</td><td class="wide dim">${esc(e.desc)}</td>
            <td>${ws.map((w) => `<a class="u" href="${C.url.work(w.id)}">${esc(w.title)}</a>`).join(", ")}</td></tr>`;
        }));
    } else if (state.tab === "presets") {
      L.innerHTML = table(`<th class="num">#</th><th>이름</th><th>효과 수</th>`, t.presets.filter((p) => hit(p.name)).map((p, i) =>
        `<tr><td class="num">${String(i + 1).padStart(2, "0")}</td><td>${esc(p.name)}</td><td class="dim">${p.effects}</td></tr>`));
    } else if (state.tab === "sandbox") {
      L.innerHTML = table(`<th class="num">#</th><th>이름</th><th>설명</th>`, t.sandbox.filter((s) => hit(s.name, s.desc)).map((s, i) =>
        `<tr><td class="num">${String(i + 1).padStart(2, "0")}</td><td>${esc(s.name)}</td><td class="dim">${esc(s.desc)}</td></tr>`));
    } else if (state.tab === "workflows") {
      L.innerHTML = table(`<th class="num">#</th><th>이름</th><th>모델</th><th class="wide">종류</th><th class="wide">실행</th><th class="wide">설명</th><th></th>`,
        t.workflows.filter((w) => hit(w.name, w.model, w.kind, w.about)).map((w, i) =>
          `<tr id="wf-${esc(w.id)}"><td class="num">${String(i + 1).padStart(2, "0")}</td><td>${esc(w.name)}</td><td>${esc(w.model)}</td><td class="wide">${esc(w.kind)}</td><td class="wide">${esc(w.where)}</td><td class="wide dim">${esc(w.about)}</td>
          <td>${w.download ? `<a class="u" href="${esc(w.download)}" download>JSON</a>` : ""}</td></tr>`));
    } else if (state.tab === "skills") {
      L.innerHTML = t.skills.filter((s) => hit(s.name, s.overview)).map((s) => `<div class="detail" id="skill-${esc(s.id)}" style="margin-bottom:48px"><h1>${esc(s.name)} <span class="dim">${esc(s.kind)}</span></h1>
        <div class="facts" style="margin-top:0">${[["개요", s.overview], ["넣는 것", s.input], ["쓰는 곳", s.use], ["안 맞는 곳", s.not_for], ["나오는 것", s.output], ["써보기", s.try], ["설치", s.install], ["출처", s.source]]
          .filter(([, v]) => v).map(([k, v]) => `<div class="row"><span class="k">${k}</span><span class="v">${esc(v)}</span></div>`).join("")}</div></div>`).join("") || `<p class="empty">없어요.</p>`;
    } else {
      L.innerHTML = table(`<th class="num">#</th><th>이름</th><th>상태</th><th class="wide">설명</th>`, t.guides.filter((g) => hit(g.name, g.about)).map((g, i) =>
        `<tr><td class="num">${String(i + 1).padStart(2, "0")}</td><td>${esc(g.name)}</td><td class="dim">${esc(g.status || "")}</td><td class="wide dim">${esc(g.about)}</td></tr>`));
    }
  }
})();
