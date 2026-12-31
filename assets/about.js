/* About (about.html). English copy, no contact.
   Top: the ODDCDJ wordmark set in Hanken Grotesk (variable 100–900), sitting right under the menu and always
   exactly as wide as the page margins. It moves between states at random — heavy, hairline, each letter on its
   own weight, a soft gaussian haze — with a strong easy-ease, and never fades out of sight. */
(function () {
  "use strict";
  const C = window.CDJ, esc = C.esc;
  const ui = C.shell("about");
  const WORD = "ODDCDJ";
  const QA = [
    ["What is ODDCDJ?", "A casting studio. We cast AI-generated models for brands and make campaigns, editorials and product images with them."],
    ["Are the models real people?", "No. Every model is a virtual person created with AI. None is based on a real person, and any resemblance is unintended."],
    ["Can we keep working with the same model?", "Yes. Each model has a single casting photo that every shoot starts from, so the face stays the same across shoots and seasons."],
    ["What kind of brands is this for?", "Most brands where people and product appear together: fashion, beauty, fragrance, eyewear, jewelry, sport and audio."],
    ["Can you use our product and logo?", "Yes. Send us product shots and your logo files and we place them on the product in the picture. Every product on this site carries ODDCDJ for the same reason."],
    ["How does a project run?", "We start from your brand and product, then propose models and a mood. Once the direction is set, we shoot a full set in one go, from wide to close-up and detail, and choose the frames together."],
    ["Do you make video?", "We work mainly in stills for now. Video is in preparation."],
    ["How can we use the results?", "Usage and term are agreed per project."],
  ];
  ui.body.innerHTML = `<section class="mark-hero" aria-label="ODDCDJ">
  <h1 class="vh">ODDCDJ</h1>
  <div class="mark-word" aria-hidden="true">${[...WORD].map((ch) => `<span>${esc(ch)}</span>`).join("")}</div>
</section>
<p class="oneliner">A model casting studio for brands.</p>
<div class="text">
  <p class="lead">We choose the right model for a brand from our own roster of virtual models, then make campaigns, editorials and product images with them.</p>
  <h2>Questions</h2>
  <div class="qa">${QA.map(([q, a]) => `
    <details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}
  </div>
</div>`;

  // accordion: one answer open at a time
  const items = [...ui.body.querySelectorAll(".qa details")];
  items.forEach((d) => d.addEventListener("toggle", () => { if (d.open) items.forEach((o) => { if (o !== d) o.open = false; }); }));

  const hero = ui.body.querySelector(".mark-hero");
  const word = hero.querySelector(".mark-word");
  const spans = [...word.children];
  const N = spans.length;

  // ---------- easing: a strong "easy ease" (After Effects-style, ~75% influence) ----------
  function bezier(x1, y1, x2, y2) {
    const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
    const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
    const X = (t) => ((ax * t + bx) * t + cx) * t, Y = (t) => ((ay * t + by) * t + cy) * t;
    const dX = (t) => (3 * ax * t + 2 * bx) * t + cx;
    return (x) => {
      if (x <= 0) return 0; if (x >= 1) return 1;
      let t = x;
      for (let i = 0; i < 8; i++) { const d = dX(t); if (Math.abs(d) < 1e-6) break; t -= (X(t) - x) / d; }
      t = Math.max(0, Math.min(1, t));
      return Y(t);
    };
  }
  const ease = bezier(0.75, 0, 0.25, 1);
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = (list) => list[Math.floor(Math.random() * list.length)];

  // ---------- state: per letter weight / blur (fraction of font size) / opacity; tracking for the word ----------
  const cur = spans.map(() => ({ w: 700, b: 0, o: 1 }));
  let track = 0;
  let fs = 200;
  let tween = null;

  // The word is always scaled to exactly the width between the page margins: as the weight changes, the
  // letters get taller or squatter instead of wider or narrower.
  function draw() {
    spans.forEach((s, i) => {
      const c = cur[i];
      s.style.fontVariationSettings = `"wght" ${c.w.toFixed(1)}`;
      s.style.opacity = c.o.toFixed(3);
      const px = c.b * fs;
      s.style.filter = px > 0.15 ? `blur(${px.toFixed(2)}px)` : "none";
    });
    word.style.letterSpacing = track.toFixed(4) + "em";
    word.style.marginRight = (-track).toFixed(4) + "em";
    const natural = word.offsetWidth - (-track * fs); // width without the end compensation
    const k = natural > 0 ? hero.clientWidth / natural : 1;
    word.style.transform = `scale(${k.toFixed(4)})`;
  }

  // ---------- states (nothing ever fades away: opacity stays at 0.6 or more, blur stays soft) ----------
  const all = (f) => spans.map((_, i) => f(i));
  const READABLE = [
    () => ({ to: all(() => ({ w: 700, b: 0, o: 1 })), track: 0 }),
    () => { const w = rnd(380, 820); return { to: all(() => ({ w, b: 0, o: 1 })), track: 0 }; },
    () => ({ to: all(() => ({ w: 900, b: 0, o: 1 })), track: 0 }),
    () => ({ to: all(() => ({ w: 100, b: 0, o: 1 })), track: rnd(0, 0.03) }),
  ];
  const EXPRESSIVE = [
    // thin / heavy, letter by letter
    () => { const odd = Math.random() < 0.5; return { to: all((i) => ({ w: (i % 2 === 0) === odd ? 100 : 900, b: 0, o: 1 })), track: 0 }; },
    // every letter its own weight
    () => ({ to: all(() => ({ w: pick([100, 200, 400, 700, 900]), b: 0, o: 1 })), track: 0 }),
    // a ramp from hairline to heavy (or back)
    () => { const up = Math.random() < 0.5; return { to: all((i) => ({ w: 100 + 800 * (up ? i : N - 1 - i) / (N - 1), b: 0, o: 1 })), track: 0 }; },
    // soft gaussian haze, still readable
    () => { const w = rnd(250, 600); return { to: all(() => ({ w, b: rnd(0.025, 0.05), o: rnd(0.65, 0.85) })), track: rnd(0, 0.02) }; },
    // one or two letters slip out of focus
    () => { const odd = new Set([Math.floor(rnd(0, N)), Math.floor(rnd(0, N))]);
      return { to: all((i) => (odd.has(i) ? { w: pick([100, 900]), b: rnd(0.03, 0.06), o: rnd(0.6, 0.8) } : { w: 700, b: 0, o: 1 })), track: 0 }; },
  ];

  let readableNext = false;
  function next(now) {
    const s = (readableNext ? pick(READABLE) : pick(EXPRESSIVE))();
    const order = pick(["sync", "ltr", "rtl", "random", "centre", "ltr", "rtl"]);
    const spread = order === "sync" ? 0 : rnd(0.18, 0.45);
    const delays = all((i) => {
      if (order === "ltr") return i * spread / (N - 1);
      if (order === "rtl") return (N - 1 - i) * spread / (N - 1);
      if (order === "centre") return Math.abs(i - (N - 1) / 2) * spread / ((N - 1) / 2);
      if (order === "random") return Math.random() * spread;
      return 0;
    });
    tween = {
      t0: now, dur: rnd(0.9, 1.5), hold: readableNext ? rnd(0.9, 1.8) : rnd(0.5, 1.2),
      from: cur.map((c) => ({ ...c })), to: s.to, delays, trackFrom: track, trackTo: s.track,
    };
    readableNext = !readableNext;
  }

  function step(now) {
    if (!tween) next(now);
    const t = (now - tween.t0) / 1000, last = Math.max(...tween.delays);
    cur.forEach((c, i) => {
      const k = ease((t - tween.delays[i]) / tween.dur);
      const a = tween.from[i], z = tween.to[i];
      c.w = a.w + (z.w - a.w) * k; c.b = a.b + (z.b - a.b) * k; c.o = a.o + (z.o - a.o) * k;
    });
    track = tween.trackFrom + (tween.trackTo - tween.trackFrom) * ease(t / (tween.dur + last));
    draw();
    if (t > tween.dur + last + tween.hold) next(now);
  }

  // ---------- base size: the mark at 700 fills the width between the margins ----------
  function fit() {
    const keep = spans.map((s) => s.style.cssText);
    spans.forEach((s) => { s.style.cssText = 'font-variation-settings:"wght" 700'; });
    word.style.transform = "none"; word.style.letterSpacing = "0em"; word.style.marginRight = "0em"; word.style.fontSize = "200px";
    const w = word.offsetWidth || 1;
    fs = 200 * hero.clientWidth / w;
    word.style.fontSize = fs.toFixed(2) + "px";
    hero.style.height = (fs * 0.74).toFixed(1) + "px"; // about the cap height; taller letters spill into the margin below
    spans.forEach((s, i) => { s.style.cssText = keep[i]; });
    draw();
  }

  // ---------- run only while it can be seen ----------
  let visible = true, raf = 0;
  const loop = (now) => { step(now); raf = visible && !document.hidden ? requestAnimationFrame(loop) : 0; };
  // after a pause, carry on from where the letters are rather than jumping to the end of an old move
  const start = () => { if (!raf && visible && !document.hidden) { tween = null; raf = requestAnimationFrame(loop); } };
  document.fonts.load('700 100px "Hanken Grotesk ODD"').catch(() => {}).then(() => document.fonts.ready).then(() => {
    fit();
    addEventListener("resize", fit);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); }).observe(hero);
    document.addEventListener("visibilitychange", () => { if (!document.hidden) start(); });
    start();
  });
})();
