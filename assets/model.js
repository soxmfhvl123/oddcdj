/* Model (model.html?id=CDJ-016): one virtual model — the casting photo as a plate, the profile in the side column,
   then the works they appear in. */
(function () {
  "use strict";
  const C = window.CDJ, esc = C.esc;
  const id = new URLSearchParams(location.search).get("id") || "";
  const ui = C.shell("casting");
  const box = ui.body;
  const ETH = { ASIAN: "Asian", BLACK: "Black", WHITE: "White", LATIN: "Latino", MIXED: "Mixed", PACIFIC: "Pacific Islander" };
  const LOOK = { B: "Classic", U: "Character", P: "Natural", Q: "Eccentric" };

  C.load().then((D) => {
    const m = D.castById.get(id);
    if (!m) { box.innerHTML = `<p class="empty">No such model. <a class="u" href="${C.url.casting()}">Back</a></p>`; return; }
    document.title = `${m.display_name} — ODDCDJ`;
    const works = m.works.map((w) => D.workById.get(w)).filter(Boolean);
    const row = (k, v) => v == null || v === "" ? "" : `<div class="row"><span class="k">${k}</span><span class="v">${v}</span></div>`;
    box.innerHTML = `<div class="detail person">
  <div class="plates"><figure><img src="${esc(m.photo)}" alt="${esc(m.display_name)}"><figcaption class="cap dim"><span>Casting digital</span><span>${esc(m.id)}</span></figcaption></figure></div>
  <aside>
    <p class="cap dim">${esc(m.id)}</p>
    <h1>${esc(m.display_name)}</h1>
    ${m.display_name !== m.name ? `<p class="cap dim" style="margin:-10px 0 18px">${esc(m.name)}</p>` : ""}
    ${m.bio ? `<p class="bio">${esc(m.bio.en)}</p>` : ""}
    <div class="facts">
      ${row("Age", m.age)}${row("Gender", m.gender === "F" ? "Female" : "Male")}${row("Nationality", esc(m.nationality))}${row("Heritage", esc(m.heritage || ""))}${row("Ethnicity", esc(ETH[m.ethnicity] || ""))}
      ${row("Based in", esc(m.city))}${row("Build", esc(m.build || m.body.en))}${row("Look", esc(LOOK[m.look.code] || ""))}${m.tattoo ? row("Tattoos", "Yes") : ""}
      ${(m.best_for || []).length ? row("Best for", esc(m.best_for.map((b) => b.en).join(", "))) : ""}${row("Features", esc(m.features || ""))}
      ${m.prompt ? row("Prompt", `<pre id="ptext">${esc(m.prompt)}</pre><button class="copy cap" type="button" data-copy-text>Copy</button>`) : ""}
    </div>
    <p class="cap" style="margin-top:28px"><a class="u" href="${C.url.casting()}" data-close>Close</a></p>
  </aside>
</div>
<section class="block"><h2 class="cap">Appears in${works.length ? " — " + works.length : ""}</h2>
  ${works.length ? `<ul class="grid">${works.map((w) => `<li><a class="card" href="${C.url.work(w.id)}"><div class="ph"><img src="${esc(w.cover)}" alt="" loading="lazy"></div><div class="row cap"><span>${esc(C.num(w.id))}</span><span class="dim">${esc(w.models[0] || "")}</span></div><p class="t">${esc(w.title)}</p></a></li>`).join("")}</ul>`
    : `<p class="serif dim" style="font-size:17px">Not in a work yet.</p>`}
</section>`;
    box.addEventListener("click", (e) => {
      if (e.target.closest("[data-copy-text]")) C.copy(box.querySelector("#ptext").textContent);
      if (e.target.closest("[data-close]") && document.referrer.startsWith(location.origin)) { e.preventDefault(); history.back(); }
    });
  }).catch((e) => { console.error(e); C.failMsg(box); });
})();
