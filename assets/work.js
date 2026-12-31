/* Work (work.html?id=W001): the outputs stacked as plates on the left, the record in a quiet column on the right.
   Click a plate and the column shows that output's prompt, model and settings. Below: comparison, effects, cuts. */
(function () {
  "use strict";
  const C = window.CDJ, esc = C.esc;
  const id = new URLSearchParams(location.search).get("id") || "";
  const ui = C.shell("works");
  const box = ui.body;

  const SET = { seed: "seed", noise_seed: "seed", steps: "steps", cfg: "cfg", sampler_name: "sampler", scheduler: "scheduler", denoise: "denoise" };
  const KIND = { image: "Image", video: "Film" };
  const two = (n) => String(n).padStart(2, "0");

  C.load().then((D) => {
    const w = D.workById.get(id);
    if (!w) { box.innerHTML = `<p class="empty">No such work. <a class="u" href="${C.url.works()}">Back</a></p>`; return; }
    document.title = `${w.title} — ODDCDJ`;
    const outs = w.images.concat(w.videos);
    let at = Math.max(0, outs.findIndex((o) => o.pick));
    const cast = w.cast.map((c) => D.castById.get(c)).filter(Boolean);
    const more = D.works.filter((x) => x.id !== w.id).slice(0, 4);

    box.innerHTML = `<div class="detail">
  <div class="plates">${outs.map((o, i) => `<figure id="plate-${i}" data-at="${i}">
    ${o.kind === "video" ? `<video src="${esc(o.src)}" poster="${esc(o.poster)}" controls muted loop playsinline preload="metadata"></video>`
      : `<img src="${esc(o.src)}" alt="${esc(w.title)}" ${i ? 'loading="lazy"' : 'fetchpriority="high"'}>`}
    <figcaption class="cap dim"><span>${two(i + 1)}</span><span>${KIND[o.kind]}</span><span>${esc(o.model || "—")}</span>${o.pick ? "<span>Selected</span>" : ""}</figcaption></figure>`).join("")}</div>
  <aside>
    <p class="cap dim">${esc(C.num(w.id))}${w.genre.length ? " · " + esc(w.genre.join(", ")) : ""}${w.draft ? " · Draft" : ""}</p>
    <h1>${esc(w.title)}</h1>
    ${w.summary ? `<p class="lede">${esc(w.summary)}</p>` : ""}
    <div class="facts" id="facts"></div>
    <p class="cap" style="margin-top:28px"><a class="u" href="${C.url.works()}" data-close>Close</a></p>
  </aside>
</div>

${w.compare ? `<section class="block"><h2 class="cap">Same prompt, ${w.image_models.length} models</h2><div class="row-imgs">${w.images.map((o) =>
  `<figure><a href="#plate-${outs.indexOf(o)}" data-at="${outs.indexOf(o)}"><img src="${esc(o.thumb)}" alt="${esc(o.model || "")}" loading="lazy"></a>
   <figcaption><span class="serif" style="font-size:15px">${esc(o.model || "Not recorded")}</span><span class="cap dim" style="display:block">${esc([o.pick ? "Selected" : "", o.where, o.time, o.cost].filter(Boolean).join(" · "))}</span></figcaption></figure>`).join("")}</div></section>` : ""}

${w.effects.length ? `<section class="block"><h2 class="cap">Effects, in the order they were stacked</h2><ol class="fx-steps">${w.effects.map((e) => {
  const s = Object.entries(e.settings || {}).map(([k, v]) => `${k} ${v}`).join(" · ");
  const media = e.before && e.after ? `<div class="ba"><img src="${esc(e.before)}" alt="before"><div class="after"><img src="${esc(e.after)}" alt="after"></div><span class="bar"></span><span class="l cap">Before</span><span class="r cap">After</span></div>`
    : e.after ? `<img src="${esc(e.after)}" alt="" style="max-width:560px">` : "";
  return `<li><p class="cap">${esc(e.name)}${s ? ` <span class="dim">${esc(s)}</span>` : ""}</p>${media}</li>`;
}).join("")}</ol></section>` : ""}

${w.failed.length ? `<section class="block"><h2 class="cap">Left out</h2><div class="row-imgs">${w.failed.map((f) =>
  `<figure><img src="${esc(f.thumb)}" alt="" loading="lazy" style="filter:grayscale(1)"><figcaption><span class="serif" style="font-size:15px">${esc(f.why || "No reason noted")}</span>${f.model ? `<span class="cap dim" style="display:block">${esc(f.model)}</span>` : ""}</figcaption></figure>`).join("")}</div></section>` : ""}

${more.length ? `<section class="block"><h2 class="cap">More work</h2><ul class="grid">${more.map((x) => `<li><a class="card" href="${C.url.work(x.id)}"><div class="ph"><img src="${esc(x.cover)}" alt="" loading="lazy"></div><div class="row cap"><span>${esc(C.num(x.id))}</span><span class="dim">${esc(x.models[0] || "")}</span></div><p class="t">${esc(x.title)}</p></a></li>`).join("")}</ul></section>` : ""}`;

    const facts = box.querySelector("#facts");
    const none = `<span class="dim">Not recorded</span>`;
    const row = (k, v) => `<div class="row"><span class="k">${k}</span><span class="v">${v}</span></div>`;

    function show(i) {
      at = i;
      const o = outs[at];
      box.querySelectorAll(".plates figure").forEach((f) => f.classList.toggle("on", Number(f.dataset.at) === at));
      const p = o.prompt || (o.kind === "image" ? w.prompt : "");
      const set = Object.entries(o.settings || {}).map(([k, v]) => `${SET[k] || k} ${v}`).join(" · ");
      const from = o.from && outs.find((x) => x.file === o.from);
      facts.innerHTML = [
        outs.length > 1 ? `<p class="cap which">${two(at + 1)} / ${two(outs.length)} — ${KIND[o.kind]}</p>` : "",
        row("Prompt", p ? `<pre id="ptext">${esc(p)}</pre><button class="copy cap" type="button" data-copy-text>Copy</button>` : none),
          row("Model", o.model ? esc(o.model) : none),
        row("Run on", o.where ? esc(o.where) : none),
        row("Size", o.size ? esc(o.size) + (o.duration ? ` · ${o.duration}s` : "") : none),
        from ? row("From", `<a class="u" href="#plate-${outs.indexOf(from)}" data-at="${outs.indexOf(from)}">${esc(two(outs.indexOf(from) + 1))} — ${esc(from.model || from.file)}</a>`) : "",
        row("Settings", set ? esc(set) : none),
        row("Cost", o.cost ? esc(o.cost) : none),
        row("Time", o.time ? esc(o.time) : none),
        cast.length ? row("Cast", cast.map((m) => `<a class="u" href="${C.url.model(m.id)}">${esc(m.display_name)}</a>`).join(", ")) : "",
        w.references.length ? row("Refs", `<div class="refs">${w.references.map((r) => `<img src="${esc(r.thumb)}" alt="${esc(r.file)}" loading="lazy">`).join("")}</div>${w.references_zip ? `<a class="u cap" href="${esc(w.references_zip)}" download>Download ${w.references.length} (zip)</a>` : ""}`) : "",
        row("Date", esc(w.date.replace(/-/g, "."))),
      ].join("");
    }
    show(at);

    box.addEventListener("click", (e) => {
      const t = e.target.closest("[data-at]");
      if (t && !e.target.closest("video")) { show(Number(t.dataset.at)); return; }
      if (e.target.closest("[data-copy-text]")) { const p = box.querySelector("#ptext"); if (p) C.copy(p.textContent); return; }
      if (e.target.closest("[data-close]") && document.referrer.startsWith(location.origin)) { e.preventDefault(); history.back(); }
    });
    box.querySelectorAll(".ba").forEach((ba) => {
      const set = (x) => { const r = ba.getBoundingClientRect(); ba.style.setProperty("--cut", Math.max(0, Math.min(100, (x - r.left) / r.width * 100)) + "%"); };
      let on = false;
      ba.addEventListener("pointerdown", (e) => { on = true; ba.setPointerCapture(e.pointerId); set(e.clientX); });
      ba.addEventListener("pointermove", (e) => { if (on) set(e.clientX); });
      ba.addEventListener("pointerup", () => { on = false; });
    });
  }).catch((e) => { console.error(e); C.failMsg(box); });
})();
