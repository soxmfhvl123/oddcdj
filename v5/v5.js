(() => {
const R = location.pathname.includes("/v5/") ? "../" : "";
const app = document.getElementById("app"), peek = document.getElementById("peek");
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const dot = d => (d || "").replaceAll("-", ".");
let D, faceById = {}, brandById = {}, cleanup = [], view = "grid";

/* go to top */
const totop = document.createElement("a"); totop.href = "#"; totop.className = "totop"; totop.textContent = "↑ Top"; totop.setAttribute("aria-label", "Go to top");
totop.onclick = e => { e.preventDefault(); if (scrollY > 4000) scrollTo(0, 1500); scrollTo({top: 0, behavior: "smooth"}); }; document.body.appendChild(totop);
addEventListener("scroll", () => totop.classList.toggle("on", scrollY > 700), {passive: true});
fetch(R + "data/v3.json?" + Date.now()).then(r => r.json()).then(d => { D = d; D.faces.forEach(f => { faceById[f.id] = f; HI_C.add(f.id); }); D.brands.forEach(b => brandById[b.id] = b); route(); });
addEventListener("hashchange", route);
function nav(r) { document.querySelectorAll(".dock a").forEach(a => a.classList.toggle("on", a.dataset.r === r)); }
function route() {
  cleanup.forEach(f => f()); cleanup = []; scrollTo(0, 0); peek.classList.remove("on");
  const [a, b] = location.hash.replace(/^#\/?/, "").split("?")[0].split("/");
  ({faces, clients, brief, w: () => work(b), b: () => brand(b), f: () => face(b)}[a] || index)();
}

/* ---- giant word: fits the width, letters filled with photos ---- */
function giant(word, imgs) {
  const L = [...word].map(c => `<i>${esc(c)}</i>`).join("");
  return `<a href="#/" class="crestlink" aria-label="ODDCDJ home"><img class="crest" src="${R}assets/brand_final/ODDCDJ_symbol_black.svg" alt=""></a><div class="giant" aria-label="${esc(word)}" data-imgs='${esc(JSON.stringify(imgs))}'><span class="sc"><span class="w">${L}</span><span class="fill">${L}</span><span class="fill">${L}</span></span></div>`;
}
/* ---- final logo: constructed wordmark drawn live as an SVG mask, so its stroke weight can move like a variable font ---- */
const LG = {H: 100, R: 28, gap: 22, tr: 12, ws: [124, 112, 112, 112, 112, 74], ch: "ODDCDJ"};
LG.xs = LG.ws.reduce((a, w, i) => (a.push(i ? a[i - 1] + LG.ws[i - 1] + LG.tr : 0), a), []);
LG.W = LG.xs[5] + LG.ws[5];
function rr(x, y, w, h, r, fill) { r = Math.max(0, Math.min(r, w / 2, h / 2)); return `<rect x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${Math.max(0, w).toFixed(2)}" height="${Math.max(0, h).toFixed(2)}" rx="${r.toFixed(2)}" fill="${fill}"/>`; }
function dpath(x, y, w, h, r, fill) { r = Math.max(0, Math.min(r, w / 2, h / 2)); const X = x + w, Y = y + h;
  return `<path fill="${fill}" d="M${x},${y}H${X - r}A${r},${r} 0 0 1 ${X},${y + r}V${Y - r}A${r},${r} 0 0 1 ${X - r},${Y}H${x}Z"/>`; }
function logoMask(st) {
  const {H, R} = LG; let o = `<rect x="-20" y="-20" width="${LG.W + 40}" height="${H + 40}" fill="#000"/>`;
  [...LG.ch].forEach((c, i) => { const x = LG.xs[i], w = LG.ws[i], s = st[i], ri = Math.max(R - s, 0);
    if (c === "O") o += rr(x, 0, w, H, R, "#fff") + rr(x + s, s, w - 2 * s, H - 2 * s, ri, "#000");
    if (c === "D") o += dpath(x, 0, w, H, R, "#fff") + dpath(x + s, s, w - 2 * s, H - 2 * s, ri, "#000");
    if (c === "C") { const g = Math.max(LG.gap, s * 1.05); o += rr(x, 0, w, H, R, "#fff") + rr(x + s, s, w - 2 * s, H - 2 * s, ri, "#000") + `<rect x="${x + w * 0.55}" y="${H / 2 - g / 2}" width="${w}" height="${g}" fill="#000"/>`; }
    if (c === "J") { const r = Math.min(R, w / 2); o += rr(x, -H, w, 2 * H, r, "#fff") + rr(x + s, -H, w - 2 * s, 2 * H - s, Math.max(r - s, 0), "#000") + `<rect x="${x - 1}" y="-1" width="${s + 2 + Math.max(r - s, 0)}" height="${H - s + 1}" fill="#000"/>`; }
  });
  return o + `<rect x="-20" y="-40" width="${LG.W + 40}" height="40" fill="#000"/>`;
}
let LID = 0;
function giantLogo(imgs) {
  const id = "lm" + (++LID), {W, H} = LG;
  const img = `<image class="ph" href="" x="-2" y="-2" width="${W + 4}" height="${H + 4}" preserveAspectRatio="xMidYMid slice" mask="url(#${id})"/>`;
  return `<a href="#/" class="crestlink" aria-label="ODDCDJ home"><img class="crest" src="${R}assets/brand_final/ODDCDJ_symbol_black.svg" alt=""></a><div class="glogo" role="img" aria-label="ODDCDJ" data-imgs='${esc(JSON.stringify(imgs))}'><svg viewBox="-2 -2 ${W + 4} ${H + 4}" preserveAspectRatio="xMidYMid meet"><defs><mask id="${id}" maskUnits="userSpaceOnUse" x="-20" y="-40" width="${W + 40}" height="${H + 80}"><g class="lmg">${logoMask(Array(6).fill(22))}</g></mask></defs><rect class="ink" x="-2" y="-2" width="${W + 4}" height="${H + 4}" fill="#111" mask="url(#${id})"/>${img}${img}</svg></div>`;
}
function animateLogo(root = app, every = 1700) {
  const el = root.querySelector(".glogo"); if (!el) return;
  const mg = el.querySelector(".lmg"), ink = el.querySelector(".ink"), ph = el.querySelectorAll(".ph"), N = 6;
  /* photos inside the letters, crossfading; the black letters fade out under them so no dark edge shows */
  const imgs = JSON.parse(el.dataset.imgs || "[]"); imgs.slice(0, 4).forEach(s => hiLoad(s, () => {}));
  let a = 0, i = 0, hold = false, tok = 0;
  const show = src => { const my = ++tok; hiLoad(src, u => { if (my !== tok) return; a ^= 1; ph[a].setAttribute("href", u); ph[a].classList.add("on"); ph[a ^ 1].classList.remove("on"); el.classList.add("lit"); }); };
  el._show = src => { hold = true; show(src); }; el._release = () => { hold = false; };
  if (imgs.length) { show(imgs[0]); const iv = setInterval(() => { if (!hold) { i = (i + 1) % imgs.length; show(imgs[i]); } }, every); cleanup.push(() => clearInterval(iv)); }
  /* variable weight: each letter's stroke eases to a new random weight */
  let cur = Array(N).fill(22);
  const set = st => { mg.innerHTML = logoMask(st); };
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const T = [
    () => Array(N).fill(rnd(12, 32)),
    () => { const odd = Math.random() < .5; return [...Array(N)].map((_, k) => (k % 2 === 0) === odd ? 10 : 33); },
    () => { const up = Math.random() < .5; return [...Array(N)].map((_, k) => 10 + 23 * (up ? k : N - 1 - k) / (N - 1)); },
    () => [...Array(N)].map(() => pick([10, 14, 22, 28, 34])),
    () => { const t = Math.floor(rnd(0, N)); return [...Array(N)].map((_, k) => k === t ? pick([8, 36]) : 22); },
    () => Array(N).fill(22)];
  let from = cur.slice(), to = cur.slice(), t0 = 0, dur = 1300, delays = Array(N).fill(0), raf = 0, timer = 0;
  let lastF = 0;
  const idle = () => document.hidden || (el.closest(".head") || el).classList.contains("mini");
  const step = now => { if (idle()) { raf = 0; timer = setTimeout(() => { t0 += 400; raf = requestAnimationFrame(step); }, 400); return; }
    if (now - lastF < 33) { raf = requestAnimationFrame(step); return; } lastF = now; let done = true;
    cur = cur.map((_, k) => { const u = Math.min(1, Math.max(0, (now - t0 - delays[k]) / dur)); if (u < 1) done = false; return from[k] + (to[k] - from[k]) * EASE(u); });
    set(cur); if (!done) raf = requestAnimationFrame(step); else timer = setTimeout(next, rnd(900, 1800)); };
  const next = () => { if (!el.isConnected) return; from = cur.slice(); to = pick(T)();
    const order = pick(["sync", "ltr", "rtl", "centre", "random"]), sp = order === "sync" ? 0 : rnd(90, 160);
    delays = [...Array(N)].map((_, k) => order === "ltr" ? k * sp : order === "rtl" ? (N - 1 - k) * sp : order === "centre" ? Math.abs(k - 2.5) * sp : order === "random" ? rnd(0, 4) * sp : 0);
    dur = rnd(1100, 1600); t0 = performance.now(); raf = requestAnimationFrame(step); };
  timer = setTimeout(next, 900);
  cleanup.push(() => { cancelAnimationFrame(raf); clearTimeout(timer); });
}
/* big version of a photo for inside the letters */

/* ---- the logo moves: variable weight (Hanken Grotesk 100–900) and a soft gaussian haze, picked at random,
   with a strong easy-ease. The word is rescaled every frame so it always fills the width. ---- */
function bezier(x1, y1, x2, y2) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx, cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const X = t => ((ax * t + bx) * t + cx) * t, Y = t => ((ay * t + by) * t + cy) * t, dX = t => (3 * ax * t + 2 * bx) * t + cx;
  return x => { if (x <= 0) return 0; if (x >= 1) return 1; let t = x;
    for (let i = 0; i < 8; i++) { const d = dX(t); if (Math.abs(d) < 1e-6) break; t -= (X(t) - x) / d; }
    return Y(Math.max(0, Math.min(1, t))); };
}
const PADR = 0.06; /* room after the last letter: the negative tracking otherwise pushes its right edge out */
const EASE = bezier(0.75, 0, 0.25, 1);
const rnd = (a, b) => a + Math.random() * (b - a), pick = l => l[Math.floor(Math.random() * l.length)];
function motion(root = app) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  root.querySelectorAll(".giant").forEach(g => {
    const sc = g.querySelector(".sc"), head = g.closest(".head");
    const layers = [...sc.children].map(s => [...s.children]); const N = layers[0].length; if (!N) return;
    const cur = layers[0].map(() => ({w: 700})); let blur = 0, op = 1, track = 0, tw = null, readable = false, raf = 0;
    const all = f => cur.map((_, i) => f(i));
    const READABLE = [
      () => ({w: all(() => 700), b: 0, o: 1, t: 0}),
      () => { const w = rnd(380, 820); return {w: all(() => w), b: 0, o: 1, t: 0}; },
      () => ({w: all(() => 900), b: 0, o: 1, t: 0}),
      () => ({w: all(() => 100), b: 0, o: 1, t: rnd(0, 0.03)})];
    const EXPRESSIVE = [
      () => { const odd = Math.random() < .5; return {w: all(i => (i % 2 === 0) === odd ? 100 : 900), b: 0, o: 1, t: 0}; },
      () => ({w: all(() => pick([100, 200, 400, 700, 900])), b: 0, o: 1, t: 0}),
      () => { const up = Math.random() < .5; return {w: all(i => 100 + 800 * (up ? i : N - 1 - i) / Math.max(1, N - 1)), b: 0, o: 1, t: 0}; },
      () => { const w = rnd(250, 600); return {w: all(() => w), b: rnd(0.012, 0.028), o: rnd(0.75, 0.9), t: rnd(0, 0.02)}; },
      () => { const s = new Set([Math.floor(rnd(0, N)), Math.floor(rnd(0, N))]); return {w: all(i => s.has(i) ? pick([100, 900]) : 700), b: rnd(0.006, 0.014), o: 1, t: 0}; }];
    function next(now) {
      const s = (readable ? pick(READABLE) : pick(EXPRESSIVE))();
      const order = pick(["sync", "ltr", "rtl", "random", "centre", "ltr", "rtl"]), spread = order === "sync" ? 0 : rnd(.18, .45);
      const delays = all(i => order === "ltr" ? i * spread / Math.max(1, N - 1) : order === "rtl" ? (N - 1 - i) * spread / Math.max(1, N - 1)
        : order === "centre" ? Math.abs(i - (N - 1) / 2) * spread / Math.max(.5, (N - 1) / 2) : order === "random" ? Math.random() * spread : 0);
      tw = {t0: now, dur: rnd(.9, 1.5), hold: readable ? rnd(.9, 1.8) : rnd(.5, 1.2), from: cur.map(c => c.w), to: s.w, delays,
            b0: blur, b1: s.b, o0: op, o1: s.o, t0k: track, t1k: s.t};
      readable = !readable;
    }
    /* letters read their weight from --w0..--wN on .sc: one write per letter per frame, shared by all 3 layers */
    layers.forEach(L => L.forEach((el, i) => { el.style.fontVariationSettings = `"wght" var(--w${i})`; }));
    /* width table: each letter's advance at weights 100..900, measured once per font size.
       The scale is worked out from it, so no layout is read while animating (no stutter, no rounding jumps). */
    let tab = null, tabFs = 0, cw = 0, last = "";
    function measure() {
      const fs = parseFloat(g.style.fontSize) || 100; sc.style.transform = "none"; sc.style.letterSpacing = "";
      const w = layers[0]; tab = w.map(() => []);
      for (let k = 0; k <= 32; k++) { w.forEach((_, i) => sc.style.setProperty(`--w${i}`, 100 + k * 25));
        w.forEach((el, i) => { tab[i][k] = el.getBoundingClientRect().width; }); }
      tabFs = fs; cw = g.clientWidth; last = "";
    }
    const adv = (i, wt) => { const x = (wt - 100) / 25, k = Math.max(0, Math.min(31, Math.floor(x))), f = x - k; return tab[i][k] + (tab[i][k + 1] - tab[i][k]) * f; };
    function draw() {
      const mini = head && head.classList.contains("mini"), fs = parseFloat(g.style.fontSize) || 100;
      /* while the size is still animating (shrinking/growing on scroll) the letters are not at their real size:
         never measure or rescale then, or the scale comes out huge */
      const settling = Math.abs(parseFloat(getComputedStyle(g).fontSize) - (mini ? 46 : fs)) > 0.5;
      if (settling) { sc.style.transform = "none"; last = ""; return; }
      if (!tab || fs !== tabFs || g._remeasure) { g._remeasure = false; if (!mini) measure(); else if (!tab) return; }
      const ws = cur.map(c => c.w.toFixed(1)), bpx = mini ? 0 : blur * fs;
      const key = ws.join() + "|" + bpx.toFixed(1) + "|" + op.toFixed(2) + "|" + track.toFixed(4) + "|" + mini;
      if (key === last) return; last = key;
      ws.forEach((w, i) => sc.style.setProperty(`--w${i}`, w));
      g.style.filter = bpx > .15 ? `blur(${bpx.toFixed(1)}px)` : "none";
      g.style.opacity = mini ? 1 : op.toFixed(2);
      sc.style.letterSpacing = `calc(-0.045em + ${track.toFixed(4)}em)`;
      if (mini) { sc.style.transform = "none"; return; }
      let width = track * fs * N + PADR * fs; cur.forEach((c, i) => { width += adv(i, c.w); });
      const k = cw / width; sc.style.transform = k > 0.6 && k < 1.8 ? `scale(${k.toFixed(5)})` : "none"; if (!(k > 0.6 && k < 1.8)) g._remeasure = true;
    }
    const onRs = () => { g._remeasure = true; }; addEventListener("resize", onRs); cleanup.push(() => removeEventListener("resize", onRs));
    function step(now) {
      if (!tw) next(now);
      const t = (now - tw.t0) / 1000, last = Math.max(...tw.delays);
      cur.forEach((c, i) => { const k = EASE((t - tw.delays[i]) / tw.dur); c.w = tw.from[i] + (tw.to[i] - tw.from[i]) * k; });
      const k = EASE(t / (tw.dur + last));
      blur = tw.b0 + (tw.b1 - tw.b0) * k; op = tw.o0 + (tw.o1 - tw.o0) * k; track = tw.t0k + (tw.t1k - tw.t0k) * k;
      draw();
      if (t > tw.dur + last + tw.hold) next(now);
    }
    const loop = now => { step(now); raf = document.hidden ? 0 : requestAnimationFrame(loop); };
    const start = () => { if (!raf && !document.hidden) { tw = null; raf = requestAnimationFrame(loop); } };
    const vis = () => { if (!document.hidden) start(); };
    document.addEventListener("visibilitychange", vis);
    cleanup.push(() => { cancelAnimationFrame(raf); raf = 0; document.removeEventListener("visibilitychange", vis); });
    start();
  });
}

const HI_C = new Set(); /* faces that have a big strip */
const HI_M = new Map(); /* src -> url that actually loads (big copy, else the normal one) */
function hiLoad(src, cb) { const h = R + hi(src), o = R + src; if (h === o) return cb(o); if (HI_M.has(src)) return cb(HI_M.get(src));
  const i = new Image(); i.onload = () => { HI_M.set(src, h); cb(h); }; i.onerror = () => { HI_M.set(src, o); cb(o); }; i.src = h; }
function hi(s) { const m = /media\/v3\/(p|w)\/(.+?)(\.t)?\.webp$/.exec(s || ""); if (m) return `media/v3/hi/${m[1]}_${m[2]}.webp`;
  const c = /media\/(?:cast|avatar)\/(CDJ-\d+)\.webp$/.exec(s || ""); return c && HI_C.has(c[1]) ? `media/v3/hi/c_${c[1]}.webp` : s; }
/* on scroll: photos fade out, the word shrinks and stays at the top */
let mini = false;
addEventListener("scroll", () => { const h = document.querySelector(".head"); if (!h || h.classList.contains("pin")) return; const y = scrollY;
  if (!mini && y > 160) { mini = true; h.classList.add("mini"); } else if (mini && y < 30) { mini = false; h.classList.remove("mini"); } }, {passive: true});
/* grid: each column nudged down a little so rows don't line up */
const STAG = [0, 46, 14, 64, 28, 6, 52, 20, 38, 10];
function stagger(root = app, from = 0) {
  root.querySelectorAll(".grid.stag").forEach(gr => { const all = gr.children; if (!all.length) return;
    /* column count from the first row only (reading offsetLeft of thousands of tiles stalls the page) */
    const top = all[0].offsetTop; let cols = 0; while (cols < all.length && all[cols].offsetTop === top) cols++; cols = Math.max(1, cols);
    let max = 0; for (let k = from; k < all.length; k++) { const o = STAG[(k % cols) % STAG.length]; all[k].style.transform = `translateY(${o}px)`; max = Math.max(max, o); }
    if (!from) gr.style.paddingBottom = Math.max(...STAG.slice(0, cols)) + "px"; });
}
let _stT = 0; addEventListener("resize", () => { clearTimeout(_stT); _stT = setTimeout(() => stagger(), 200); });
function fit(root = app) { requestAnimationFrame(() => _fit(root)); }
function _fit(root) {
  root.querySelectorAll(".giant").forEach(g => { const w = g.querySelector(".w"), h = g.closest(".head"), m = h && h.classList.contains("mini");
    g.style.transition = "none"; if (m) h.classList.remove("mini");
    const sc = g.querySelector(".sc"); if (sc) { sc.style.transform = "none"; sc.style.letterSpacing = ""; for (let i = 0; i < 40; i++) sc.style.setProperty(`--w${i}`, 700); g._remeasure = true; }
    g.style.fontSize = "100px";
    const k = g.clientWidth / w.scrollWidth; g.style.fontSize = Math.floor(100 * k * .995) + "px";
    if (h && !m) { const sp = h.nextElementSibling; if (sp && sp.classList.contains("headspace")) sp.style.height = h.offsetHeight + "px"; }
    if (m) h.classList.add("mini"); g.offsetWidth; g.style.transition = ""; });
  /* the head is fixed; a spacer of its full height keeps the page from jumping when it shrinks */
  root.querySelectorAll(".head").forEach(h => { let sp = h.nextElementSibling;
    if (!sp || !sp.classList.contains("headspace")) { sp = document.createElement("div"); sp.className = "headspace"; h.after(sp); }
    if (!h.classList.contains("mini")) sp.style.height = h.offsetHeight + "px";
    if (!h._ro) { h._ro = new ResizeObserver(() => { document.documentElement.style.setProperty("--headh", h.offsetHeight + "px");
        if (!h.classList.contains("mini")) sp.style.height = h.offsetHeight + "px"; }); h._ro.observe(h); cleanup.push(() => h._ro.disconnect()); } });
}
addEventListener("resize", () => fit());
function animateGiant(root = app, every = 1700) {
  root.querySelectorAll(".giant").forEach(g => {
    const imgs = JSON.parse(g.dataset.imgs || "[]"); if (!imgs.length) return;
    imgs.slice(0, 4).forEach(s => hiLoad(s, () => {}));
    const fills = g.querySelectorAll(".fill"); let i = 0, a = 0, hold = false, tok = 0;
    const show = src => { const my = ++tok; hiLoad(src, u => { if (my !== tok) return; a ^= 1; fills[a].style.backgroundImage = `url("${u}")`; fills[a].style.backgroundPosition = u !== R + src ? "center 50%" : ""; fills[a].classList.add("on"); fills[a ^ 1].classList.remove("on"); }); };
    g._show = src => { hold = true; show(src); }; g._release = () => { hold = false; };
    show(imgs[0]);
    const iv = setInterval(() => { if (hold) return; i = (i + 1) % imgs.length; show(imgs[i]); }, every);
    cleanup.push(() => clearInterval(iv));
  });
}
function hoverFill(container, giantEl, getSrc) {
  container.addEventListener("mouseover", e => { const a = e.target.closest("[data-src]"); if (a && giantEl._show) giantEl._show(a.dataset.src); });
  container.addEventListener("mouseleave", () => giantEl._release && giantEl._release());
}
function cursorPeek(container) {
  const im = peek.querySelector("img");
  container.addEventListener("mouseover", e => { const a = e.target.closest("[data-src]"); if (!a) return; im.src = R + a.dataset.src; peek.classList.add("on"); });
  container.addEventListener("mouseleave", () => peek.classList.remove("on"));
  const mv = e => { peek.style.left = e.clientX + "px"; peek.style.top = e.clientY + "px"; };
  addEventListener("mousemove", mv); cleanup.push(() => removeEventListener("mousemove", mv));
}

/* ---- INDEX ---- */
/* ---- SIGNAL key visual (v5/kv.js): live WebGL light band ---- */
/* motion lookbook clips (muted loops) */
const VID = {"oddcdj/01_campaign_mid": "media/v/oddcdj_01.mp4", "oddcdj/02_campaign_close": "media/v/oddcdj_02.mp4", "oddcdj/03_campaign_wide": "media/v/oddcdj_03.mp4", "oddcdj/05_campaign_close": "media/v/oddcdj_05.mp4"};
function kvBand(glyph){ return `<section class="kvband"><canvas class="kvc" data-g="${glyph}" aria-label="ODDCDJ key visual"></canvas><div class="kvcap c"><span>ODDCDJ — Signal</span></div></section>`; }
function kvMount(){ if(!window.ODDKV) return; app.querySelectorAll(".kvc").forEach(c => { const k = ODDKV.mount(c, {glyph: c.dataset.g}); cleanup.push(() => k.destroy()); }); }
function index() {
  nav("index");
  const camps = D.works.map(w => ({href: `#/w/${w.id}`, t: `${w.category} — ${w.mood}`, a: (faceById[w.cast[0]] || {}).name || "", b: "ODDCDJ", d: dot(w.date), src: w.images[0].thumb}));
  const stills = D.products.map(p => ({href: `#/b/${p.brand}`, t: `${brandById[p.brand].name} — ${p.label}`, a: p.cast ? (faceById[p.cast] || {}).name : "—", b: brandById[p.brand].name, d: p.date || "", src: p.thumb}));
  /* mixed, not in brand blocks: a seeded shuffle keeps the order stable between visits */
  let seed = 7; const rnd7 = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const rows = [...camps, ...stills].map(r => [rnd7(), r]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  const heroImgs = [...D.works.map(w => w.images[0].src), ...D.products.filter(p => p.cast).map(p => p.src)];
  app.innerHTML = `<div class="head">${giantLogo(heroImgs)}
    <div class="meta c m3"><span></span><span>AI studio for your brands.</span>
    <span><a href="#/faces">Faces [${D.faces.length}]</a> &nbsp; <a href="#sec-c">Campaigns [${camps.length}]</a> &nbsp; <a href="#/clients">Works [${D.brands.length}]</a> &nbsp; <a href="#sec-s">Stills [${stills.length}]</a></span></div></div>
    ${kvBand("loop")}<div class="page"><section class="sec"><div class="sech c"><span>Index [${rows.length}]</span><span class="toggle"><a href="#" data-v="list" class="${view === "list" ? "on" : ""}">List</a><a href="#" data-v="grid" class="${view === "grid" ? "on" : ""}">Grid</a></span></div>
    <div id="ix"></div></section></div>`;
  kvMount();
  const ix = document.getElementById("ix"), g = app.querySelector(".glogo") || app.querySelector(".giant");
  /* endless: the whole index repeats as you near the bottom */
  const BATCH = 96; let pos = 0;
  const chunk = () => { const part = []; for (let k = 0; k < BATCH; k++) part.push(rows[(pos + k) % rows.length]); pos += BATCH; return view === "list"
      ? part.map(r => `<a href="${r.href}" data-src="${r.src}"><span class="t">${esc(r.t)}</span><span>${esc(r.a)}</span><span class="h">${esc(r.b)}</span><span class="h">${r.d}</span></a>`).join("")
      : part.map(r => `<a href="${r.href}" data-src="${r.src}"><img loading="lazy" decoding="async" src="${R + r.src}" alt=""><span>${esc(r.t)}</span></a>`).join(""); };
  let box, reps = 0;
  const more = () => { if (!box || reps >= 400) return; const n = box.children.length; box.insertAdjacentHTML("beforeend", chunk()); reps++; if (view === "grid") stagger(app, n); };
  const draw = () => { ix.innerHTML = view === "list" ? `<div class="rows"></div>` : `<div class="grid stag"></div>`;
    box = ix.firstElementChild; reps = 0; pos = 0; more();
    app.querySelectorAll(".toggle a").forEach(x => x.classList.toggle("on", x.dataset.v === view)); };
  ix.insertAdjacentHTML("afterend", `<div class="sentinel"></div>`);
  const io = new IntersectionObserver(es => { if (!es[0].isIntersecting) return; more();
    const el = es[0].target; io.unobserve(el); requestAnimationFrame(() => io.observe(el)); }, {rootMargin: "1600px 0px"});
  io.observe(ix.nextElementSibling); cleanup.push(() => io.disconnect());
  draw();
  app.querySelector(".toggle").onclick = e => { e.preventDefault(); const t = e.target.closest("a"); if (!t) return; view = t.dataset.v; draw(); };
  fit(); animateGiant(); animateLogo(); motion(); hoverFill(ix, g);
}

/* ---- FACES ---- */
function faces() {
  nav("faces");
  const imgs = D.faces.filter(f => f.featured).map(f => f.photo);
  const cnt = {all: D.faces.length, F: D.faces.filter(f => f.gender === "F").length, M: D.faces.filter(f => f.gender === "M").length, booked: D.faces.filter(f => f.works.length).length};
  app.innerHTML = `<div class="head">${giant("FACES", imgs)}<div class="meta c"><span class="filters" id="fl">
    <a href="#" data-k="all" class="on">All [${cnt.all}]</a><a href="#" data-k="F">Women [${cnt.F}]</a><a href="#" data-k="M">Men [${cnt.M}]</a><a href="#" data-k="booked">Booked [${cnt.booked}]</a></span>
    <span class="toggle"><a href="#" data-v="list" class="on">List</a><a href="#" data-v="grid">Grid</a></span></div></div>
    <div class="page"><div id="fx"></div></div>`;
  let k = "all", v = "list"; const fx = document.getElementById("fx"), g = app.querySelector(".giant");
  /* hover a name: its photo opens large over the other half (names on the left -> photo on the right, and back) */
  const big = document.createElement("div"); big.className = "fbig"; big.innerHTML = `<img alt=""><div class="cap"></div>`; document.body.appendChild(big);
  cleanup.push(() => big.remove());
  const draw = () => { const list = D.faces.filter(f => k === "all" || (k === "booked" ? f.works.length : f.gender === k)).sort((a, b) => a.name.localeCompare(b.name));
    fx.innerHTML = v === "list"
      ? `<div class="names">${list.map(f => `<a href="#/f/${f.id}" data-id="${f.id}" data-src="${f.avatar}">${esc(f.name)}<i>${esc(f.city)}${f.works.length ? " ●" : ""}</i></a>`).join("")}</div>`
      : `<div class="grid stag">${list.map(f => `<a href="#/f/${f.id}" data-src="${f.avatar}"><img loading="lazy" src="${R + f.avatar}" alt=""><span>${esc(f.name)}</span></a>`).join("")}</div>`;
    if (v === "list") list.slice(0, 60).forEach(f => { const i = new Image(); i.src = R + f.photo; });
    stagger(); };
  draw();
  fx.addEventListener("mouseover", e => { const a = e.target.closest(".names a"); if (!a) return; const f = faceById[a.dataset.id]; if (!f) return;
    const r = a.getBoundingClientRect(), left = r.left + r.width / 2 < innerWidth / 2;
    big.classList.toggle("r", left); big.classList.toggle("l", !left);
    big.querySelector("img").src = R + f.photo;
    big.querySelector(".cap").innerHTML = `<b>${esc(f.name)}</b><span>${esc(f.city)}</span><span>${f.height} cm · ${esc(f.hair)} hair · ${esc(f.eyes)} eyes</span><span>${f.works.length ? `Booked [${f.works.length}]` : "Available"}</span>`;
    big.classList.add("on"); });
  fx.addEventListener("mouseout", e => { if (!e.relatedTarget || !e.relatedTarget.closest || !e.relatedTarget.closest(".names a")) big.classList.remove("on"); });
  document.getElementById("fl").onclick = e => { e.preventDefault(); const t = e.target.closest("a"); if (!t) return; k = t.dataset.k; document.querySelectorAll("#fl a").forEach(x => x.classList.toggle("on", x === t)); draw(); };
  app.querySelector(".toggle").onclick = e => { e.preventDefault(); const t = e.target.closest("a"); if (!t) return; v = t.dataset.v; app.querySelectorAll(".toggle a").forEach(x => x.classList.toggle("on", x === t)); draw(); };
  fit(); animateGiant(app, 1300); motion(); hoverFill(fx, g);
  /* FACES opens straight in the compact header + name list (no big hero first) */
  const hd = app.querySelector(".head");
  requestAnimationFrame(() => requestAnimationFrame(() => { if (!hd.isConnected) return;
    hd.querySelectorAll("*").forEach(x => x.style.transition = "none"); hd.style.transition = "none";
    hd.classList.add("mini", "pin"); mini = true;
    const sp = hd.nextElementSibling; if (sp && sp.classList.contains("headspace")) sp.style.height = hd.offsetHeight + "px";
    hd.offsetWidth; requestAnimationFrame(() => { hd.querySelectorAll("*").forEach(x => x.style.transition = ""); hd.style.transition = ""; }); }));
}

/* ---- CLIENTS ---- */
/* newest update first: b.updated, else project date; ties -> later-added first */
const upd = b => String(b.updated || (b.project && b.project.date) || "").replace(/\./g, "-");
function byUpdate(bs) { return bs.map((b, i) => [b, i]).sort((x, y) => upd(y[0]).localeCompare(upd(x[0])) || y[1] - x[1]).map(x => x[0]); }
const CATG = [["Fashion",["Fashion","Tailoring","Knitwear","Denim","Swimwear","Outdoor","Leather goods"]],["Sport",["Running","Sportswear"]],["Jewelry",["Jewelry"]],["Watches",["Watches"]],["Beauty",["Skincare","Makeup","Haircare","Body care"]],["Fragrance",["Fragrance","Home fragrance","Fragrance & body"]],["Audio",["Audio"]],["Eyewear",["Eyewear"]],["Lifestyle",["Lifestyle","Ceramics","Tea"]]];
const catOf = b => { const g = CATG.find(x => x[1].includes(b.category)); return g ? g[0] : "Lifestyle"; };
let WCAT = "all";
function clients() {
  nav("clients");
  const imgs = D.products.map(p => p.src);
  const cnt = {}; D.brands.forEach(b => { const k = catOf(b); cnt[k] = (cnt[k] || 0) + 1; });
  const cats = CATG.map(x => x[0]).filter(k => cnt[k]);
  if (WCAT !== "all" && !cnt[WCAT]) WCAT = "all";
  app.innerHTML = `<div class="head">${giant("WORKS", imgs)}<div class="meta c"><span class="filters" id="wf"><a href="#" data-k="all">All [${D.brands.length}]</a>${cats.map(k => `<a href="#" data-k="${k}">${k} [${cnt[k]}]</a>`).join("")}</span><span id="wn"></span></div></div>
    <div class="page"><div id="cl"></div></div>`;
  const cl = document.getElementById("cl"), wf = document.getElementById("wf");
  const draw = () => {
    wf.querySelectorAll("a").forEach(a => a.classList.toggle("on", a.dataset.k === WCAT));
    const bs = byUpdate(D.brands).filter(b => WCAT === "all" || catOf(b) === WCAT);
    document.getElementById("wn").textContent = `Works [${bs.length}]`;
    cl.innerHTML = bs.map(b => { const ps = D.products.filter(p => p.brand === b.id);
      return `<section class="sec"><div class="sech c"><a href="#/b/${b.id}">${esc(b.name)} — ${esc(b.category)}</a><span>${b.project ? `“${esc(b.project.title)}” ${esc(b.project.season)} · Ph. ${esc(b.project.photographer)}` : ""}</span><span>[${ps.length}]</span></div>
      <div class="grid">${ps.map(p => `<a href="#/b/${b.id}" data-src="${p.src}"><img loading="lazy" src="${R + p.thumb}" alt=""><span>${esc(p.label)}</span></a>`).join("")}</div></section>`; }).join("");
  };
  wf.addEventListener("click", e => { const a = e.target.closest("a[data-k]"); if (!a) return; e.preventDefault(); WCAT = a.dataset.k; draw();
    const h = app.querySelector(".head"); const top = h ? h.offsetTop + h.offsetHeight - 120 : 0; if (scrollY > top) scrollTo({ top: Math.max(0, top), behavior: "smooth" }); });
  draw();
  fit(); animateGiant(); motion(); hoverFill(cl, app.querySelector(".giant"));
}

/* ---- CAMPAIGN ---- */
function work(id) {
  nav("index"); const w = D.works.find(x => x.id === id); if (!w) return index(); const f = faceById[w.cast[0]] || {};
  const [first, ...rest] = w.images;
  app.innerHTML = `<a class="back" href="#/">← ODDCDJ</a>
    <div class="hero dots"><img src="${R + first.src}" alt=""><div class="cap c"><span>${esc(w.category)} — ${esc(w.mood)}</span><span>${dot(w.date)}</span></div></div>
    <div class="info"><div><b>Campaign</b>${esc(w.category)} — ${esc(w.mood)}</div><div><b>Cast</b><a href="#/f/${f.id}">${esc(f.name)}</a></div><div><b>Client</b>ODDCDJ</div><div><b>Frames</b>${w.images.length}</div></div>
    ${rest.length ? `<div class="frames">${rest.map((im, i) => `<img class="${rest.length % 2 && i === rest.length - 1 ? "wide" : ""}" src="${R + im.src}" alt="">`).join("")}</div>` : ""}
    <details class="proc"><summary>Process</summary><p>${esc(first.model)}${first.where ? " · " + esc(first.where) : ""}. Casting photo used as the face reference.<br><br>${esc(first.prompt)}</p></details>
    <div style="height:90px"></div>`;
  zoomable();
}

/* ---- BRAND ---- */
function brand(id) {
  nav("clients"); const b = brandById[id]; if (!b) return clients();
  const ps = D.products.filter(p => p.brand === id), casts = [...new Set(ps.flatMap(p => [p.cast, p.cast2]).filter(Boolean))].map(c => faceById[c]).filter(Boolean);
  const pr = b.project || {}, lay = pr.layout || "pair";
  /* campaign frames first, then stills: reads like a shoot, not a product list */
  const order = [...ps.filter(p => p.kind === "campaign"), ...ps.filter(p => p.kind !== "campaign")];
  app.innerHTML = `<div class="head${b.spec ? " nogiant" : ""}">${b.spec ? "" : giant(b.name.toUpperCase(), ps.map(p => p.src))}<div class="meta c"><span>${esc(b.category)} — ${esc(b.tone)}</span><span>Cast: ${casts.map(c => `<a href="#/f/${c.id}">${esc(c.name)}</a>`).join(", ") || "—"}</span><span>${b.spec ? `Spec — not affiliated with ${esc(b.name)}` : "Original concept"}</span></div></div>
    ${b.id === "oddcdj" ? kvBand("symbol") : ""}<div class="page"><div class="credits">
      <div><b>Project</b><span>“${esc(pr.title || "")}” ${esc(pr.season || "")}</span></div>
      <div><b>Photography</b><span>${esc(pr.photographer || "")}</span></div>
      <div><b>Camera</b><span>${esc(pr.camera || "")}</span></div>
      <div><b>Light</b><span>${esc(pr.light || "")}</span></div>
      <div><b>Casting</b><span>ODDCDJ</span></div>
      <div><b>Date</b><span>${esc(pr.date || "")}</span></div></div>
    <div class="lay lay-${lay}">${order.map((p, i) => `<figure class="${p.kind === "campaign" ? "c" : "s"} n${i}">${VID[p.brand + "/" + p.key] ? `<video src="${R + VID[p.brand + "/" + p.key]}" poster="${R + p.src}" autoplay muted loop playsinline preload="metadata" aria-label="${esc(p.label)}"></video>` : `<img src="${R + p.src}" alt="${esc(p.label)}">`}<figcaption>${String(i + 1).padStart(2, "0")} ${esc(p.label)}</figcaption></figure>`).join("")}</div></div>`;
  fit(); animateGiant(app, 1500); motion(); zoomable(); kvMount();
}

/* ---- FACE ---- */
function face(id) {
  nav("faces"); const f = faceById[id]; if (!f) return faces();
  const booked = [...D.works.filter(w => w.cast.includes(id)).map(w => ({href: `#/w/${w.id}`, t: `${w.category} — ${w.mood}`, src: w.images[0].thumb})),
    ...D.products.filter(p => p.cast === id || p.cast2 === id).map(p => ({href: `#/b/${p.brand}`, t: `${brandById[p.brand].name} — ${p.label}`, src: p.thumb}))];
  const first = f.name.split(" ")[0].toUpperCase();
  app.innerHTML = `<div class="head">${giant(first, [f.photo, ...booked.map(x => x.src)])}<div class="meta c m3"><span>${esc(f.name)}</span><span>${esc(f.city)}</span><span><a href="#/faces">← Faces</a></span></div></div>
    <div class="page"><div class="facewrap"><div class="ph"><img src="${R + f.photo}" alt=""></div>
    <div><div class="kv"><b>Name</b><span>${esc(f.name)}</span><b>Height</b><span>${f.height} cm</span><b>Hair</b><span>${esc(f.hair)}</span><b>Eyes</b><span>${esc(f.eyes)}</span>
      <b>Build</b><span>${esc(f.build)}</span><b>Based</b><span>${esc(f.city)}</span><b>Age</b><span>${f.age}</span><b>Best for</b><span>${f.best_for.map(esc).join(", ")}</span></div>
      <p style="font-size:15px;line-height:1.45;margin:16px 0">${esc(f.bio)}</p>
      <div class="sech c" style="margin-top:20px"><span>Booked [${booked.length}]</span><a href="#/brief?face=${f.id}">Cast this face →</a></div>
      ${booked.length ? `<div class="grid">${booked.map(x => `<a href="${x.href}" data-src="${x.src}"><img src="${R + x.src}" alt=""><span>${esc(x.t)}</span></a>`).join("")}</div>` : `<p class="c" style="color:var(--mute)">Available</p>`}</div></div></div>`;
  fit(); animateGiant(app, 1400); motion();
}

/* ---- BRIEF ---- */
function brief() {
  nav("brief"); const q = new URLSearchParams(location.hash.split("?")[1] || ""), pf = faceById[q.get("face") || ""];
  app.innerHTML = `<div class="head">${giant("BRIEF", D.works.slice(0, 8).map(w => w.images[0].src))}<div class="meta c"><span>Send the brand. We send back faces.</span><span>Shortlist in a day</span></div></div>
    <div class="page"><form class="bf" id="bf">
      <label><b>Brand</b><input name="brand" required></label><label><b>Category</b><select name="cat"><option>Skincare</option><option>Fragrance</option><option>Eyewear</option><option>Fashion</option><option>Sound</option><option>Running</option><option>Jewelry</option><option>Home</option><option>Other</option></select></label>
      <label class="full"><b>Website</b><input name="url" placeholder="https://"></label>
      <label><b>Face</b><input name="face" value="${esc(pf ? pf.name : "")}" placeholder="Any"></label><label><b>Deliver</b><select name="del"><option>Campaign + stills</option><option>Campaign</option><option>Stills</option></select></label>
      <div class="bh full"><span>Models</span><i id="bm">—</i></div>
      <div class="lab"><b>How many models</b><span class="step"><button type="button" data-d="-1">−</button><input name="n" type="number" min="1" max="12" value="1"><button type="button" data-d="1">+</button></span></div>
      <label><b>Gender</b><select name="g"><option value="">Any</option><option value="F">Women</option><option value="M">Men</option><option value="X">Mixed</option></select></label>
      <label class="mix"><b>Women</b><input name="nf" type="number" min="0" max="12" value="1"></label><label class="mix"><b>Men</b><input name="nm" type="number" min="0" max="12" value="1"></label>
      <label><b>Age</b><select name="age"><option value="">Any</option><option value="18-24">18–24</option><option value="25-34">25–34</option><option value="35-44">35–44</option><option value="45-99">45+</option></select></label>
      <label><b>Build</b><select name="build"><option value="">Any</option><option>Slim</option><option>Athletic</option><option>Tall, lean</option><option>Muscular</option><option>Average</option><option>Plus-size</option></select></label>
      <div class="full chips" data-n="look"><b>Look</b><span><a>Classic beauty</a><a>Character</a><a>Everyday</a><a>Edgy</a></span></div>
      <div class="full chips" data-n="eth"><b>Background</b><span><a>East Asian</a><a>Southeast Asian</a><a>South Asian</a><a>Black</a><a>White</a><a>Latin</a><a>Middle Eastern</a><a>Pacific</a></span></div>
      <label><b>Hair</b><select name="hair"><option>Any</option><option>Short</option><option>Long</option><option>Shaved</option><option>Coloured</option></select></label>
      <label><b>Tattoos / piercings</b><select name="tat"><option>OK</option><option>None</option><option>Wanted</option></select></label>
      <label><b>Images per model</b><select name="per"><option>4</option><option selected>8</option><option>12</option><option>20</option></select></label>
      <label><b>Usage</b><select name="use"><option>Social</option><option>Web + social</option><option>Print</option><option>Out-of-home</option><option>All media</option></select></label>
      <label class="full"><b>Notes</b><textarea name="notes" rows="3"></textarea></label>
      <button type="submit">Send →</button></form><p class="c" id="ok" style="margin-top:14px;color:var(--mute)">Demo form. Nothing is sent.</p></div>`;
  const bf = document.getElementById("bf"), bm = document.getElementById("bm");
  const sync = () => { const g = bf.g.value, n = Math.max(1, Math.min(12, +bf.n.value || 1)); bf.n.value = n;
    bf.querySelectorAll(".mix").forEach(x => x.style.display = g === "X" ? "" : "none");
    if (g === "X") { const t = (+bf.nf.value || 0) + (+bf.nm.value || 0); if (t !== n) bf.n.value = Math.max(1, t); }
    const [a0, a1] = (bf.age.value || "0-999").split("-").map(Number);
    const m = D.faces.filter(f => (!g || g === "X" || f.gender === g) && f.age >= a0 && f.age <= a1 && (!bf.build.value || f.build === bf.build.value)).length;
    bm.textContent = `${bf.n.value} model${bf.n.value > 1 ? "s" : ""} · ${bf.n.value * +bf.per.value} images · ${m} faces on the roster match`; };
  bf.querySelectorAll(".step button").forEach(b => b.onclick = () => { const d = +b.dataset.d; if (bf.g.value === "X") { const w = +bf.nf.value || 0, m = +bf.nm.value || 0; if (d > 0) (w <= m ? bf.nf : bf.nm).value = (w <= m ? w : m) + 1; else if (w + m > 1) (w >= m ? bf.nf : bf.nm).value = (w >= m ? w : m) - 1; } else bf.n.value = (+bf.n.value || 1) + d; sync(); });
  bf.querySelectorAll(".chips a").forEach(a => a.onclick = () => a.classList.toggle("on"));
  bf.addEventListener("input", sync); bf.addEventListener("change", sync); sync();
  document.getElementById("bf").onsubmit = e => { e.preventDefault(); document.getElementById("ok").textContent = `Received — ${e.target.brand.value}. (Demo, nothing was sent.)`; document.getElementById("ok").style.color = "#000"; e.target.reset(); };
  fit(); animateGiant(); motion();
}

function zoomable() { app.querySelectorAll(".frames img, .hero img, .lay img").forEach(im => im.onclick = () => {
  const lb = document.createElement("div"); lb.className = "lb"; lb.innerHTML = `<img src="${im.src}" alt="">`; lb.onclick = () => lb.remove(); document.body.appendChild(lb); }); }
if (document.fonts) { document.fonts.load('800 100px HK').then(() => fit()); document.fonts.addEventListener && document.fonts.addEventListener("loadingdone", () => fit()); }
setTimeout(() => fit(), 600);
})();
