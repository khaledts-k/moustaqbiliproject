/**
 * moustaqbili | مستقبلي
 * Three helpers that work on every page, plus the Fix! page (fix.html).
 *
 * 1. Hold to explain (the "spotlight"): press and hold anything for 3 seconds. A ring fills
 *    around the pointer; then the page dims, the thing lights up and a card says what it is
 *    (its tour text if it has one, the part of the site it belongs to, and what kind of thing
 *    it is: a phone number, a link, a "Not confirmed" label...).
 *    An element can carry its own explanation: data-explain="<i18n key>".
 * 2. The phone cursor: phones have no mouse, so the arrow button in the bottom corner puts an
 *    arrow on the screen. Drag it onto anything and hold still for 3 seconds.
 * 3. The red lasso: the lasso button in the bottom corner. Draw a loop around anything
 *    confusing and send it (with a note, if you like) to the Fix! page, where other students
 *    agree (thumbs up) or disagree (thumbs down). Saved by the backend (/api/fix, see
 *    backend/main.py); without the backend it is kept in this browser only.
 *
 * The Tailor page tutorials (initTailorPage in app.js) use window.MQSpot to try these out.
 * Loaded on every page after i18n.js and app.js (it uses t(), isArabic(), L()).
 * Text: hs_*, lasso_*, fix_* and tut_* keys in i18n.js. Styles: "Hold to explain" in styles.css.
 */
(function () {
  const HOLD_MS = 3000;     // how long to hold
  const RING_DELAY = 250;   // the ring only appears once it is clearly a hold, not a click
  const MOVE_LIMIT = 10;    // moving further than this (pixels) cancels the hold
  const FIX_LOCAL_KEY = "moustaqbili_fix_local";  // reports kept here when the backend is not reachable
  const FIX_VOTES_KEY = "moustaqbili_fix_votes";  // this browser's votes on those
  const SKIP = ".hs-ui, #tour, .tour-offer, .onb";

  const page = () => location.pathname.split("/").pop() || "index.html";
  const tt = key => (typeof t === "function" ? t(key) : key);
  const ar = () => typeof isArabic === "function" && isArabic();
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const squash = s => String(s || "").replace(/\s+/g, " ").trim();
  const cut = (s, n) => (s.length > n ? s.slice(0, n - 1).trimEnd() + "…" : s);
  const isTouchScreen = () => matchMedia("(hover: none), (pointer: coarse)").matches;
  const reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fill = (str, vars) => Object.keys(vars).reduce((s, k) => s.split(`{${k}}`).join(vars[k]), str);

  // =========================================================================
  // Which element the student means, and what to say about it
  // =========================================================================
  const MEANINGFUL = "[data-explain], a, button, input, select, textarea, label, summary, img, .flag, h1, h2, h3, h4, h5, p, li, dt, dd, td, th, figcaption, blockquote, .fy-card, .onb-opt";

  function meaningful(el) {
    if (!el || el.nodeType !== 1 || el.closest(SKIP)) return null;
    const hit = el.closest(MEANINGFUL);
    if (hit) return hit;
    // A box of its own (a card, a chip): the nearest one with some text in it
    for (let cur = el; cur && cur !== document.body; cur = cur.parentElement) {
      const r = cur.getBoundingClientRect();
      if (r.width > 8 && r.height > 8 && squash(cur.textContent)) return cur;
    }
    return null;
  }

  function labelOf(el) {
    let text = el.getAttribute("aria-label") || el.getAttribute("alt") || "";
    if (!text && el.matches("input, select, textarea")) {
      const lab = el.id && document.querySelector(`label[for="${CSS.escape(el.id)}"]`);
      text = (lab && lab.textContent) || el.placeholder || el.title || "";
    }
    if (!text) text = el.innerText || el.textContent || el.title || "";
    return cut(squash(text), 90);
  }

  // The part of the page it sits in: the nearest box with an id and a heading
  function sectionOf(el) {
    for (let cur = el; cur && cur !== document.body; cur = cur.parentElement) {
      if (!cur.id || /^(psb|psh)-/.test(cur.id) || cur.id === "site-header" || cur.id === "site-footer") continue;
      const head = cur.querySelector("h2, h3, summary");
      if (head && head !== el && !el.contains(head)) return { id: cur.id, title: cut(squash(head.textContent), 80) };
    }
    return null;
  }

  function pageTitle() {
    const h1 = document.querySelector("main h1");
    return cut(squash(h1 ? h1.textContent : document.title.split("|")[0]), 60);
  }

  // The Tailor-page pick a section belongs to (tailor-data.js)
  function pickOf(sectionId) {
    for (const f of window.TAILOR_FEATURES || []) {
      for (const s of f.subs) {
        const [p, hash] = s.url.split("#");
        if ((p || "index.html") !== page()) continue;
        if (sectionId && (hash === sectionId || (s.ids || []).includes(sectionId))) return { f, s };
      }
    }
    return null;
  }

  // A spotlight-tour step (tour.js) whose feature holds this element: the smallest one wins
  function tourStepOf(el) {
    if (typeof TOURS === "undefined" || !TOURS[page()]) return null;
    let best = null, bestArea = Infinity;
    TOURS[page()].forEach(part => part.steps.forEach(step => {
      let target = null;
      try { target = step.target && el.closest(step.target); } catch (e) { target = null; }
      if (!target) return;
      const r = target.getBoundingClientRect();
      if (r.width * r.height < bestArea) { best = step; bestArea = r.width * r.height; }
    }));
    return best;
  }

  // One short line about what kind of thing it is
  function kindOf(el) {
    const a = el.closest("a[href]");
    if (el.closest(".flag-unconfirmed")) return { kind: "flag", line: tt("hs_kind_flag_unconfirmed") };
    if (el.closest(".flag-unverified")) return { kind: "flag", line: tt("hs_kind_flag_unverified") };
    if (a) {
      const href = a.getAttribute("href") || "";
      if (href.startsWith("tel:")) return { kind: "phone", line: tt("hs_kind_phone") };
      if (href.startsWith("mailto:")) return { kind: "email", line: tt("hs_kind_email") };
      let url = null;
      try { url = new URL(href, location.href); } catch (e) { url = null; }
      if (url && url.host && url.host !== location.host) return { kind: "link", line: fill(tt("hs_kind_link_out"), { host: url.host.replace(/^www\./, "") }) };
      return { kind: "link", line: tt("hs_kind_link_in") };
    }
    if (el.closest("button, [role=button]")) return { kind: "button", line: tt("hs_kind_button") };
    if (el.closest("summary")) return { kind: "fold", line: tt("hs_kind_fold") };
    if (el.matches("input, select, textarea, label")) return { kind: "field", line: tt("hs_kind_field") };
    if (el.matches("h1")) return { kind: "heading", line: tt("hs_kind_title") };
    if (el.matches("h2, h3, h4, h5")) return { kind: "heading", line: tt("hs_kind_heading") };
    if (el.matches("img, svg")) return { kind: "picture", line: tt("hs_kind_picture") };
    if (el.closest("header")) return { kind: "bar", line: tt("hs_kind_header") };
    if (el.closest("footer")) return { kind: "bar", line: tt("hs_kind_footer") };
    if (el.closest("#page-sidebar")) return { kind: "panel", line: tt("hs_kind_panel") };
    return { kind: "text", line: tt("hs_kind_text") };
  }

  // The first sentence only, and never long: the card is a quick answer, not a page
  const firstSentence = str => cut(squash(str).split(/(?<=[.!?؟])\s/)[0], 110);
  const SPECIFIC = ["flag", "phone", "email", "link", "field", "fold", "button"];

  // Short by design: a title (the thing's own words), ONE line saying what it is, and where it sits
  function explainInfo(el) {
    const own = el.closest("[data-explain]");
    const step = tourStepOf(el);
    const section = sectionOf(el);
    const pick = section && pickOf(section.id);
    const kind = kindOf(el);
    const label = labelOf(el);
    let title = cut(label, 48) || tt("hs_untitled");
    let line;
    if (own) line = tt(own.dataset.explain);
    else if (SPECIFIC.includes(kind.kind)) line = kind.line;          // a phone number, a label, a link...
    else if (step) { line = tt(`tour_${step.id}_text`); if (!label) title = tt(`tour_${step.id}_title`); }
    else if (pick) line = L(pick.s, "desc");
    else line = kind.line;
    const sectionTitle = section && section.title !== label ? cut(section.title, 44) : "";
    const where = sectionTitle || pageTitle();
    return { title, line: firstSentence(line), kind, where, section, text: cut(squash(el.innerText || el.textContent || label), 300) };
  }

  // =========================================================================
  // The spotlight itself: dim the page, light up the element, show the card
  // =========================================================================
  let spot = null;

  function explain(el, opts = {}) {
    if (!el || spot) return;
    closeCursorHint();
    const info = explainInfo(el);
    const root = document.createElement("div");
    root.className = "tour hs-ui hs-spot";
    root.innerHTML = `
      <div class="tour-blocker"></div>
      <div class="tour-spot" aria-hidden="true"></div>
      <div class="tour-card hs-card" role="dialog" aria-modal="true" aria-labelledby="hs-title" aria-describedby="hs-body">
        <button type="button" class="tour-close" data-hs-close aria-label="${esc(tt("tour_close"))}"><span aria-hidden="true">&times;</span></button>
        <p class="tour-count">${esc(tt("hs_badge"))}</p>
        <h2 id="hs-title" class="tour-title">${esc(info.title)}</h2>
        ${info.where ? `<p class="hs-where">${esc(info.where)}</p>` : ""}
        <p id="hs-body" class="tour-text">${esc(info.line)}</p>
        <div class="tour-nav">
          ${opts.practice || page() === "tailor.html" ? "" : `<button type="button" class="hs-fix-btn" data-hs-fix>${esc(tt("hs_confusing"))}</button>`}
          <span class="tour-nav-gap"></span>
          <button type="button" class="tour-btn" data-hs-ok>${esc(tt("hs_ok"))}</button>
        </div>
      </div>`;
    document.body.appendChild(root);
    const last = document.activeElement;
    spot = { root, el, last };
    const close = () => closeSpot();
    root.querySelector("[data-hs-close]").addEventListener("click", close);
    root.querySelector("[data-hs-ok]").addEventListener("click", close);
    root.querySelector(".tour-blocker").addEventListener("click", close);
    root.querySelector("[data-hs-fix]")?.addEventListener("click", () => { closeSpot(); reportElement(el); });
    document.addEventListener("keydown", spotKey);
    const r = el.getBoundingClientRect();
    if (getComputedStyle(el).position !== "fixed" && (r.bottom < 0 || r.top > innerHeight)) el.scrollIntoView({ block: "center", behavior: "instant" });
    // Pinned to the element: placed again every frame (scrolling, resizing, a late image), never sliding
    const follow = () => { if (spot && spot.root === root) { placeSpot(); spot.frame = requestAnimationFrame(follow); } };
    follow();
    requestAnimationFrame(() => root.classList.add("is-in"));
    root.querySelector("[data-hs-ok]").focus({ preventScroll: true });
    document.dispatchEvent(new CustomEvent("mq:spotlight", { detail: { el } }));
  }

  function spotKey(e) {
    if (!spot) return;
    if (e.key === "Escape") { e.preventDefault(); closeSpot(); }
    else if (e.key === "Tab") {
      const buttons = [...spot.root.querySelectorAll(".tour-card button")];
      const i = buttons.indexOf(document.activeElement);
      e.preventDefault();
      buttons[(i + (e.shiftKey ? -1 : 1) + buttons.length) % buttons.length].focus();
    }
  }

  function closeSpot() {
    if (!spot) return;
    const { root, last } = spot;
    cancelAnimationFrame(spot.frame);
    spot = null;
    document.removeEventListener("keydown", spotKey);
    root.classList.remove("is-in");
    setTimeout(() => root.remove(), 250);
    last?.focus?.({ preventScroll: true });
  }

  // Light over the element, card below it if it fits, else above (same idea as the tour)
  function placeSpot() {
    if (!spot) return;
    placeCard(spot.root.querySelector(".tour-spot"), spot.root.querySelector(".tour-card"), spot.el.getBoundingClientRect(), spot.el);
  }

  function placeCard(light, card, r, el) {
    const pad = 6, gap = 12, margin = 12;
    const cw = card.offsetWidth, ch = card.offsetHeight;
    let top = r.top - pad, bottom = r.bottom + pad;
    const below = innerHeight - bottom - gap - margin >= ch;
    const above = top - gap - margin >= ch;
    if (!below && !above) { top = Math.max(top, margin); bottom = Math.max(top + 30, Math.min(bottom, innerHeight - ch - gap - margin)); }
    const radius = el ? (parseFloat(getComputedStyle(el).borderTopLeftRadius) || 6) : 6;
    if (light) light.style.cssText = `top:${top}px;left:${r.left - pad}px;width:${r.width + pad * 2}px;height:${bottom - top}px;border-radius:${radius + pad}px`;
    let y = below || !above ? bottom + gap : top - gap - ch;
    let x = r.left + r.width / 2 - cw / 2;
    y = Math.max(margin, Math.min(innerHeight - ch - margin, y));
    x = Math.max(margin, Math.min(innerWidth - cw - margin, x));
    card.style.top = `${y}px`;
    card.style.left = `${x}px`;
  }

  // =========================================================================
  // Holding: the ring that fills for 3 seconds
  // =========================================================================
  let hold = null;
  let swallowClick = false;

  function ringEl() {
    const ring = document.createElement("div");
    ring.className = "hs-ui hs-ring";
    ring.setAttribute("aria-hidden", "true");
    ring.innerHTML = `<svg viewBox="0 0 44 44"><circle class="hs-ring-bg" cx="22" cy="22" r="18"/><circle class="hs-ring-fill" cx="22" cy="22" r="18"/></svg>`;
    return ring;
  }

  // Start a hold on `el` with the ring at (x, y). done() runs after the full 3 seconds
  function startHold(el, x, y, done) {
    cancelHold();
    const ring = ringEl();
    ring.style.left = `${x}px`;
    ring.style.top = `${y}px`;
    const outline = document.createElement("div");
    outline.className = "hs-ui hs-target";
    const h = { el, x, y, ring, outline, timers: [] };
    hold = h;
    h.timers.push(setTimeout(() => {
      if (hold !== h) return;
      document.body.append(ring, outline);
      const r = el.getBoundingClientRect();
      outline.style.cssText = `top:${r.top - 3}px;left:${r.left - 3}px;width:${r.width + 6}px;height:${r.height + 6}px`;
      ring.querySelector(".hs-ring-fill").style.animationDuration = `${HOLD_MS - RING_DELAY}ms`;
      requestAnimationFrame(() => ring.classList.add("is-on"));
    }, RING_DELAY));
    h.timers.push(setTimeout(() => {
      if (hold !== h) return;
      h.done = true;
      removeHoldUi(h);
      hold = null;
      done();
    }, HOLD_MS));
  }

  function removeHoldUi(h) {
    h.timers.forEach(clearTimeout);
    h.ring.remove();
    h.outline.remove();
  }

  function cancelHold() {
    if (!hold) return;
    removeHoldUi(hold);
    hold = null;
  }

  const busy = () => !!(spot || lasso || report || document.body.classList.contains("tour-open"));

  document.addEventListener("pointerdown", e => {
    if (e.button !== 0 || !e.isPrimary || busy()) return;
    // Phones: a finger held still selects text or opens a menu, so they use the arrow
    // (the phone cursor below). The tutorial's practice boxes accept a finger too.
    if (e.pointerType === "touch" && !e.target.closest("[data-hold-test]")) return;
    const el = meaningful(e.target);
    if (!el) return;
    startHold(el, e.clientX, e.clientY, () => {
      swallowClick = true; // the click that ends this hold must not also follow the link / press the button
      setTimeout(() => { swallowClick = false; }, 1500);
      explain(el);
    });
  }, true);
  document.addEventListener("pointermove", e => {
    if (hold && !hold.cursor && Math.hypot(e.clientX - hold.x, e.clientY - hold.y) > MOVE_LIMIT) cancelHold();
  }, true);
  ["pointerup", "pointercancel", "dragstart"].forEach(type => document.addEventListener(type, () => {
    if (hold && !hold.cursor) cancelHold();
  }, true));
  window.addEventListener("scroll", () => { if (hold && !hold.cursor) cancelHold(); }, { passive: true, capture: true });
  window.addEventListener("blur", cancelHold);
  document.addEventListener("click", e => {
    if (!swallowClick) return;
    swallowClick = false;
    e.preventDefault();
    e.stopPropagation();
  }, true);
  // In the practice boxes, a long press must not open the phone's copy / share menu
  document.addEventListener("contextmenu", e => { if (e.target.closest("[data-hold-test]")) e.preventDefault(); });

  // =========================================================================
  // The phone cursor: an arrow to drag onto things (touch screens only)
  // =========================================================================
  let cursor = null;

  const ARROW_SVG = `<svg class="hs-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 2.5l15 9.2-6.6 1.3 3.9 7.4-2.6 1.4-3.9-7.4-4.8 4.6z"/></svg>`;

  function toggleCursor(force) {
    const on = force ?? !cursor;
    if (!on) { stopCursor(); return; }
    if (cursor) return;
    const root = document.createElement("div");
    root.className = "hs-ui hs-cursor";
    root.innerHTML = `${ARROW_SVG}<span class="hs-cursor-handle" aria-hidden="true"></span>`;
    document.body.appendChild(root);
    const box = document.createElement("div");
    box.className = "hs-ui hs-target";
    cursor = { root, box, x: innerWidth / 2, y: innerHeight / 2, el: null, still: null };
    moveCursor(cursor.x, cursor.y);
    const handle = root.querySelector(".hs-cursor-handle");
    let grab = null;
    handle.addEventListener("pointerdown", e => {
      e.preventDefault();
      try { handle.setPointerCapture(e.pointerId); } catch (err) { /* no real pointer (a test) */ }
      grab = { dx: e.clientX - cursor.x, dy: e.clientY - cursor.y };
      cancelHold();
    });
    handle.addEventListener("pointermove", e => {
      if (!grab) return;
      moveCursor(e.clientX - grab.dx, e.clientY - grab.dy);
    });
    const drop = () => { grab = null; };
    handle.addEventListener("pointerup", drop);
    handle.addEventListener("pointercancel", drop);
    cursor.onScroll = () => moveCursor(cursor.x, cursor.y);
    window.addEventListener("scroll", cursor.onScroll, { passive: true });
    document.getElementById("mq-cursor-btn")?.setAttribute("aria-pressed", "true");
    showCursorHint();
  }

  // Put the arrow's tip at (x, y), light the thing under it, and restart the 3-second wait
  function moveCursor(x, y) {
    if (!cursor) return;
    cursor.x = Math.max(4, Math.min(innerWidth - 4, x));
    cursor.y = Math.max(4, Math.min(innerHeight - 4, y));
    cursor.root.style.transform = `translate(${cursor.x}px, ${cursor.y}px)`;
    const under = document.elementFromPoint(cursor.x, cursor.y);
    const el = meaningful(under);
    cursor.el = el;
    if (el) {
      const r = el.getBoundingClientRect();
      cursor.box.style.cssText = `top:${r.top - 3}px;left:${r.left - 3}px;width:${r.width + 6}px;height:${r.height + 6}px`;
      if (!cursor.box.isConnected) document.body.appendChild(cursor.box);
    } else cursor.box.remove();
    cancelHold();
    clearTimeout(cursor.still);
    // Held still for a moment: start the 3-second ring at the tip
    cursor.still = setTimeout(() => {
      if (!cursor || !cursor.el || busy()) return;
      const target = cursor.el;
      startHold(target, cursor.x, cursor.y, () => explain(target));
      if (hold) hold.cursor = true;
    }, 400);
  }

  function stopCursor() {
    if (!cursor) return;
    clearTimeout(cursor.still);
    cancelHold();
    window.removeEventListener("scroll", cursor.onScroll);
    cursor.root.remove();
    cursor.box.remove();
    cursor = null;
    closeCursorHint();
    document.getElementById("mq-cursor-btn")?.setAttribute("aria-pressed", "false");
  }

  let hintEl = null;
  function showCursorHint() {
    closeCursorHint();
    hintEl = toast(tt("hs_cursor_hint"), { stay: 6000 });
  }
  function closeCursorHint() { hintEl?.remove(); hintEl = null; }

  // =========================================================================
  // The red lasso: press and hold on something; a red loop wraps it and keeps growing
  // (to the box around it, then the box around that...) for as long as you hold.
  // Let go and whatever is inside the loop is picked, ready to send to Fix!
  // =========================================================================
  const LASSO_FIRST_MS = 250;  // the first loop appears once it is clearly a hold
  const LASSO_GROW_MS = 900;   // then it grows one size every 0.9 s
  const LASSO_ANIM_MS = 320;   // how long each growth takes
  let lasso = null;
  let report = null;

  // opts.practice: the Tailor tutorial (nothing is sent); opts.onDone(info) after "Send"
  function startLasso(opts = {}) {
    if (lasso || report) return;
    cancelHold();
    stopCursor();
    const root = document.createElement("div");
    root.className = "hs-ui lasso";
    root.innerHTML = `
      <canvas class="lasso-canvas"></canvas>
      <p class="lasso-tip" hidden></p>
      <div class="lasso-bar" role="status">
        <span class="lasso-bar-text">${esc(tt(opts.practice ? "lasso_hint_practice" : "lasso_hint"))}</span>
        <button type="button" class="lasso-bar-btn" data-lasso-cancel>${esc(tt("lasso_cancel"))}</button>
      </div>`;
    document.body.appendChild(root);
    document.documentElement.classList.add("lasso-on");
    const canvas = root.querySelector("canvas");
    const ctx = canvas.getContext("2d");
    const size = () => {
      const dpr = devicePixelRatio || 1;
      canvas.width = innerWidth * dpr;
      canvas.height = innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size();
    lasso = { root, canvas, ctx, opts, size, press: null, frame: 0 };
    window.addEventListener("resize", size);
    root.querySelector("[data-lasso-cancel]").addEventListener("click", () => stopLasso());
    document.addEventListener("keydown", lassoKey);
    canvas.addEventListener("pointerdown", e => {
      if (e.button !== 0) return;
      try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* no real pointer (a test) */ }
      pressAt(e.clientX, e.clientY);
    });
    canvas.addEventListener("pointermove", e => {
      const p = lasso?.press;
      // Slid to something else: start again there
      if (p && Math.hypot(e.clientX - p.x, e.clientY - p.y) > 14) pressAt(e.clientX, e.clientY);
    });
    const end = () => {
      const p = lasso?.press;
      if (!p) return;
      lasso.press = null;
      if (p.level < 0) { drawLoop(null); setLassoText(tt("lasso_hold")); return; } // only a click
      const el = p.chain[p.level];
      const opts2 = lasso.opts;
      stopLasso();
      reportElement(el, opts2);
    };
    canvas.addEventListener("pointerup", end);
    canvas.addEventListener("pointercancel", end);
    root.addEventListener("contextmenu", e => e.preventDefault()); // a long press on a phone must not open the browser menu
    const tick = now => {
      if (!lasso) return;
      lassoFrame(now);
      lasso.frame = requestAnimationFrame(tick);
    };
    lasso.frame = requestAnimationFrame(tick);
    requestAnimationFrame(() => root.classList.add("is-in"));
  }

  function setLassoText(text) { lasso?.root.querySelector(".lasso-bar-text") && (lasso.root.querySelector(".lasso-bar-text").textContent = text); }

  // The things the loop can grow to, from the smallest under the pointer outwards
  function lassoChain(x, y) {
    lasso.root.style.pointerEvents = "none"; // look through the sheet at the page
    const under = document.elementFromPoint(x, y);
    lasso.root.style.pointerEvents = "";
    const first = meaningful(under);
    if (!first) return [];
    const chain = [first];
    for (let cur = first.parentElement; cur && chain.length < 6; cur = cur.parentElement) {
      if (cur === document.body || cur === document.documentElement || cur.matches("main") || cur.closest(SKIP)) break;
      const r = cur.getBoundingClientRect(), last = chain[chain.length - 1].getBoundingClientRect();
      if (r.height > innerHeight * 0.8) break;                                      // stop before it is bigger than the screen
      if (r.width > last.width + 24 || r.height > last.height + 24) chain.push(cur); // only boxes that are really bigger
    }
    return chain;
  }

  function pressAt(x, y) {
    const now = performance.now();
    lasso.press = { x, y, chain: lassoChain(x, y), level: -1, start: now, changed: now, from: null };
    setLassoText(tt(lasso.opts.practice ? "lasso_hint_practice" : "lasso_hint"));
  }

  // The loop around a box: a rounded outline a little bigger than the box
  function loopOf(r) {
    return { cx: r.left + r.width / 2, cy: r.top + r.height / 2, rx: r.width / 2 + 10, ry: r.height / 2 + 10 };
  }

  function lassoFrame(now) {
    const p = lasso.press;
    if (!p || !p.chain.length) { if (!p) return; drawLoop(null); return; }
    // Time for the next size?
    const want = now - p.start < LASSO_FIRST_MS ? -1 : Math.min(p.chain.length - 1, Math.floor((now - p.start - LASSO_FIRST_MS) / LASSO_GROW_MS));
    if (want !== p.level) {
      p.from = p.level < 0 ? { cx: p.x, cy: p.y, rx: 6, ry: 6 } : p.shown;
      p.level = want;
      p.changed = now;
    }
    if (p.level < 0) return;
    const target = loopOf(p.chain[p.level].getBoundingClientRect()); // read every frame: it stays on the box
    const k = reduceMotion() ? 1 : Math.min(1, (now - p.changed) / LASSO_ANIM_MS);
    const ease = 1 - Math.pow(1 - k, 3);
    const mix = (a, b) => a + (b - a) * ease;
    p.shown = p.from ? { cx: mix(p.from.cx, target.cx), cy: mix(p.from.cy, target.cy), rx: mix(p.from.rx, target.rx), ry: mix(p.from.ry, target.ry) } : target;
    drawLoop(p.shown, now, p.level < p.chain.length - 1);
  }

  // Draw the red loop (marching dashes, a light red fill and a short rope tail) and the tip above it
  function drawLoop(o, now = 0, canGrow = false) {
    const { ctx, root } = lasso;
    const tip = root.querySelector(".lasso-tip");
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    if (!o) { tip.hidden = true; return; }
    const rx = Math.max(4, o.rx), ry = Math.max(4, o.ry);
    ctx.beginPath();
    ctx.roundRect(o.cx - rx, o.cy - ry, rx * 2, ry * 2, Math.min(26, rx, ry));
    ctx.fillStyle = "rgba(220, 38, 38, 0.09)";
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = "#dc2626";
    ctx.setLineDash([11, 7]);
    ctx.lineDashOffset = reduceMotion() ? 0 : -now / 35;
    ctx.stroke();
    // The rope: from the bottom corner of the loop, curling away
    const sx = o.cx + rx - Math.min(26, rx, ry) * 0.3, sy = o.cy + ry - Math.min(26, rx, ry) * 0.3;
    ctx.setLineDash([]);
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(sx + 26, sy + 6, sx + 30, sy + 30);
    ctx.stroke();
    tip.hidden = false;
    tip.textContent = tt(canGrow ? "lasso_tip_grow" : "lasso_tip_let_go");
    const tw = tip.offsetWidth;
    const top = o.cy - o.ry - tip.offsetHeight - 8;
    tip.style.left = `${Math.max(8, Math.min(innerWidth - tw - 8, o.cx - tw / 2))}px`;
    tip.style.top = `${top < 60 ? o.cy + o.ry + 10 : top}px`;
  }

  function lassoKey(e) { if (e.key === "Escape" && lasso) { e.preventDefault(); stopLasso(); } }

  function stopLasso() {
    if (!lasso) return;
    cancelAnimationFrame(lasso.frame);
    window.removeEventListener("resize", lasso.size);
    document.removeEventListener("keydown", lassoKey);
    lasso.root.remove();
    lasso = null;
    document.documentElement.classList.remove("lasso-on");
  }

  // A short path that finds the element again later (for "See it on the page")
  function selectorOf(el) {
    const parts = [];
    for (let cur = el; cur && cur.nodeType === 1; cur = cur.parentElement) {
      if (cur === document.body) { parts.unshift("body"); break; }
      if (cur.id && /^[A-Za-z][\w-]*$/.test(cur.id) && !/^(psb|psh)-/.test(cur.id)) { parts.unshift(`#${cur.id}`); break; }
      const tag = cur.tagName.toLowerCase();
      const same = [...(cur.parentElement?.children || [])].filter(c => c.tagName === cur.tagName);
      parts.unshift(same.length > 1 ? `${tag}:nth-of-type(${same.indexOf(cur) + 1})` : tag);
    }
    return parts.join(" > ").slice(0, 300);
  }

  // "Send this to Fix!?": what was picked, a note box, Send / Draw again / Cancel
  function reportElement(el, opts = {}) {
    if (report) return;
    const info = explainInfo(el);
    const root = document.createElement("div");
    root.className = "tour hs-ui hs-spot lasso-report";
    root.innerHTML = `
      <div class="tour-blocker"></div>
      <div class="tour-spot lasso-spot" aria-hidden="true"></div>
      <div class="tour-card hs-card lasso-card" role="dialog" aria-modal="true" aria-labelledby="lasso-title">
        <button type="button" class="tour-close" data-lr-cancel aria-label="${esc(tt("lasso_cancel"))}"><span aria-hidden="true">&times;</span></button>
        <p class="tour-count lasso-count">${esc(tt(opts.practice ? "lasso_practice_badge" : "lasso_badge"))}</p>
        <h2 id="lasso-title" class="tour-title">${esc(tt(opts.practice ? "lasso_title_practice" : "lasso_title"))}</h2>
        <blockquote class="lasso-quote">${esc(cut(info.text || info.title, 90))}</blockquote>
        ${info.where ? `<p class="hs-where">${esc(info.where)}</p>` : ""}
        <label class="lasso-label" for="lasso-note">${esc(tt("lasso_note_label"))}</label>
        <textarea id="lasso-note" class="lasso-note" maxlength="200" rows="2" placeholder="${esc(tt("lasso_note_placeholder"))}"></textarea>
        <div class="tour-nav">
          <button type="button" class="tour-skip" data-lr-again>${esc(tt("lasso_again"))}</button>
          <span class="tour-nav-gap"></span>
          <button type="button" class="tour-btn tour-btn-ghost" data-lr-cancel>${esc(tt("lasso_cancel"))}</button>
          <button type="button" class="tour-btn lasso-send" data-lr-send>${esc(tt(opts.practice ? "lasso_send_practice" : "lasso_send"))}</button>
        </div>
      </div>`;
    document.body.appendChild(root);
    report = { root, el, opts, last: document.activeElement };
    const r = el.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) el.scrollIntoView({ block: "center", behavior: "instant" });
    // Pinned to the element every frame, like the spotlight
    const follow = () => {
      if (!report || report.root !== root) return;
      placeCard(root.querySelector(".tour-spot"), root.querySelector(".tour-card"), el.getBoundingClientRect(), el);
      report.frame = requestAnimationFrame(follow);
    };
    follow();
    document.addEventListener("keydown", reportKey);
    root.querySelectorAll("[data-lr-cancel]").forEach(b => b.addEventListener("click", closeReport));
    root.querySelector("[data-lr-again]").addEventListener("click", () => { closeReport(); startLasso(opts); });
    root.querySelector("[data-lr-send]").addEventListener("click", () => {
      const note = squash(root.querySelector("#lasso-note").value).slice(0, 200);
      const item = {
        page: page(), selector: selectorOf(el), text: info.text || info.title, section: info.section ? info.section.title : "",
        title: pageTitle(), kind: info.kind.kind, note, lang: ar() ? "ar" : "en"
      };
      closeReport();
      if (opts.practice) { opts.onDone?.(item); return; }
      sendFix(item);
    });
    requestAnimationFrame(() => root.classList.add("is-in"));
    root.querySelector("#lasso-note").focus({ preventScroll: true });
  }

  function reportKey(e) { if (e.key === "Escape" && report) { e.preventDefault(); closeReport(); } }

  function closeReport() {
    if (!report) return;
    const { root, last } = report;
    cancelAnimationFrame(report.frame);
    report = null;
    document.removeEventListener("keydown", reportKey);
    root.classList.remove("is-in");
    setTimeout(() => root.remove(), 250);
    last?.focus?.({ preventScroll: true });
  }

  // =========================================================================
  // Saving reports and votes: the backend when it is there, this browser when it is not
  // =========================================================================
  const readLocal = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch (e) { return fallback; } };
  const writeLocal = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* storage blocked */ } };

  async function api(path, body) {
    const res = await fetch(path, body === undefined ? { cache: "no-store" } : {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body)
    });
    const type = res.headers.get("Content-Type") || "";
    if (!res.ok || !type.includes("json")) throw new Error(`no backend (${res.status})`);
    return res.json();
  }

  async function sendFix(item) {
    try {
      const out = await api("/api/fix", item);
      if (!out.ok) throw new Error(out.error || "not saved");
      toast(tt("lasso_sent"), { link: "fix.html", linkText: tt("lasso_see_fix") });
    } catch (e) {
      const local = readLocal(FIX_LOCAL_KEY, []);
      local.unshift({ ...item, id: `local-${Date.now()}`, created: new Date().toISOString(), up: 1, down: 0, mine: "up", local: true });
      writeLocal(FIX_LOCAL_KEY, local.slice(0, 100));
      toast(tt("lasso_sent_local"), { link: "fix.html", linkText: tt("lasso_see_fix") });
    }
  }

  // A small message at the bottom of the screen
  function toast(text, opts = {}) {
    document.querySelector(".hs-toast")?.remove();
    const el = document.createElement("div");
    el.className = "hs-ui hs-toast";
    el.setAttribute("role", "status");
    el.innerHTML = `<span>${esc(text)}</span>${opts.link ? ` <a href="${esc(opts.link)}">${esc(opts.linkText)}</a>` : ""}`;
    document.body.appendChild(el);
    requestAnimationFrame(() => el.classList.add("is-in"));
    setTimeout(() => { el.classList.remove("is-in"); setTimeout(() => el.remove(), 300); }, opts.stay || 5000);
    return el;
  }

  // =========================================================================
  // The buttons in the bottom corner: the lasso (everywhere) and the arrow (touch screens)
  // =========================================================================
  const LASSO_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><ellipse cx="12" cy="9" rx="8.5" ry="5.5" stroke-dasharray="3 2.6"/><path d="M7.5 13.5c-1 1.6-.6 3.6 1.2 4.4 1.6.7 2.4 1.9 1.8 3.6"/></svg>`;

  function renderDock() {
    if (["tailor.html", "stats.html"].includes(page()) || document.getElementById("mq-dock")) return;
    document.body.insertAdjacentHTML("beforeend", `
      <div id="mq-dock" class="hs-ui mq-dock">
        <button type="button" id="mq-cursor-btn" class="mq-dock-btn mq-cursor-btn" aria-pressed="false">${ARROW_SVG}</button>
        <button type="button" id="mq-lasso-btn" class="mq-dock-btn mq-lasso-btn">${LASSO_ICON}<span class="mq-lasso-label" aria-hidden="true"></span></button>
      </div>`);
    const label = () => {
      const l = document.getElementById("mq-lasso-btn");
      l.title = tt("lasso_btn");
      l.querySelector(".mq-lasso-label").textContent = tt("lasso_btn_short");
      l.setAttribute("aria-label", tt("lasso_btn"));
      const c = document.getElementById("mq-cursor-btn");
      c.title = tt("hs_cursor_btn");
      c.setAttribute("aria-label", tt("hs_cursor_btn"));
    };
    label();
    window.addEventListener("languageChanged", label);
    document.getElementById("mq-lasso-btn").addEventListener("click", () => startLasso());
    document.getElementById("mq-cursor-btn").addEventListener("click", () => toggleCursor());
  }

  // "See it on the page" from the Fix! page: page.html?fixsel=<path> outlines that part in red
  function flashFromLink() {
    const params = new URLSearchParams(location.search);
    const sel = params.get("fixsel");
    if (!sel) return;
    params.delete("fixsel");
    history.replaceState(null, "", location.pathname + (params.toString() ? `?${params}` : "") + location.hash);
    window.addEventListener("load", () => setTimeout(() => {
      let el = null;
      try { el = document.querySelector(sel); } catch (e) { el = null; }
      if (!el || !el.getClientRects().length) {
        if (el && el.closest("#page-sidebar") && typeof openSidebarAt === "function") openSidebarAt(el, false);
        else { toast(tt("fix_not_here")); return; }
      }
      el.scrollIntoView({ block: "center" });
      const box = document.createElement("div");
      box.className = "hs-ui lasso-flash";
      document.body.appendChild(box);
      const place = () => {
        const r = el.getBoundingClientRect();
        box.style.cssText = `top:${r.top - 6}px;left:${r.left - 6}px;width:${r.width + 12}px;height:${r.height + 12}px`;
      };
      place();
      window.addEventListener("scroll", place, { passive: true });
      toast(tt("fix_flash"), { stay: 6000 });
      setTimeout(() => { box.remove(); window.removeEventListener("scroll", place); }, 6500);
    }, 700));
  }

  // =========================================================================
  // The Fix! page (fix.html): every report in its own box, with thumbs up / down
  // =========================================================================
  const fixState = { items: [], offline: false, sort: "agree", page: "all", loaded: false };

  const THUMB = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 10v11H4a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1h3zm0 0l4-8c1.7 0 3 1.3 3 3v4h5.2a2 2 0 0 1 2 2.3l-1.3 8A2 2 0 0 1 17.9 21H7"/></svg>`;

  async function loadFix() {
    let server = [];
    try {
      const out = await api("/api/fix");
      server = out.items || [];
      fixState.offline = false;
    } catch (e) { fixState.offline = true; }
    const votes = readLocal(FIX_VOTES_KEY, {});
    const local = readLocal(FIX_LOCAL_KEY, []).map(it => ({ ...it, mine: votes[it.id] ?? it.mine }));
    fixState.items = server.concat(local);
    fixState.loaded = true;
    renderFix();
  }

  function pageName(file) {
    const all = (typeof SITE_NAV !== "undefined" ? SITE_NAV : []).concat(typeof SITE_PAGES !== "undefined" ? SITE_PAGES : []);
    const hit = all.find(p => p.href === `${file}.html` || p.href === file);
    return hit ? tt(hit.key) : file;
  }

  function fixDate(iso) {
    try { return new Date(iso).toLocaleDateString(ar() ? "ar-KW" : "en-GB", { day: "numeric", month: "short", year: "numeric" }); } catch (e) { return ""; }
  }

  function renderFix() {
    const root = document.getElementById("fix-root");
    if (!root) return;
    const pages = [...new Set(fixState.items.map(it => String(it.page).replace(/\.html$/, "")))];
    if (fixState.page !== "all" && !pages.includes(fixState.page)) fixState.page = "all";
    let items = fixState.items.filter(it => fixState.page === "all" || String(it.page).replace(/\.html$/, "") === fixState.page);
    items = items.slice().sort((a, b) => fixState.sort === "new"
      ? String(b.created).localeCompare(String(a.created))
      : (b.up - b.down) - (a.up - a.down) || String(b.created).localeCompare(String(a.created)));
    root.innerHTML = `
      ${fixState.offline ? `<p class="fix-note">${esc(tt("fix_offline"))}</p>` : ""}
      <div class="fix-controls">
        <label class="fix-control"><span>${esc(tt("fix_sort"))}</span>
          <select id="fix-sort">
            <option value="agree" ${fixState.sort === "agree" ? "selected" : ""}>${esc(tt("fix_sort_agree"))}</option>
            <option value="new" ${fixState.sort === "new" ? "selected" : ""}>${esc(tt("fix_sort_new"))}</option>
          </select>
        </label>
        <label class="fix-control"><span>${esc(tt("fix_filter"))}</span>
          <select id="fix-page">
            <option value="all">${esc(tt("fix_all_pages"))}</option>
            ${pages.map(p => `<option value="${esc(p)}" ${fixState.page === p ? "selected" : ""}>${esc(pageName(p))}</option>`).join("")}
          </select>
        </label>
        <p class="fix-total">${esc(fill(tt("fix_count"), { n: items.length }))}</p>
      </div>
      ${!fixState.loaded ? `<p class="fix-empty">${esc(tt("fix_loading"))}</p>` : !items.length ? `
        <div class="fix-empty">
          <p class="font-bold text-slate-900">${esc(tt("fix_empty_title"))}</p>
          <p>${esc(tt("fix_empty_text"))}</p>
        </div>` : `<div class="fix-grid">${items.map(fixBox).join("")}</div>`}`;
    root.querySelector("#fix-sort").addEventListener("change", e => { fixState.sort = e.target.value; renderFix(); });
    root.querySelector("#fix-page").addEventListener("change", e => { fixState.page = e.target.value; renderFix(); });
    root.querySelectorAll("[data-fix-vote]").forEach(b => b.addEventListener("click", () => vote(b.dataset.fixId, b.dataset.fixVote)));
  }

  function fixBox(it) {
    const file = String(it.page).replace(/\.html$/, "");
    const see = `${file}.html?fixsel=${encodeURIComponent(it.selector || "")}`;
    const kindKey = `fix_kind_${it.kind}`;
    const kind = tt(kindKey) === kindKey ? "" : tt(kindKey);
    return `
      <article class="fix-box ${it.mine ? "is-voted" : ""}">
        <div class="fix-box-top">
          <span class="fix-chip">${esc(pageName(file))}</span>
          ${kind ? `<span class="fix-kind">${esc(kind)}</span>` : ""}
          ${it.local ? `<span class="fix-kind">${esc(tt("fix_this_device"))}</span>` : ""}
        </div>
        ${it.section ? `<p class="fix-section">${esc(it.section)}</p>` : ""}
        <blockquote class="fix-quote">${esc(cut(String(it.text || ""), 220))}</blockquote>
        ${it.note ? `<p class="fix-note-text"><span>${esc(tt("fix_student_note"))}</span> ${esc(it.note)}</p>` : ""}
        <div class="fix-box-foot">
          <div class="fix-votes" role="group" aria-label="${esc(tt("fix_vote_label"))}">
            <button type="button" class="fix-vote fix-up" data-fix-vote="up" data-fix-id="${esc(it.id)}" aria-pressed="${it.mine === "up"}" title="${esc(tt("fix_agree"))}">
              ${THUMB}<span class="sr-only">${esc(tt("fix_agree"))}</span><b>${Number(it.up) || 0}</b>
            </button>
            <button type="button" class="fix-vote fix-down" data-fix-vote="down" data-fix-id="${esc(it.id)}" aria-pressed="${it.mine === "down"}" title="${esc(tt("fix_disagree"))}">
              ${THUMB}<span class="sr-only">${esc(tt("fix_disagree"))}</span><b>${Number(it.down) || 0}</b>
            </button>
          </div>
          <span class="fix-date">${esc(fixDate(it.created))}</span>
          <a class="fix-see" href="${esc(see)}">${esc(tt("fix_see"))} <span aria-hidden="true">${ar() ? "←" : "→"}</span></a>
        </div>
      </article>`;
  }

  // Thumbs up = "yes, this confused me too"; thumbs down = "this is clear to me".
  // Pressing your own vote again takes it back.
  async function vote(id, which) {
    const it = fixState.items.find(x => String(x.id) === id);
    if (!it) return;
    const next = it.mine === which ? null : which;
    const before = { up: it.up, down: it.down, mine: it.mine };
    if (it.mine) it[it.mine] = Math.max(0, it[it.mine] - 1);
    if (next) it[next] = (Number(it[next]) || 0) + 1;
    it.mine = next;
    renderFix();
    if (it.local) {
      const local = readLocal(FIX_LOCAL_KEY, []);
      const saved = local.find(x => x.id === id);
      if (saved) Object.assign(saved, { up: it.up, down: it.down, mine: it.mine });
      writeLocal(FIX_LOCAL_KEY, local);
      return;
    }
    try {
      const out = await api(`/api/fix/${encodeURIComponent(id)}/vote`, { vote: next });
      if (!out.ok) throw new Error("not saved");
      Object.assign(it, { up: out.up, down: out.down, mine: out.mine });
    } catch (e) {
      Object.assign(it, before);
      toast(tt("fix_vote_failed"));
    }
    renderFix();
  }

  function initFixPage() {
    if (page() !== "fix.html" || !document.getElementById("fix-root")) return;
    renderFix();
    loadFix();
    window.addEventListener("languageChanged", renderFix);
  }

  // =========================================================================
  // Start
  // =========================================================================
  function init() {
    renderDock();
    flashFromLink();
    initFixPage();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();

  // For the Tailor page tutorials and the console
  window.MQSpot = { explain, startLasso, toggleCursor, closeSpot, toast, HOLD_MS };
})();
