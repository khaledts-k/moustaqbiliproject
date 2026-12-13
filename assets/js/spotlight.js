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

  // What kind of thing it is (also saved with a (Fix!) report)
  function kindOf(el) {
    const a = el.closest("a[href]");
    if (el.closest(".flag")) return "flag";
    if (a) {
      const href = a.getAttribute("href") || "";
      if (href.startsWith("tel:")) return "phone";
      if (href.startsWith("mailto:")) return "email";
      return "link";
    }
    if (el.closest("button, [role=button]")) return "button";
    if (el.closest("summary")) return "fold";
    if (el.matches("input, select, textarea, label")) return "field";
    if (el.matches("h1, h2, h3, h4, h5")) return "heading";
    if (el.matches("img, svg")) return "picture";
    if (el.closest("td, th")) return "cell";
    if (el.matches("header, #site-header") || el.closest("header") === el) return "bar";
    if (el.matches("footer, #site-footer")) return "bar";
    if (el.matches("#page-sidebar")) return "panel";
    if (!el.matches("p, li, dt, dd, td, th, blockquote, figcaption") && el.querySelector("h1, h2, h3, h4, h5, summary, p, li, a, button")) return "box";
    return "text";
  }

  // The thing's own short name: a box by its heading, a card or button by its first line, text by its words
  function nameOf(el, kind) {
    if (kind === "bar") return tt(el.matches("footer, #site-footer") ? "hs_n_footer" : "hs_n_header");
    if (kind === "panel") return tt("hs_n_panel");
    if (kind === "box") {
      const head = el.querySelector("h1, h2, h3, h4, h5, summary, .font-bold, strong, b");
      if (head && squash(head.textContent)) return cut(squash(head.textContent), 44);
    }
    if (kind === "phone" || kind === "email") return cut(squash(el.closest("a").textContent), 44);
    const named = el.closest("a, button") || el;
    if (named.getAttribute("aria-label")) return cut(squash(named.getAttribute("aria-label")), 44);
    const lines = String(el.innerText || "").split("\n").map(squash).filter(Boolean);
    if (lines.length > 1 && !el.matches("p, li, td, dd") && lines[0].replace(/[^\p{L}\p{N}]/gu, "").length >= 4) return cut(lines[0], 44);
    const own = labelOf(el);
    if (el.matches("a, button") && own.replace(/[^\p{L}\p{N}]/gu, "").length < 4) {   // "Go →": say what it is for
      for (let up = el.parentElement, i = 0; up && i < 4; up = up.parentElement, i++) {
        const head = up.querySelector("h2, h3, h4, .font-bold, strong, b");
        if (head && !el.contains(head) && squash(head.textContent)) return cut(`${squash(own.replace(/[→←]/g, ""))} – ${squash(head.textContent)}`, 44);
      }
    }
    return cut(own, 44);
  }

  // The page a site link opens, by its menu name ("Qudrat Tests")
  function linkedPage(a) {
    let url = null;
    try { url = new URL(a.getAttribute("href"), location.href); } catch (e) { return { name: "" }; }
    if (url.host && url.host !== location.host) return { out: true, host: url.host.replace(/^www\./, "") };
    const file = url.pathname.split("/").pop() || "index.html";
    if (file === page()) return { here: true };
    const entry = [...(typeof SITE_NAV !== "undefined" ? SITE_NAV : []), ...(typeof SITE_PAGES !== "undefined" ? SITE_PAGES : [])].find(p => p.href === file);
    return { name: entry ? tt(entry.key) : "" };
  }

  // A tour step or Tailor pick that is exactly this element (not just somewhere around it)
  function exactLine(el) {
    if (el.id) { const pick = pickOf(el.id); if (pick) return L(pick.s, "desc"); }
    if (typeof TOURS !== "undefined" && TOURS[page()]) {
      for (const part of TOURS[page()]) for (const step of part.steps) {
        let target = null;
        try { target = step.target && document.querySelector(step.target); } catch (e) { target = null; }
        if (target === el) return tt(`tour_${step.id}_text`);
      }
    }
    return "";
  }

  // What kind of value a short piece of text is: a date, dates, a price, a percentage or a time
  const MONTHS = "January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec|يناير|فبراير|مارس|أبريل|ابريل|مايو|يونيو|يوليو|أغسطس|سبتمبر|أكتوبر|نوفمبر|ديسمبر";
  const VALUES = [
    ["dates", new RegExp(`\\d{1,2}\\s+(${MONTHS})(\\s+\\d{4})?\\s*[-–—]\\s*\\d{1,2}`, "i")],
    ["date", new RegExp(`\\d{1,2}\\s+(${MONTHS})|(${MONTHS})\\s+\\d{1,2}|\\b\\d{1,2}/\\d{1,2}/\\d{2,4}\\b`, "i")],
    ["money", /\d[\d,.]*\s*(KWD|KD|د\.ك|دينار)|(KWD|KD)\s*\d/i],
    ["percent", /\d+(\.\d+)?\s*%/],
    ["time", /\b\d{1,2}:\d{2}\s*(AM|PM|ص|م)?/i],
    ["count", /^\D{0,12}\d+\s*(of|out of|من)\s*\d+\b\D{0,12}$/i]
  ];
  function valueOf(text) {
    for (const [type, re] of VALUES) { const m = text.match(re); if (m) return { type, at: m.index }; }
    return null;
  }

  // The words that say what a value is for: the text before it ("1. Registration 6 October" -> "Registration")
  function valueLabel(text, at) {
    const before = squash(text.slice(0, at)).replace(/^\d+[.)]?\s*/, "").replace(/[:\-–—,(]+$/, "").trim();
    const afterColon = before.split(/[:：]/).pop().trim();         // "Also needed: High school" -> "High school"
    const label = afterColon.length >= 2 ? afterColon : before;
    return label.length >= 2 && label.length <= 44 ? label : "";
  }

  // A table cell: "<column heading> for <row heading>", e.g. "Qudrat English for IELTS 6.5"
  function cellLine(cell) {
    const row = cell.closest("tr"), table = cell.closest("table");
    if (!row || !table) return "";
    const cells = [...row.children], col = cells.indexOf(cell);
    const headRow = table.querySelector("thead tr") || (table.rows[0] !== row ? table.rows[0] : null);
    const heads = headRow ? [...headRow.children].map(c => squash(c.textContent)) : [];
    if (cell.matches("th") && row === headRow) return fill(tt("hs_d_col_head"), { what: cut(squash(cell.textContent), 30) });
    const rowText = squash(cells[0].textContent);
    const numeric = /^[\d.,%\s\-–]+$/.test(rowText);
    const rowName = cut(numeric && heads[0] ? `${heads[0]} ${rowText}` : rowText, 36);
    const colName = cut(heads[col] || "", 36);
    if (col === 0) return fill(tt("hs_d_row_head"), { what: rowName });
    if (colName && rowName) return fill(tt("hs_d_cell"), { col: colName, row: rowName });
    return colName ? fill(tt("hs_d_cell_col"), { col: colName }) : "";
  }

  // Buttons: say what pressing it does
  function buttonLine(btn, name, where) {
    if (btn.matches("[data-major]")) return tt("hs_d_major");
    if (btn.matches("[data-country]")) return tt("hs_d_country");
    if (btn.matches("[data-step]")) return fill(tt("hs_d_search_step"), { n: btn.dataset.step });
    if (btn.matches("[data-copy]")) return tt("hs_d_copy");
    if (btn.matches(".reveal-close") || (btn.closest(".reveal-card") && !btn.hasAttribute("aria-expanded"))) return tt("hs_d_back");
    if (btn.hasAttribute("aria-expanded") && btn.closest(".reveal, [class*=reveal]")) return tt(btn.getAttribute("aria-expanded") === "true" ? "hs_d_reveal_open" : "hs_d_reveal");
    if (btn.hasAttribute("aria-expanded")) return fill(tt("hs_d_expand"), { name });
    if (btn.hasAttribute("aria-pressed")) return fill(tt(btn.getAttribute("aria-pressed") === "true" ? "hs_d_toggle_on" : "hs_d_toggle_off"), { name });
    return exactLine(btn) || fill(tt("hs_d_button"), { where });
  }

  // Text: what this sentence or point is (a step, a point, an introduction, a tip, an explanation)
  // Remembers which kind of text it was, so the longer explanation can match it
  let lastTextKey = "";
  const textKey = key => { lastTextKey = key; return tt(key); };

  function textLine(el, where, section) {
    const li = el.closest("li");
    if (li && li.querySelector("input[type=checkbox]")) return textKey("hs_d_check");
    if (li && li.parentElement.matches("ol")) {
      const n = [...li.parentElement.children].indexOf(li) + 1;
      return fill(textKey("hs_d_step"), { n, where });
    }
    if (li) return fill(textKey("hs_d_point"), { where });
    if (el.matches("dd")) { const dt = el.previousElementSibling; if (dt && dt.matches("dt")) return fill(textKey("hs_d_answer"), { q: cut(squash(dt.textContent), 40) }); }
    if (el.matches("dt")) return textKey("hs_d_term");
    const text = squash(el.textContent);
    if (/^(tip|note|remember|important|careful|warning)\b|^(نصيحة|ملاحظة|تذكير|مهم|انتبه|تنبيه)/i.test(text)) return fill(textKey("hs_d_tip"), { where });
    if (/\b(must|required|you cannot|only if|is needed|are needed)\b|يجب|لا يمكن|مطلوب|شرط/i.test(text)) return fill(textKey("hs_d_rule"), { where });
    const sectionEl = section && document.getElementById(section.id);
    const firstP = sectionEl && [...sectionEl.querySelectorAll("p")].find(p => squash(p.textContent));
    if (firstP === el || (!section && el === document.querySelector("main p"))) return fill(textKey("hs_d_intro"), { where });
    return fill(textKey("hs_d_para"), { where });
  }

  // The first sentence only, and never long: the card is a quick answer, not a page
  const firstSentence = str => cut(squash(str).split(/(?<=[.!?؟])\s/)[0], 90);

  // Short and exact: the thing's name, and ONE line saying what it is
  function explainInfo(el) {
    lastTextKey = "";
    const kind = kindOf(el);
    const name = nameOf(el, kind) || tt("hs_untitled");
    const section = sectionOf(el);
    const where = cut(section && section.title !== name ? section.title : pageTitle(), 40);
    const own = el.closest("[data-explain]");
    const text = squash(el.innerText || el.textContent || "");
    const value = (kind === "text" || kind === "cell") && text.length <= 90 ? valueOf(text) : null;
    let line = "";
    if (own) line = tt(own.dataset.explain);
    else if (kind === "flag") line = tt(el.closest(".flag-unverified") ? "hs_kind_flag_unverified" : "hs_kind_flag_unconfirmed");
    else if (kind === "phone") line = fill(tt("hs_d_phone"), { where });
    else if (kind === "email") line = fill(tt("hs_d_email"), { where });
    else if (kind === "link") {
      const to = linkedPage(el.closest("a"));
      line = to.out ? fill(tt("hs_d_link_out"), { host: to.host }) : to.here ? tt("hs_d_link_here")
        : to.name ? fill(tt("hs_d_link_page"), { page: to.name }) : tt("hs_kind_link_in");
    }
    else if (kind === "button") line = buttonLine(el.closest("button, [role=button]"), name, where);
    else if (kind === "fold") line = fill(tt("hs_d_fold"), { name: cut(name, 30) });
    else if (kind === "field") line = tt("hs_d_field");
    else if (kind === "cell") line = cellLine(el.closest("td, th")) || fill(tt("hs_d_para"), { where });
    else if (kind === "heading") line = el.matches("h1") ? tt("hs_kind_title") : headingLine(el, section);
    else if (kind === "picture") line = fill(tt("hs_d_picture"), { where });
    else if (kind === "bar") line = tt(el.matches("footer, #site-footer") ? "hs_d_footer" : "hs_d_header");
    else if (kind === "panel") line = tt("hs_d_panel");
    else if (kind === "box") line = exactLine(el) || boxLine(el, where);
    else if (value) line = fill(tt(`hs_v_${value.type}`), { what: valueLabel(text, value.at) || where });
    else line = exactLine(el) || textLine(el, where, section);
    const short = firstSentence(line);
    // Below the bold line: the longer explanation (what this kind of thing is, and what its part of the page is for)
    const rest = squash(line).split(/(?<=[.!?؟])\s/).slice(1).join(" ");   // what the first sentence left out
    const parts = [rest || defineOf(el, kind, value)];
    if (!["bar", "panel", "heading"].includes(kind) && section) {
      const about = aboutOf(section, el);
      if (about) parts.push(fill(tt("hs_about"), { where: cut(section.title, 50), what: about }));
    }
    const more = cut(parts.filter(Boolean).join(" "), 260);
    return { title: name, line: short, more, kind: { kind }, section, text: kind === "box" ? name : cut(text || name, 160) };
  }

  // A longer definition of what this kind of thing is and how to use it
  function defineOf(el, kind, value) {
    if (kind === "flag") return tt(el.closest(".flag-unverified") ? "footer_flag_unverified" : "footer_flag_unconfirmed");
    if (kind === "link") {
      const to = linkedPage(el.closest("a"));
      return tt(to.out ? "hs_def_link_out" : to.here ? "hs_def_link_here" : "hs_def_link_page");
    }
    if (kind === "button") {
      const b = el.closest("button, [role=button]");
      if (b.matches("[data-major]")) return tt("hs_def_major");
      if (b.matches("[data-country]")) return tt("hs_def_country");
      if (b.matches("[data-step]")) return tt("hs_def_step_btn");
      if (b.matches(".reveal-close") || b.closest(".reveal-card")) return tt("hs_def_reveal");
      if (b.hasAttribute("aria-pressed")) return tt("hs_def_toggle");
      return tt("hs_def_button");
    }
    if (kind === "cell") return tt("hs_def_cell");          // a table explains itself by its row and column, not as a "requirement"
    if (value) return tt(`hs_def_v_${value.type}`);
    const li = el.closest("li");
    if (li && li.querySelector("input[type=checkbox]")) return tt("hs_def_check");
    if (li && li.parentElement.matches("ol")) return tt("hs_def_step");
    if (lastTextKey) return tt(lastTextKey.replace("hs_d_", "hs_def_"));   // a step, a point, a tip, a rule...
    const key = { phone: "hs_def_phone", email: "hs_def_email", fold: "hs_def_fold", field: "hs_def_field", cell: "hs_def_cell",
      heading: "hs_def_heading", picture: "hs_def_picture", box: "hs_def_box", bar: el.matches("footer, #site-footer") ? "hs_def_footer" : "hs_def_header", panel: "hs_def_panel" }[kind];
    return key ? tt(key) : "";
  }

  // What a part of the page is for: its Tailor description, or the first sentence of its introduction
  function aboutOf(section, el) {
    const box = document.getElementById(section.id);
    if (!box) return "";
    const exact = exactLine(box);
    if (exact) return firstSentence(exact);
    const p = [...box.querySelectorAll("p")].find(n => squash(n.textContent).length > 25 && !n.contains(el) && !el.contains(n));
    return p ? firstSentence(p.textContent) : "";
  }

  // A section title: what that section is about (its Tailor description, or its first sentence)
  function headingLine(el, section) {
    const box = section && document.getElementById(section.id);
    const exact = box && exactLine(box);
    if (exact) return exact;
    const holder = el.closest("section, [id], article, details") || el.parentElement;
    const p = holder && [...holder.querySelectorAll("p")].find(n => squash(n.textContent).length > 15 && !n.contains(el));
    return p ? fill(tt("hs_d_heading_about"), { what: cut(squash(p.textContent).split(/(?<=[.!?؟])\s/)[0], 70) }) : tt("hs_d_heading");
  }

  // A card or group: its own short subtitle says what it is ("Work out your equivalent score...")
  function boxLine(el, where) {
    const head = el.querySelector("h1, h2, h3, h4, h5, summary, .font-bold, strong, b");
    // Only the box's own subtitle: not text that belongs to a card or link inside it
    const inner = n => { const c = n.closest("a, button, li, article, details, [class*=card], [class*=rounded]"); return c && c !== el && el.contains(c); };
    const sub = [...el.querySelectorAll("p, span, div")].find(n => n.children.length === 0 && n !== head && !head?.contains(n) && !inner(n) && squash(n.textContent).length > 12);
    if (sub) return squash(sub.textContent);
    const items = el.querySelectorAll("a[href], button").length;
    const name = head ? cut(squash(head.textContent), 40) : where;
    return items >= 2 ? fill(tt("hs_d_group"), { n: items, name }) : fill(tt("hs_d_box"), { where });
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
        <h2 id="hs-title" class="tour-title">${esc(info.line)}</h2>
        ${info.more ? `<p id="hs-body" class="tour-text hs-more">${esc(info.more)}</p>` : ""}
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
  // The red lasso, steered by the student: press and hold, and a red loop appears under the
  // pointer and keeps growing while held; move the pointer and the loop moves with it.
  // The loop is free: it never snaps to the page. Whatever sits mostly inside it is
  // outlined (lightly, apart from the loop); let go and that is picked, ready for (Fix!).
  // =========================================================================
  const LASSO_START_R = 16;    // px: the loop's size when it appears
  const LASSO_MAX_R = 520;
  // It grows slowly at first (to catch a small thing), then faster (for a whole section):
  // about 66 px after 1 s, 136 px after 2 s, 226 px after 3 s
  const lassoRadius = seconds => Math.min(LASSO_MAX_R, LASSO_START_R + 40 * seconds + 10 * seconds * seconds);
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
      <div class="lasso-target" hidden></div>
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
      const now = performance.now();
      lasso.press = { x: e.clientX, y: e.clientY, start: now, r: LASSO_START_R, target: null, checked: 0 };
    });
    canvas.addEventListener("pointermove", e => {
      if (!lasso?.press) return;
      lasso.press.x = e.clientX;   // the loop follows the pointer
      lasso.press.y = e.clientY;
    });
    const end = () => {
      const p = lasso?.press;
      if (!p) return;
      lasso.press = null;
      const el = lassoTarget(p);
      if (!el) { drawLoop(null); setLassoText(tt("lasso_nothing")); return; }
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

  function setLassoText(text) { const el = lasso?.root.querySelector(".lasso-bar-text"); if (el) el.textContent = text; }

  // The loop is a little wider than tall: page parts are mostly wide
  const loopBox = p => ({ left: p.x - p.r * 1.45, right: p.x + p.r * 1.45, top: p.y - p.r, bottom: p.y + p.r });

  // What the loop holds: start from the thing under its middle, then take the biggest box
  // around it that still sits mostly (70%) inside the loop
  function lassoTarget(p) {
    const box = loopBox(p);
    const inside = el => {
      const r = el.getBoundingClientRect();
      const w = Math.min(r.right, box.right) - Math.max(r.left, box.left);
      const h = Math.min(r.bottom, box.bottom) - Math.max(r.top, box.top);
      return w > 0 && h > 0 && r.width * r.height ? (w * h) / (r.width * r.height) : 0;
    };
    lasso.root.style.pointerEvents = "none"; // look through the sheet at the page
    const first = meaningful(document.elementFromPoint(p.x, p.y));
    lasso.root.style.pointerEvents = "";
    if (!first) return null;
    let best = first;
    for (let cur = first.parentElement; cur; cur = cur.parentElement) {
      if (cur === document.body || cur === document.documentElement || cur.matches("main") || cur.closest(SKIP)) break;
      if (inside(cur) < 0.7) break;
      best = cur;
    }
    return best;
  }

  function lassoFrame(now) {
    const p = lasso.press;
    const outline = lasso.root.querySelector(".lasso-target");
    if (!p) { drawLoop(null); outline.hidden = true; return; }
    p.r = lassoRadius((now - p.start) / 1000);
    if (now - p.checked > 90) { p.checked = now; p.target = lassoTarget(p); }
    // The outline of what would be picked: separate from the loop, it never moves the loop
    if (p.target) {
      const r = p.target.getBoundingClientRect();
      outline.hidden = false;
      outline.style.cssText = `left:${r.left - 3}px;top:${r.top - 3}px;width:${r.width + 6}px;height:${r.height + 6}px`;
    } else outline.hidden = true;
    drawLoop(p, now);
  }

  // The red loop: marching dashes, a light red fill, a short rope, and the tip above it
  function drawLoop(p, now = 0) {
    const { ctx, root } = lasso;
    const tip = root.querySelector(".lasso-tip");
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    if (!p) { tip.hidden = true; return; }
    const rx = p.r * 1.45, ry = p.r;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(220, 38, 38, 0.08)";
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = "#dc2626";
    ctx.setLineDash([11, 7]);
    ctx.lineDashOffset = reduceMotion() ? 0 : -now / 35;
    ctx.stroke();
    const a = Math.PI / 3.4;
    const sx = p.x + rx * Math.cos(a), sy = p.y + ry * Math.sin(a);
    ctx.setLineDash([]);
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(sx + 24, sy + 6, sx + 28, sy + 28);
    ctx.stroke();
    tip.hidden = false;
    tip.textContent = tt("lasso_tip");
    const tw = tip.offsetWidth;
    const top = p.y - ry - tip.offsetHeight - 8;
    tip.style.left = `${Math.max(8, Math.min(innerWidth - tw - 8, p.x - tw / 2))}px`;
    tip.style.top = `${top < 60 ? Math.min(innerHeight - 40, p.y + ry + 10) : top}px`;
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
        <p class="hs-short">${esc(info.line)}</p>
        <blockquote class="lasso-quote">${esc(info.title)}</blockquote>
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
        <button type="button" id="mq-lasso-btn" class="mq-dock-btn mq-lasso-btn">${LASSO_ICON}</button>
      </div>`);
    const label = () => {
      const l = document.getElementById("mq-lasso-btn");
      l.title = tt("lasso_btn");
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
