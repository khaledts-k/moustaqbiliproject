/**
 * moustaqbili | مستقبلي
 * 1. The welcome screen is required: until a visitor has chosen what they want to see on the
 *    Tailor page (tailor.html), every page sends them there first. Afterwards the Tailor page
 *    sends them back to the page they asked for (?next=...).
 *    The two tutorials that follow the picks (app.js) are required too, once.
 * 2. ONLY the picked features show up: sections that were not picked (and links to them)
 *    are hidden, and a page nobody picked is hidden behind a short notice (app.js draws it).
 *    The rules are explained at the top of tailor-data.js, which loads just before this file.
 *
 * Runs in each page's <head>, before anything is drawn, so nothing flashes on screen.
 * Not loaded on the 404 and statistics pages; the Tailor page itself is skipped below.
 * If this browser cannot remember the picks (storage blocked), everything shows.
 *
 * Other scripts ask window.TAILOR:
 *   TAILOR.pageAllowed("qudrat.html")       is this page on the student's site?
 *   TAILOR.allowed("qudrat.html#rules")     is this page, and this section of it, on the site?
 *   TAILOR.picked("c-gpa")                  was this sub-feature picked?
 */
(function () {
  var page = location.pathname.split("/").pop() || "index.html";
  var features = window.TAILOR_FEATURES || [];
  var subs = [];
  features.forEach(function (f) { subs = subs.concat(f.subs); });

  var saved = null, storage = true;
  try {
    localStorage.setItem("moustaqbili_test", "1");
    localStorage.removeItem("moustaqbili_test");
    saved = JSON.parse(localStorage.getItem("moustaqbili_tailor") || "null");
  } catch (e) { storage = false; }
  var active = storage && !!(saved && saved.done); // false: everything shows
  var picks = active ? (saved.picks || []).slice() : [];
  // A pick also brings what it needs to work (needs: [...] in tailor-data.js), even in picks saved before
  for (var i = 0; i < picks.length; i++) {
    subs.forEach(function (s) {
      if (s.id === picks[i]) (s.needs || []).forEach(function (n) { if (picks.indexOf(n) < 0) picks.push(n); });
    });
  }

  var pageOf = function (url) { return (String(url).split("#")[0].split("?")[0]) || "index.html"; };
  var idsOf = function (sub) {
    var hash = sub.url.split("#")[1];
    return (hash ? [hash] : []).concat(sub.ids || []);
  };
  var picked = function (id) { return !active || picks.indexOf(id) >= 0; };
  var onPage = function (p) { return subs.filter(function (s) { return pageOf(s.url) === p; }); };

  // The home page, and pages no pick points to, are always there
  function pageAllowed(url) {
    var p = pageOf(url);
    if (!active || p === "index.html") return true;
    var mine = onPage(p);
    return !mine.length || mine.some(function (s) { return picked(s.id); });
  }
  // A section shows if no pick controls it, or one of the picks that controls it was picked
  function sectionShown(p, id) {
    var controls = onPage(p).filter(function (s) { return idsOf(s).indexOf(id) >= 0; });
    return !controls.length || controls.some(function (s) { return picked(s.id); });
  }
  function allowed(url) {
    var hash = String(url).split("#")[1];
    return pageAllowed(url) && (!hash || sectionShown(pageOf(url), hash));
  }
  window.TAILOR = { active: active, picked: picked, pageAllowed: pageAllowed, allowed: allowed,
    shown: function (id) { return sectionShown(page, id); } };

  if (page === "tailor.html" || page === "stats.html" || page === "404.html" || page === "search.html") return;

  // First visit (nothing picked yet): the welcome screen first
  if (storage && !active) {
    location.replace("tailor.html?next=" + encodeURIComponent(page + location.search + location.hash));
    return;
  }
  if (!active) return;
  // The two short tutorials after the picks (hold to explain, the red lasso) are required once.
  // Picks saved before they existed: back to the Tailor page, which opens at the tutorials.
  // Keep the 1 in step with TUT_VERSION in app.js.
  if (!(saved.tut >= 1)) {
    location.replace("tailor.html?next=" + encodeURIComponent(page + location.search + location.hash));
    return;
  }

  // Hide what was not picked, with a style sheet, so it works for sections the scripts draw later too
  var rules = [];
  var hidden = [];
  onPage(page).forEach(function (s) {
    idsOf(s).forEach(function (id) { if (!sectionShown(page, id) && hidden.indexOf(id) < 0) hidden.push(id); });
  });
  hidden.forEach(function (id) { rules.push("#" + id + ", a[href=\"#" + id + "\"]"); });
  var hideCss = rules.length ? rules.join(",\n") + " { display: none !important; }\n" : "";
  // data-tailor="a b": shown only if a or b was picked
  hideCss += "[data-tailor]" + picks.map(function (id) { return ":not([data-tailor~=\"" + id + "\"])"; }).join("") + " { display: none !important; }\n";
  // A page that was not picked: its content is hidden; app.js shows a notice instead
  if (!pageAllowed(page)) {
    document.documentElement.classList.add("tl-off");
    hideCss += "html.tl-off main { display: none !important; }\n";
  }
  var style = document.createElement("style");
  style.id = "tailor-hide";
  style.textContent = hideCss;
  document.head.appendChild(style);
})();
