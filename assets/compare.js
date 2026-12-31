/* Model Lab (compare.html): works that ran one prompt through several image models, one row each. */
(function () {
  "use strict";
  const C = window.CDJ, esc = C.esc;
  const ui = C.shell("lab");
  const box = ui.body;

  C.load().then((D) => {
    const lab = D.works.filter((w) => w.compare);
    box.innerHTML = `<p class="text" style="padding-top:0;margin-bottom:56px">One prompt, several image models, side by side.</p>` + (lab.length ? lab.map((w) => `<section style="margin-bottom:72px">
  <div class="row cap" style="display:flex;gap:16px;margin-bottom:6px"><span>${esc(C.num(w.id))}</span><span class="dim">${w.image_models.length} models</span>
    ${C.firstPrompt(w) ? `<button class="u dim" type="button" data-copy="${esc(w.id)}">Copy prompt</button>` : ""}</div>
  <h2 class="serif" style="font-size:24px;margin-bottom:18px"><a href="${C.url.work(w.id)}">${esc(w.title)}</a></h2>
  <div class="row-imgs">${w.images.map((i) => `<figure><a href="${C.url.work(w.id)}"><img src="${esc(i.thumb)}" alt="${esc(i.model || "")}" loading="lazy"></a>
    <figcaption><span class="serif" style="font-size:15px">${esc(i.model || "Not recorded")}</span><span class="cap dim" style="display:block">${esc([i.pick ? "Selected" : "", i.where, i.time, i.cost].filter(Boolean).join(" · "))}</span></figcaption></figure>`).join("")}</div>
</section>`).join("") : `<p class="empty">No comparisons yet.</p>`);
    box.addEventListener("click", (e) => {
      const b = e.target.closest("[data-copy]");
      if (b) C.copy(C.firstPrompt(D.workById.get(b.dataset.copy)));
    });
  }).catch((e) => { console.error(e); C.failMsg(box); });
})();
