// Runs every question in questions.js through the site's real search and scores the first answer.
document.addEventListener("DOMContentLoaded", () => {
  const index = buildSearchIndex();
  searchIndexCache = index;
  // Addresses write a space as "+" or "%20": compare them as plain text
  const plain = url => decodeURIComponent(String(url || "").replace(/\+/g, " "));
  const addressOf = code => code.startsWith("major:") ? `major=${code.slice(6)}`
    : code.startsWith("question:") ? `clarifications.html#${code.slice(9)}`
    : code.replace(/^page:/, "");
  // The order of the parts after "?" does not matter, and extra parts (like step=3) are fine
  const pointsTo = (url, code) => {
    const want = addressOf(code);
    const [page, query] = code.startsWith("major:") ? ["results.html", want] : want.split("?");
    if (!query) return plain(url) === page;
    const [atPage, atQuery = ""] = plain(url).split("?");
    const have = atQuery.split("&");
    return atPage === page && query.split("&").every(part => have.includes(part));
  };

  let passed = 0;
  const body = document.getElementById("test-rows");
  for (const [question, ...right] of window.SEARCH_TESTS) {
    const typo = !right.length || right.some(code => code !== "none" && !index.some(e => pointsTo(e.url, code)));
    let shown = "Search crashed", url = "", ok = false;
    try {
      const answer = searchAnswer(question, searchSite(question, index));
      shown = answer?.title || "No answer";
      url = answer?.url || "";
      ok = !typo && (right.includes("none") ? !answer || answer.title === t("ans_none_title") : right.some(code => pointsTo(url, code)));
    } catch (error) {
      console.error(question, error);
    }
    if (ok) passed++;

    const row = body.insertRow();
    row.className = ok ? "pass" : "fail";
    for (const text of [typo ? "Check the list" : ok ? "Pass" : "Fail", question, shown, right.join(", ")]) {
      const cell = row.insertCell();
      cell.dir = "auto";
      cell.textContent = text;
    }
    row.cells[2].title = url;
  }
  document.getElementById("test-score").textContent = `${passed} of ${window.SEARCH_TESTS.length} passed`;
});
