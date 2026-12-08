/**
 * moustaqbili | مستقبلي
 * Spotlight tours: one for the home page (the whole site) and one for each main page.
 *
 * Dims the page and lights up one feature at a time, with a short card that says what
 * it does. Each tour is split into parts:
 *   Next / Back      move one step
 *   Skip this part   jumps to the start of the next part
 *   ×  or  Esc       ends the tour
 *
 * Ways to start one:
 *   - the "Tour" tab on the side of every page (initTourTab in app.js) starts that page's tour;
 *     pages without their own tour (About, statistics...) open the home page tour
 *   - home page: "Start tour" on the last welcome screen, and the button at the bottom
 *   - every page: a pill at the top offers the page's tour on each visit, until that page's
 *     tour has been taken, and hides itself after 15 seconds (initTourOffer below)
 *   - leaving the welcome / Tailor page: the tour starts straight away on the page it opens
 * Loaded on every page after i18n.js and app.js (it uses t(), isArabic(), currentPageFile()).
 *
 * To add or change a step: edit TOURS (a CSS selector for the feature) and put its title
 * and text in both languages in i18n.js as tour_<id>_title and tour_<id>_text.
 * A step whose feature is hidden (closed menu, small screen, empty box) is skipped.
 */

const TOUR_SEEN_KEY = "moustaqbili_tour_seen";

const TOUR_TAKEN_KEY = "moustaqbili_tour_taken"; // pages whose tour has been taken: the pill stops there
const TOUR_OFFER_SECONDS = 15;

// One tour per page file. Each part has an id (its name is tour_part_<id> in i18n.js).
const TOURS = {
  "index.html": [
  { id: "picks", steps: [
    { id: "picks", target: "#my-picks" },            // what was chosen on the Tailor page
    { id: "foryou", target: "#for-you" }             // only after the major / grade questions
  ] },
  { id: "page", steps: [
    { id: "gpa", target: "#home-gpa" },
    { id: "filters", target: "#home-filters" }
  ] },
  { id: "side", steps: [
    { id: "tailor", target: "#tailor-tab" },
    { id: "moreinfo", target: "#page-sidebar-tab" },
    { id: "tools", target: "#tools-tab" }
  ] },
  { id: "settings", steps: [
    { id: "lang", target: "[data-lang-toggle]" },
    { id: "theme", target: "[data-theme-toggle]" },
    { id: "help", target: ".potato-fab" },
    { id: "lasso", target: "#mq-lasso-btn" },        // the red lasso (spotlight.js)
    { id: "cursor", target: "#mq-cursor-btn" }       // the phone cursor: touch screens only
  ] }
  ],
  "results.html": [
    { id: "res_find", steps: [
      { id: "sch_view", target: ".view-switch" },
      { id: "sch_steps", target: "#pw-steps" },
      { id: "sch_body", target: "#pw-body" }
    ] },
    { id: "res_narrow", steps: [
      { id: "sch_search", target: "#keyword-filter" },
      { id: "sch_merit", target: "#quick-merit-toggle" },
      { id: "sch_chips", target: "#active-filters-chips" }
    ] }
  ],
  "score.html": [
    { id: "score_numbers", steps: [
      { id: "score_hs", target: "#score-hs" },
      { id: "score_stream", target: "#score-form .grid > fieldset" },
      { id: "score_qudrat", target: "#score-qudrat > summary" }
    ] },
    { id: "score_compare", steps: [
      { id: "score_where", target: "#score-form > fieldset" },
      { id: "score_country", target: "#score-country-box" },
      { id: "score_results", target: "#score-results" }
    ] }
  ],
  "qudrat.html": [
    { id: "qud_dates", steps: [
      { id: "qud_calc", target: "#equivalent" },
      { id: "qud_cycle", target: "#current-cycle" },
      { id: "qud_deadline", target: "#dates" }
    ] },
    { id: "qud_ready", steps: [
      { id: "qud_subjects", target: "#subjects" },
      { id: "qud_register", target: "#register" },
      { id: "qud_help", target: "#help" }              // on the page only when it is the lone pick
    ] }
  ],
  "local-universities.html": [
    { id: "local_main", steps: [
      { id: "local_card", target: "#kuwait-university" },
      { id: "local_facts", target: "#kuwait-university > p + div.grid" },
      { id: "local_colleges", target: "#kuwait-university > h3 + div.grid" },
      { id: "local_puc", target: "#puc" }
    ] }
  ],
  "resources.html": [
    { id: "res_official", steps: [
      { id: "res_ministry", target: "#ministry" },
      { id: "res_qudrat", target: "#qudrat" },
      { id: "res_kuwait", target: "#kuwait" }
    ] },
    { id: "res_abroad", steps: [
      { id: "res_nbaq", target: "#nbaq" },
      { id: "res_checked", target: "#resources-meta" }
    ] }
  ],
  "contact.html": [
    { id: "contact_main", steps: [
      { id: "contact_toc", target: "#contact-toc" },
      { id: "contact_ministry", target: "#ministry" },
      { id: "contact_emails", target: "#emails" },
      { id: "contact_offices", target: "#offices" }
    ] }
  ],
  "ask.html": [
    { id: "ask_before", steps: [
      { id: "ask_common", target: 'main a[href="clarifications.html"]' },
      { id: "ask_topic", target: "#ask-topic" }
    ] },
    { id: "ask_write", steps: [
      { id: "ask_question", target: "#ask-question" },
      { id: "ask_send", target: '#ask-form button[type="submit"]' },
      { id: "ask_contacts", target: 'main a[href="contact.html"]' }
    ] }
  ],
  "suggestions.html": [
    { id: "steps_list", steps: [
      { id: "steps_list", target: "#apply-steps" },
      { id: "steps_tick", target: "#apply-steps > li:first-child .step-check" },
      { id: "steps_progress", target: "#steps-progress" }
    ] },
    { id: "steps_extras", steps: [
      { id: "steps_merit", target: "#steps-merit" },
      { id: "steps_june", target: '#scholarship-steps a[href="apply-june.html"]' },
      { id: "steps_reset", target: "#steps-reset" }
    ] }
  ],
  "apply-june.html": [
    { id: "june_score", steps: [
      { id: "june_ielts", target: "#june-ielts" },
      { id: "june_equiv", target: "#june-equiv" }
    ] },
    { id: "june_steps", steps: [
      { id: "june_before", target: "#before" },
      { id: "june_during", target: "#during" },
      { id: "june_after", target: "#after" }
    ] }
  ],
  "clarifications.html": [
    { id: "faq_main", steps: [
      { id: "faq_search", target: "#faq-search" },
      { id: "faq_topics", target: "#faq-topics" },
      { id: "faq_open", target: "#faq-list > details:first-child > summary" },
      { id: "faq_ask", target: 'main a[href="ask.html"]' }
    ] }
  ],
  "more-info.html": [
    { id: "more_find", steps: [
      { id: "more_toc", target: "#more-toc" },
      { id: "more_timeline", target: "#timeline" }
    ] },
    { id: "more_rules", steps: [
      { id: "more_plan", target: "#plan" },
      { id: "more_money", target: "#money" },
      { id: "more_visa", target: "#visa" }
    ] }
  ],
  "navigate.html": [
    { id: "nav_start", steps: [
      { id: "nav_video", target: "#guide-video" },
      { id: "nav_way", target: "#start-here ol" },
      { id: "nav_read", target: "#start-here details > summary" }
    ] },
    { id: "nav_learn", steps: [
      { id: "nav_toc", target: "#nav-toc" },
      { id: "nav_pages", target: "#pages" },
      { id: "nav_results", target: "#results" }
    ] }
  ]
};

const pageTour = () => TOURS[currentPageFile()] || null;

let tourState = null;

function tourTarget(step) {
  if (!step.target) return null;
  const el = document.querySelector(step.target);
  if (!el) return null;
  const box = el.getBoundingClientRect();
  if (box.width < 2 || box.height < 2 || getComputedStyle(el).visibility === "hidden") return null;
  return el;
}

// When none of a page's tour features is on the student's site (they picked other parts of
// the page), the tour shows what they did pick instead: one step per pick, with the words
// from the Tailor page (tailor-data.js)
function pickedTourSteps() {
  if (!window.TAILOR || !window.TAILOR.active) return [];
  const here = currentPageFile();
  return (window.TAILOR_FEATURES || []).flatMap(f => f.subs)
    .filter(s => (s.url.split("#")[0] || "index.html") === here && window.TAILOR.picked(s.id))
    .map(s => {
      const id = s.url.split("#")[1] || (s.ids || [])[0];
      return { id: `picked_${s.id}`, target: id ? `#${id}` : "main h1", title: L(s, "title"), text: L(s, "desc") };
    })
    .filter(tourTarget);
}

// Every step that can be shown right now, in order: the intro card, the parts' steps
// whose feature is visible (each knows its part), then the closing card
function tourSteps() {
  const home = currentPageFile() === "index.html";
  const parts = (pageTour() || []).map(part => ({ ...part, steps: part.steps.filter(tourTarget) })).filter(part => part.steps.length);
  if (!parts.length) {
    const picked = pickedTourSteps();
    if (picked.length) parts.push({ id: "picked", steps: picked });
  }
  // The home tour opens with a welcome card; page tours go straight to their first feature
  const list = home ? [{ id: "intro" }] : [];
  parts.forEach((part, p) => part.steps.forEach((step, i) =>
    list.push({ ...step, part: p, partId: part.id, partCount: parts.length, inPart: i, partSize: part.steps.length })));
  list.push({ id: home ? "end" : "page_end" });
  return list;
}

function tourSeen() {
  try { return localStorage.getItem(TOUR_SEEN_KEY) === "1"; } catch (e) { return false; }
}

// Is there anything to show on this page? (not just the closing card)
function tourUsable() {
  return !!pageTour() && tourSteps().some(step => step.part !== undefined);
}

function startTour() {
  if (tourState || document.getElementById("onb") || !tourUsable()) return;
  hideTourOffer();

  const root = document.createElement("div");
  root.id = "tour";
  root.className = "tour";
  root.innerHTML = `
    <div class="tour-blocker"></div>
    <div class="tour-spot" aria-hidden="true"></div>
    <div class="tour-card" role="dialog" aria-modal="true" aria-labelledby="tour-title" aria-describedby="tour-text">
      <button type="button" class="tour-close" data-tour-close><span aria-hidden="true">&times;</span></button>
      <p class="tour-count"></p>
      <h2 id="tour-title" class="tour-title"></h2>
      <p id="tour-text" class="tour-text"></p>
      <div class="tour-nav">
        <button type="button" class="tour-skip" data-tour-skip></button>
        <span class="tour-nav-gap"></span>
        <button type="button" class="tour-btn tour-btn-ghost" data-tour-back></button>
        <button type="button" class="tour-btn" data-tour-next></button>
      </div>
    </div>`;
  document.body.appendChild(root);
  document.body.classList.add("tour-open");

  tourState = { root, steps: tourSteps(), index: 0, lastFocus: document.activeElement };
  root.querySelector("[data-tour-next]").addEventListener("click", () => tourGo(1));
  root.querySelector("[data-tour-back]").addEventListener("click", () => tourGo(-1));
  root.querySelector("[data-tour-skip]").addEventListener("click", tourSkipPart);
  root.querySelector("[data-tour-close]").addEventListener("click", endTour);
  root.querySelector(".tour-blocker").addEventListener("click", () => root.querySelector("[data-tour-next]").focus());
  document.addEventListener("keydown", tourKey);
  window.addEventListener("resize", tourFollow);
  window.addEventListener("scroll", tourFollow, { passive: true });
  window.addEventListener("languageChanged", tourDraw);
  requestAnimationFrame(() => root.classList.add("is-in"));
  tourDraw();
}

function endTour() {
  if (!tourState) return;
  const { root, lastFocus } = tourState;
  tourState = null;
  document.removeEventListener("keydown", tourKey);
  window.removeEventListener("resize", tourFollow);
  window.removeEventListener("scroll", tourFollow);
  window.removeEventListener("languageChanged", tourDraw);
  root.classList.remove("is-in");
  document.body.classList.remove("tour-open");
  setTimeout(() => root.remove(), 250);
  // Taken once: the last welcome screen stops offering "Start tour", and this page's pill stops
  try { localStorage.setItem(TOUR_SEEN_KEY, "1"); } catch (e) { /* not kept: it is offered again */ }
  tourMarkTaken(currentPageFile());
  lastFocus?.focus?.({ preventScroll: true });
}

function tourGo(delta) {
  if (!tourState) return;
  const next = tourState.index + delta;
  if (next >= tourState.steps.length) { endTour(); return; }
  if (next < 0) return;
  tourState.index = next;
  tourDraw();
}

// "Skip this part": to the first step of the next part (or the closing card)
function tourSkipPart() {
  if (!tourState) return;
  const { steps, index } = tourState;
  const part = steps[index].part;
  let next = index + 1;
  while (next < steps.length - 1 && steps[next].part === part) next++;
  tourState.index = next;
  tourDraw();
}

function tourKey(e) {
  if (!tourState) return;
  const forward = isArabic() ? "ArrowLeft" : "ArrowRight";
  const backward = isArabic() ? "ArrowRight" : "ArrowLeft";
  if (e.key === "Escape") { e.preventDefault(); endTour(); }
  else if (e.key === forward) { e.preventDefault(); tourGo(1); }
  else if (e.key === backward) { e.preventDefault(); tourGo(-1); }
  else if (e.key === "Tab") {
    // Keep keyboard focus inside the card while the tour is open
    const buttons = [...tourState.root.querySelectorAll(".tour-card button")].filter(b => !b.hidden);
    const i = buttons.indexOf(document.activeElement);
    const to = e.shiftKey ? (i <= 0 ? buttons.length - 1 : i - 1) : (i === buttons.length - 1 ? 0 : i + 1);
    e.preventDefault();
    buttons[to].focus();
  }
}

// Text and buttons for the current step, then scroll its feature into view
function tourDraw() {
  if (!tourState) return;
  const { root, steps, index } = tourState;
  const step = steps[index];
  const inPart = step.part !== undefined;
  root.querySelector(".tour-count").textContent = inPart
    ? t('tour_part_count').replace("{p}", step.part + 1).replace("{parts}", step.partCount)
        .replace("{name}", t(`tour_part_${step.partId}`)).replace("{n}", step.inPart + 1).replace("{total}", step.partSize)
    : "";
  root.querySelector("#tour-title").textContent = step.title || t(`tour_${step.id}_title`);
  root.querySelector("#tour-text").textContent = step.text || t(`tour_${step.id}_text`);
  const skip = root.querySelector("[data-tour-skip]");
  skip.textContent = t('tour_skip_part');
  skip.hidden = !inPart;
  const close = root.querySelector("[data-tour-close]");
  close.setAttribute("aria-label", t('tour_close'));
  close.title = t('tour_close');
  const back = root.querySelector("[data-tour-back]");
  back.textContent = t('tour_back');
  back.hidden = index === 0;
  const next = root.querySelector("[data-tour-next]");
  next.textContent = step.id === "intro" ? t('tour_start') : (step.id === "end" || step.id === "page_end") ? t('tour_done') : t('tour_next');

  const el = tourTarget(step);
  const id = (tourState.drawId || 0) + 1;
  tourState.drawId = id;
  next.focus({ preventScroll: true });
  if (!el) {
    // No feature to point at (welcome and closing cards): a card in the middle of the screen
    root.classList.add("is-centered");
    root.classList.remove("is-moving");
    tourState.placed = false;
    tourPlace(true);
    return;
  }
  // The card hides while the page scrolls, so the light never chases a moving feature
  root.classList.add("is-moving");
  // Side tabs and header buttons are always on screen; page sections may need scrolling
  if (getComputedStyle(el).position !== "fixed") {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Tall features scroll to their top, so the start of them is what lights up
    const tall = el.getBoundingClientRect().height > innerHeight * 0.5;
    el.scrollIntoView({ block: tall ? "start" : "center", behavior: reduce ? "auto" : "smooth" });
  }
  tourWhenStill(el, id, () => {
    root.classList.remove("is-centered");
    tourPlace(!tourState.placed); // glide from the last feature; jump if there was none
    tourState.placed = true;
    root.classList.remove("is-moving");
  });
}

// Wait until the feature has stopped moving (scrolling done, nothing still loading in),
// then call done once. Gives up waiting after 1.5 seconds.
function tourWhenStill(el, id, done) {
  const start = performance.now();
  let last = null;
  let still = 0;
  const check = () => {
    if (!tourState || tourState.drawId !== id) return; // the visitor already moved on
    const r = el.getBoundingClientRect();
    const now = `${Math.round(r.top)},${Math.round(r.left)},${Math.round(r.height)}`;
    still = now === last ? still + 1 : 0;
    last = now;
    if (still >= 4 || performance.now() - start > 1500) done();
    else requestAnimationFrame(check);
  };
  requestAnimationFrame(check);
}

// Scrolling or resizing by the visitor: the light stays stuck to the feature (no gliding)
function tourFollow() {
  if (tourState && !tourState.root.classList.contains("is-moving")) tourPlace(true);
}

// Put the light over the feature and the card next to it (below if it fits, else above).
// instant: move straight there instead of gliding
function tourPlace(instant = false) {
  if (!tourState) return;
  if (instant) tourState.root.classList.add("no-glide");
  const { root, steps, index } = tourState;
  const spot = root.querySelector(".tour-spot");
  const card = root.querySelector(".tour-card");
  const el = tourTarget(steps[index]);
  if (!el) {
    spot.style.cssText = "";
    card.style.cssText = "";
    tourState.root.classList.remove("no-glide");
    return;
  }
  const pad = 8;
  const gap = 14;
  const margin = 12;
  const r = el.getBoundingClientRect();
  const cw = card.offsetWidth;
  const ch = card.offsetHeight;
  // A side tab: tall, narrow and touching the screen edge. The card goes beside it when it fits
  const atEdge = r.left < 4 || r.right > innerWidth - 4;
  const sideTab = atEdge && r.height > r.width * 1.5 && innerWidth - r.width - pad - gap - margin >= cw;
  let spotTop = r.top - pad;
  let spotBottom = r.bottom + pad;
  const roomBelow = innerHeight - spotBottom - gap - margin >= ch;
  const roomAbove = spotTop - gap - margin >= ch;
  if (!sideTab && !roomBelow && !roomAbove) {
    // A tall feature: light up the part on screen and keep the card just under it
    spotTop = Math.max(spotTop, margin);
    spotBottom = Math.max(spotTop + 40, Math.min(spotBottom, innerHeight - ch - gap - margin));
  }
  const radius = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 8;
  spot.style.cssText = `top:${spotTop}px;left:${r.left - pad}px;width:${r.width + pad * 2}px;height:${spotBottom - spotTop}px;border-radius:${radius + pad}px`;

  let top = roomBelow || !roomAbove ? spotBottom + gap : spotTop - gap - ch; // below if it fits, else above
  let left = r.left + r.width / 2 - cw / 2;
  if (sideTab) {
    left = r.left < 80 ? r.right + pad + gap : r.left - pad - gap - cw;
    top = Math.max(margin, Math.min(innerHeight - ch - margin, r.top + r.height / 2 - ch / 2));
  }
  top = Math.max(margin, Math.min(innerHeight - ch - margin, top));
  left = Math.max(margin, Math.min(innerWidth - cw - margin, left));
  card.style.cssText = `top:${top}px;left:${left}px`;
  if (instant) {
    void spot.offsetWidth; // apply the new place before gliding is switched back on
    tourState.root.classList.remove("no-glide");
  }
}

document.querySelectorAll("[data-tour-start]").forEach(btn => btn.addEventListener("click", e => {
  e.preventDefault();
  startTour();
}));

// -------------------------------------------------------------------------
// The offer pill: "New to this page? Take a quick tour." at the top of the screen, on every
// visit to a page with a tour, until that page's tour has been taken. Right after the welcome /
// Tailor page it says "Welcome! Want a quick tour of the site?" instead. It hides itself after
// 15 seconds (the bar shrinks to show the time left; pointing at it or tabbing into it pauses
// the timer). The Tour tab on the side starts the same tour at any time.
// -------------------------------------------------------------------------
let tourOffer = null;

function tourTakenPages() {
  try { return JSON.parse(localStorage.getItem(TOUR_TAKEN_KEY) || "[]"); } catch (e) { return []; }
}
function tourMarkTaken(page) {
  const taken = tourTakenPages();
  if (taken.includes(page)) return;
  try { localStorage.setItem(TOUR_TAKEN_KEY, JSON.stringify([...taken, page])); } catch (e) { /* not kept: offered again */ }
}

// Set by the Tailor page when it sends the visitor on (read once): "welcome" after the first visit
function takeWelcomeFlag() {
  try {
    const v = sessionStorage.getItem("moustaqbili_offer_tour");
    sessionStorage.removeItem("moustaqbili_offer_tour");
    return v;
  } catch (e) { return null; }
}

function initTourOffer() {
  if (new URLSearchParams(location.search).get("tour") === "1") return; // the tour is starting anyway
  if (document.documentElement.classList.contains("tl-off")) return;  // a page that was not picked: nothing to show
  // Just left the Tailor page: start the tour at once (a page without a tour of its own suggests the home tour)
  if (takeWelcomeFlag()) { if (tourUsable()) startTour(); else showTourOffer("tour_offer_home_text"); return; }
  const page = currentPageFile();
  if (!tourUsable() || tourTakenPages().includes(page)) return;
  showTourOffer("tour_offer_text");
}

// After the major / grade questions on the home page close without starting the tour
function offerSiteTour() {
  if (tourState || tourOffer || !pageTour() || tourTakenPages().includes(currentPageFile())) return;
  setTimeout(() => showTourOffer("tour_offer_home_text"), 500); // after the questions have faded away
}

function showTourOffer(textKey) {
  if (tourState || tourOffer) return;
  const pill = document.createElement("div");
  pill.className = "tour-offer";
  pill.setAttribute("role", "region");
  pill.innerHTML = `
    <span class="tour-badge"></span>
    <p class="tour-offer-text" aria-live="polite"></p>
    <button type="button" class="tour-offer-btn" data-offer-start></button>
    <button type="button" class="tour-offer-close" data-offer-close><span aria-hidden="true">&times;</span></button>
    <span class="tour-offer-timer" aria-hidden="true"><i></i></span>`;
  const label = () => {
    pill.setAttribute("aria-label", t('tour_offer_label'));
    pill.querySelector(".tour-badge").textContent = t('tour_suggested');
    pill.querySelector(".tour-offer-text").textContent = t(textKey);
    pill.querySelector("[data-offer-start]").textContent = t('tour_offer_btn');
    pill.querySelector("[data-offer-close]").setAttribute("aria-label", t('tour_offer_close'));
  };
  label();
  document.body.appendChild(pill);
  pill.querySelector(".tour-offer-timer i").style.animationDuration = `${TOUR_OFFER_SECONDS}s`;

  let left = TOUR_OFFER_SECONDS * 1000;
  let started = Date.now();
  let timer = setTimeout(hideTourOffer, left);
  const pause = () => {
    if (!timer) return;
    clearTimeout(timer); timer = null;
    left -= Date.now() - started;
    pill.classList.add("is-paused");
  };
  const resume = () => {
    if (timer || !tourOffer) return;
    if (pill.matches(":hover") || pill.contains(document.activeElement)) return;
    started = Date.now();
    timer = setTimeout(hideTourOffer, Math.max(0, left));
    pill.classList.remove("is-paused");
  };
  pill.addEventListener("mouseenter", pause);
  pill.addEventListener("mouseleave", resume);
  pill.addEventListener("focusin", pause);
  pill.addEventListener("focusout", () => setTimeout(resume, 0));
  // A page without its own tour opens the home page tour
  pill.querySelector("[data-offer-start]").addEventListener("click", () => tourUsable() ? startTour() : (location.href = "index.html?tour=1"));
  pill.querySelector("[data-offer-close]").addEventListener("click", hideTourOffer);
  window.addEventListener("languageChanged", label);
  tourOffer = { pill, stop: () => { clearTimeout(timer); window.removeEventListener("languageChanged", label); } };
  requestAnimationFrame(() => requestAnimationFrame(() => pill.classList.add("is-in")));
}

function hideTourOffer() {
  if (!tourOffer) return;
  const { pill, stop } = tourOffer;
  tourOffer = null;
  stop();
  pill.classList.remove("is-in");
  setTimeout(() => pill.remove(), 300);
}

// After the page has drawn itself, so the pill does not jump in while things move.
// Straight from the Tailor page the tour starts almost at once.
window.addEventListener("load", () => setTimeout(initTourOffer, sessionStorageHas("moustaqbili_offer_tour") ? 150 : 800));
function sessionStorageHas(key) {
  try { return !!sessionStorage.getItem(key); } catch (e) { return false; }
}

// The "Tour" tab on pages without their own tour opens index.html?tour=1: start once the page has settled
(function startFromLink() {
  const params = new URLSearchParams(location.search);
  if (params.get("tour") !== "1") return;
  params.delete("tour");
  history.replaceState(null, "", location.pathname + (params.toString() ? `?${params}` : "") + location.hash);
  window.addEventListener("load", () => setTimeout(startTour, 300));
})();

window.startTour = startTour;
window.hasPageTour = () => tourUsable();
window.offerSiteTour = offerSiteTour;
window.pageTour = pageTour; // this page's tour plan (handy for checking a tour in the console)
window.tourSeen = tourSeen;
