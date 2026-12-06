/**
 * moustaqbili | مستقبلي
 * The welcome screen is required: until a visitor has chosen what they want to see on the
 * Tailor page (tailor.html), every page sends them there first. Afterwards the Tailor page
 * sends them back to the page they asked for (?next=...).
 *
 * Runs in each page's <head>, before anything is drawn, so the page never flashes.
 * Not loaded on the 404 and statistics pages; the Tailor page itself is skipped below.
 * If this browser cannot remember the picks (storage blocked), nobody is locked out.
 */
(function () {
  var page = location.pathname.split("/").pop() || "index.html";
  if (page === "tailor.html" || page === "stats.html" || page === "404.html" || page === "search.html") return;
  try {
    localStorage.setItem("moustaqbili_test", "1");
    localStorage.removeItem("moustaqbili_test");
    var saved = JSON.parse(localStorage.getItem("moustaqbili_tailor") || "null");
    if (saved && saved.done) return;
  } catch (e) { return; }
  location.replace("tailor.html?next=" + encodeURIComponent(page + location.search + location.hash));
})();
