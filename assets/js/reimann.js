/**
 * moustaqbili | مستقبلي
 * The hidden team page Reimann.html: edit or delete Fix! reports (the red lasso, spotlight.js).
 *
 * 1. Type the Fix! editor password (FIX_KEY on the backend, its own password, not the stats one).
 *    It is remembered until the tab is closed.
 * 2. Every report shows as a box you can change: the text that was lassoed, the student's note,
 *    the section name and the kind. "Save" sends only that box; "Delete" asks first.
 * Every change goes to the backend with the password (header X-Fix-Key):
 *   PATCH /api/fix/<id>   and   DELETE /api/fix/<id>   (backend/main.py)
 * English only: this page is for the team.
 */
(function () {
  const KEY_STORE = "moustaqbili_fix_key";
  const KINDS = ["text", "box", "cell", "phone", "email", "link", "button", "fold", "field", "heading", "picture", "flag", "bar", "panel"];
  const state = { key: "", items: [], query: "" };

  const form = document.getElementById("rm-form");
  const root = document.getElementById("rm-root");
  if (!form || !root) return;

  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const note = (text, kind = "amber") => `<p class="rm-msg rm-msg-${kind}">${esc(text)}</p>`;
  const when = iso => { try { return iso ? new Date(iso).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" }) : ""; } catch (e) { return ""; } };

  async function call(method, path, body) {
    let res = null;
    try {
      res = await fetch(path, {
        method, cache: "no-store",
        headers: { "X-Fix-Key": state.key, ...(body ? { "Content-Type": "application/json" } : {}) },
        body: body ? JSON.stringify(body) : undefined
      });
    } catch (e) { /* no backend at this address */ }
    if (res && res.status === 403) throw Object.assign(new Error("wrong password"), { wrongKey: true });
    if (!res || !(res.headers.get("Content-Type") || "").includes("json")) throw new Error("The server could not be reached. This page only works on the live site or with the backend running.");
    const out = await res.json();
    if (!res.ok || out.ok === false) throw new Error(out.error || `Error ${res.status}`);
    return out;
  }

  // Check the password, then load every report
  async function open() {
    state.key = form.elements.key.value.trim();
    if (!state.key) { form.elements.key.focus(); return; }
    root.innerHTML = `<p class="text-sm text-slate-600">Loading...</p>`;
    try {
      await call("GET", "/api/fix/check");
      const out = await call("GET", "/api/fix");
      state.items = out.items || [];
      try { sessionStorage.setItem(KEY_STORE, state.key); } catch (e) { /* not kept: type it again */ }
      render();
    } catch (e) {
      if (e.wrongKey) { try { sessionStorage.removeItem(KEY_STORE); } catch (err) { /* nothing kept */ } }
      root.innerHTML = note(e.wrongKey ? "Wrong password." : e.message);
    }
  }

  function render() {
    const q = state.query.toLowerCase();
    const items = state.items.filter(it => !q || [it.text, it.note, it.section, it.page].join(" ").toLowerCase().includes(q));
    root.innerHTML = `
      <div class="rm-bar">
        <input type="search" id="rm-search" class="score-input" placeholder="Search reports" value="${esc(state.query)}" aria-label="Search reports">
        <p class="text-sm text-slate-600">${items.length} of ${state.items.length} reports</p>
        <button type="button" class="tailor-btn" data-rm-reload>Reload</button>
      </div>
      ${items.length ? `<div class="rm-list">${items.map(box).join("")}</div>` : `<p class="fix-empty">${state.items.length ? "No report matches that search." : "No reports yet."}</p>`}`;
    const search = root.querySelector("#rm-search");
    search.addEventListener("input", () => {
      state.query = search.value;
      const at = search.selectionStart;
      render();
      const again = root.querySelector("#rm-search");
      again.focus();
      again.setSelectionRange(at, at);
    });
    root.querySelector("[data-rm-reload]").addEventListener("click", open);
    root.querySelectorAll(".rm-box").forEach(wire);
  }

  function box(it) {
    const file = String(it.page).replace(/\.html$/, "");
    const id = esc(it.id);
    return `
      <form class="rm-box" data-id="${id}">
        <div class="rm-box-top">
          <span class="fix-chip">${esc(file)}.html</span>
          <span class="text-xs text-slate-500">Sent ${esc(when(it.created))}${it.edited ? ` · edited ${esc(when(it.edited))}` : ""}</span>
          <span class="text-xs text-slate-600 rm-votes">Thumbs up ${Number(it.up) || 0} · down ${Number(it.down) || 0}</span>
          <a class="fix-see" href="${esc(file)}.html?fixsel=${encodeURIComponent(it.selector || "")}" target="_blank" rel="noopener">See it on the page</a>
        </div>
        <label class="rm-field"><span>What was lassoed (shown as the quote)</span>
          <textarea name="text" rows="2" maxlength="300" required>${esc(it.text)}</textarea></label>
        <label class="rm-field"><span>Student's note</span>
          <textarea name="note" rows="2" maxlength="200">${esc(it.note)}</textarea></label>
        <div class="rm-row">
          <label class="rm-field"><span>Section</span>
            <input name="section" maxlength="120" value="${esc(it.section)}"></label>
          <label class="rm-field rm-kind"><span>Kind</span>
            <select name="kind">${KINDS.map(k => `<option value="${k}" ${it.kind === k ? "selected" : ""}>${k}</option>`).join("")}</select></label>
        </div>
        <div class="rm-actions">
          <button type="submit" class="rm-save">Save</button>
          <button type="button" class="rm-delete" data-rm-delete>Delete</button>
          <span class="rm-status" role="status"></span>
        </div>
      </form>`;
  }

  function wire(el) {
    const id = el.dataset.id;
    const status = el.querySelector(".rm-status");
    const say = (text, ok) => { status.textContent = text; status.className = `rm-status ${ok ? "is-ok" : "is-bad"}`; };
    el.addEventListener("submit", async e => {
      e.preventDefault();
      const body = { text: el.elements.text.value, note: el.elements.note.value, section: el.elements.section.value, kind: el.elements.kind.value };
      say("Saving...", true);
      try {
        const out = await call("PATCH", `/api/fix/${encodeURIComponent(id)}`, body);
        const i = state.items.findIndex(x => x.id === id);
        if (i >= 0) state.items[i] = { ...state.items[i], ...out.item };
        say("Saved.", true);
      } catch (err) { say(err.wrongKey ? "Wrong password: open the page again." : err.message, false); }
    });
    el.querySelector("[data-rm-delete]").addEventListener("click", async () => {
      const text = el.elements.text.value.slice(0, 80);
      if (!confirm(`Delete this report for good?\n\n"${text}"\n\nThis cannot be undone.`)) return;
      say("Deleting...", true);
      try {
        await call("DELETE", `/api/fix/${encodeURIComponent(id)}`);
        state.items = state.items.filter(x => x.id !== id);
        render();
      } catch (err) { say(err.wrongKey ? "Wrong password: open the page again." : err.message, false); }
    });
  }

  form.addEventListener("submit", e => { e.preventDefault(); open(); });
  try {
    const saved = sessionStorage.getItem(KEY_STORE);
    if (saved) { form.elements.key.value = saved; open(); }
  } catch (e) { /* not kept: type it again */ }
})();
