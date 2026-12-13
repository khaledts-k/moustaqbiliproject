"""
moustaqbili backend: serves the website and counts visits anonymously.

Run on your computer (see backend/README.md):
    backend/.venv/Scripts/python backend/main.py
then open http://localhost:8080

Addresses ("endpoints") it answers:
    GET  /<page>          the website's own files (index.html, assets/...)
    POST /api/visit       the page sends {page, lang} once per page load
    POST /api/feedback    the "Was this helpful?" box sends {page, vote, comment}
    GET  /api/stats       the totals, only with the secret key (header X-Stats-Key)
    GET  /api/fix         the Fix! page: every part of the site a student lassoed as confusing
    POST /api/fix         the red lasso sends {page, selector, text, section, title, kind, note, lang}
    POST /api/fix/<id>/vote   {vote: "up" | "down" | null}: agree / disagree it is confusing (one vote each)
    GET    /api/fix/check   is this the Fix! editor password? (header X-Fix-Key)
    PATCH  /api/fix/<id>  the team edits a report's text, note, section or kind (header X-Fix-Key)
    DELETE /api/fix/<id>  the team removes a report (header X-Fix-Key), for example a rude note
    These three are used by the hidden team page Reimann.html.

Settings (environment variables):
    STATS_STORE    "local" (default) saves to backend/local-data.json; "firestore" uses Google Cloud
    VISITOR_SALT   secret text mixed into visitor IDs before they are saved (set one online)
    STATS_KEY      password for /api/stats. Empty = /api/stats is switched off
    FIX_KEY        password for editing / deleting Fix! reports (Reimann.html). Empty = switched off
    PORT           port to listen on (Cloud Run sets this itself)
"""

import hashlib
import hmac
import os
import re
import secrets
from datetime import datetime, timedelta, timezone

from flask import Flask, abort, jsonify, request, send_from_directory

from store import FirestoreStore, LocalStore

BACKEND_DIR = os.path.dirname(os.path.abspath(__file__))
SITE_ROOT = os.path.dirname(BACKEND_DIR)  # the website files sit one folder up

STORE_KIND = os.environ.get("STATS_STORE", "local")
VISITOR_SALT = os.environ.get("VISITOR_SALT", "local-testing-only")
STATS_KEY = os.environ.get("STATS_KEY", "local" if STORE_KIND == "local" else "")
# Its own password, kept out of the code: set FIX_KEY on Cloud Run (and in the local launch settings)
FIX_KEY = os.environ.get("FIX_KEY", "")

KUWAIT = timezone(timedelta(hours=3))  # Kuwait has no daylight saving time
COOKIE = "mq_vid"
COOKIE_DAYS = 365
# Devices that open stats.html get this cookie too. They are the team, so their visits
# to any page are not counted from then on. Browsers keep a cookie for 400 days at most;
# it is renewed every time the stats page is opened.
TEAM_COOKIE = "mq_team"
TEAM_COOKIE_DAYS = 400

# Only these kinds of file are sent to browsers. Everything else (Python code,
# README, settings, the data file) stays private even if someone guesses its name.
PUBLIC_TYPES = {".html", ".js", ".css", ".png", ".jpg", ".jpeg", ".svg", ".webp", ".ico",
                ".mp4", ".webm", ".json", ".woff", ".woff2", ".txt", ".xml"}
PRIVATE_FOLDERS = {"backend", "scripts"}

# The pages that can be counted: every .html file in the site folder ("results.html" -> "results")
PAGES = {f[:-5] for f in os.listdir(SITE_ROOT) if f.endswith(".html")}

BOT_WORDS = re.compile(r"bot|crawl|spider|slurp|preview|headless|lighthouse", re.I)

store = FirestoreStore() if STORE_KIND == "firestore" else LocalStore(os.path.join(BACKEND_DIR, "local-data.json"))

app = Flask(__name__, static_folder=None)
app.config["MAX_CONTENT_LENGTH"] = 8 * 1024  # stats messages are tiny; refuse anything big


def today():
    return datetime.now(KUWAIT).strftime("%Y-%m-%d")


def page_key(value):
    """'results.html' or '/results.html' -> 'results'. None if it is not one of our pages."""
    name = str(value or "").strip("/").split("/")[-1] or "index.html"
    if name.endswith(".html"):
        name = name[:-5]
    return name if name in PAGES else None


def visitor_id():
    """The visitor's random cookie, or a new one. Returns (cookie value, is_new)."""
    vid = request.cookies.get(COOKIE, "")
    if re.fullmatch(r"[0-9a-f]{32}", vid):
        return vid, False
    return secrets.token_hex(16), True


def hashed(vid):
    """Scramble the cookie with the secret salt, so the database never holds the real cookie."""
    return hmac.new(VISITOR_SALT.encode(), vid.encode(), hashlib.sha256).hexdigest()[:24]


def is_https():
    return request.headers.get("X-Forwarded-Proto", request.scheme) == "https"


def reply(body, vid, is_new, status=200):
    resp = jsonify(body)
    resp.status_code = status
    resp.headers["Cache-Control"] = "no-store"
    if is_new:
        resp.set_cookie(COOKIE, vid, max_age=COOKIE_DAYS * 86400, httponly=True, samesite="Lax", secure=is_https())
    return resp


@app.post("/api/visit")
def api_visit():
    data = request.get_json(silent=True) or {}
    page = page_key(data.get("page"))
    lang = data.get("lang") if data.get("lang") in ("en", "ar") else "en"
    if not page:
        return jsonify(ok=False, error="unknown page"), 400
    vid, is_new = visitor_id()
    is_team = request.cookies.get(TEAM_COOKIE) == "1"
    if not is_team and not BOT_WORDS.search(request.headers.get("User-Agent", "")):
        store.record_visit(today(), hashed(vid), page, lang)
    return reply({"ok": True}, vid, is_new)


@app.post("/api/feedback")
def api_feedback():
    data = request.get_json(silent=True) or {}
    page = page_key(data.get("page"))
    vote = data.get("vote") if data.get("vote") in ("yes", "no") else None
    comment = str(data.get("comment") or "").strip()[:1000]
    if not page or (not vote and not comment):
        return jsonify(ok=False, error="nothing to save"), 400
    vid, is_new = visitor_id()
    record = {"page": page, "vote": vote, "comment": comment,
              "updated": datetime.now(timezone.utc).isoformat(timespec="seconds")}
    store.save_feedback(hashed(vid), page, record)
    return reply({"ok": True}, vid, is_new)


# ---------------------------------------------------------------------------
# The Fix! page (fix.html): parts of the site students found confusing.
# Only short text is kept (what was lassoed, an optional note of up to 200 characters),
# never names or emails. Each visitor can send FIX_PER_DAY reports a day.
# ---------------------------------------------------------------------------
FIX_PER_DAY = 20
FIX_KINDS = {"flag", "phone", "email", "link", "button", "fold", "field", "heading", "picture", "bar", "panel", "box", "cell", "text"}


def clean(value, limit):
    """Plain one-line text, cut to `limit` characters (the page escapes it again when it shows it)."""
    return re.sub(r"\s+", " ", str(value or "")).strip()[:limit]


def fix_public(item, me):
    """What the browser may see: counts instead of who voted, and this visitor's own vote."""
    votes = item.get("votes") or {}
    return {"id": item["id"], "page": item["page"], "selector": item.get("selector", ""),
            "text": item.get("text", ""), "section": item.get("section", ""), "title": item.get("title", ""),
            "kind": item.get("kind", "text"), "note": item.get("note", ""), "lang": item.get("lang", "en"),
            "created": item.get("created", ""), "edited": item.get("edited", ""),
            "up": sum(1 for v in votes.values() if v == "up"),
            "down": sum(1 for v in votes.values() if v == "down"),
            "mine": votes.get(me)}


@app.get("/api/fix")
def api_fix_list():
    vid, is_new = visitor_id()
    me = hashed(vid)
    items = [fix_public(it, me) for it in store.list_fix(300)]
    return reply({"ok": True, "items": items}, vid, is_new)


@app.post("/api/fix")
def api_fix_add():
    data = request.get_json(silent=True) or {}
    page = page_key(data.get("page"))
    text = clean(data.get("text"), 300)
    if not page or not text:
        return jsonify(ok=False, error="nothing to save"), 400
    vid, is_new = visitor_id()
    me = hashed(vid)
    if BOT_WORDS.search(request.headers.get("User-Agent", "")):
        return reply({"ok": False, "error": "not saved"}, vid, is_new, 400)
    kind = data.get("kind") if data.get("kind") in FIX_KINDS else "text"
    record = {"id": secrets.token_hex(8), "page": page, "selector": clean(data.get("selector"), 300),
              "text": text, "section": clean(data.get("section"), 120), "title": clean(data.get("title"), 80),
              "kind": kind, "note": clean(data.get("note"), 200),
              "lang": data.get("lang") if data.get("lang") in ("en", "ar") else "en",
              "created": datetime.now(timezone.utc).isoformat(timespec="seconds"),
              "votes": {me: "up"}}  # whoever sends it agrees it is confusing
    if not store.add_fix(record, me, today(), FIX_PER_DAY):
        return reply({"ok": False, "error": "too many today"}, vid, is_new, 429)
    return reply({"ok": True, "id": record["id"]}, vid, is_new)


@app.post("/api/fix/<fix_id>/vote")
def api_fix_vote(fix_id):
    if not re.fullmatch(r"[0-9a-f]{16}", fix_id):
        return jsonify(ok=False, error="unknown report"), 404
    data = request.get_json(silent=True) or {}
    vote = data.get("vote") if data.get("vote") in ("up", "down") else None
    vid, is_new = visitor_id()
    me = hashed(vid)
    item = store.vote_fix(fix_id, me, vote)
    if not item:
        return reply({"ok": False, "error": "unknown report"}, vid, is_new, 404)
    out = fix_public(item, me)
    return reply({"ok": True, "up": out["up"], "down": out["down"], "mine": out["mine"]}, vid, is_new)


def team_only():
    """Stop here unless the request carries the Fix! editor password (FIX_KEY)."""
    given = request.headers.get("X-Fix-Key", "")
    if not FIX_KEY or not hmac.compare_digest(given, FIX_KEY):
        abort(403)


@app.get("/api/fix/check")
def api_fix_check():
    team_only()
    resp = jsonify(ok=True)
    resp.headers["Cache-Control"] = "no-store"
    return resp


@app.patch("/api/fix/<fix_id>")
def api_fix_edit(fix_id):
    team_only()
    if not re.fullmatch(r"[0-9a-f]{16}", fix_id):
        abort(404)
    data = request.get_json(silent=True) or {}
    fields = {}
    for name, limit in (("text", 300), ("note", 200), ("section", 120)):
        if name in data:
            fields[name] = clean(data[name], limit)
    if "kind" in data and data["kind"] in FIX_KINDS:
        fields["kind"] = data["kind"]
    if "text" in fields and not fields["text"]:
        return jsonify(ok=False, error="the text cannot be empty"), 400
    if not fields:
        return jsonify(ok=False, error="nothing to change"), 400
    fields["edited"] = datetime.now(timezone.utc).isoformat(timespec="seconds")
    item = store.edit_fix(fix_id, fields)
    if not item:
        abort(404)
    out = fix_public(item, "")
    out["edited"] = item.get("edited", "")
    resp = jsonify(ok=True, item=out)
    resp.headers["Cache-Control"] = "no-store"
    return resp


@app.delete("/api/fix/<fix_id>")
def api_fix_delete(fix_id):
    team_only()
    if not re.fullmatch(r"[0-9a-f]{16}", fix_id):
        abort(404)
    store.delete_fix(fix_id)
    return jsonify(ok=True)


@app.get("/api/stats")
def api_stats():
    given = request.headers.get("X-Stats-Key", "")
    if not STATS_KEY or not hmac.compare_digest(given, STATS_KEY):
        abort(403)
    try:
        n = max(1, min(int(request.args.get("days", 30)), 366))
    except ValueError:
        n = 30
    now = datetime.now(KUWAIT)
    dates = [(now - timedelta(days=i)).strftime("%Y-%m-%d") for i in range(n)]
    days, feedback = store.get_stats(dates)
    totals = {"visitors": sum(d.get("visitors", 0) for d in days),
              "helpful_yes": sum(1 for f in feedback if f.get("vote") == "yes"),
              "helpful_no": sum(1 for f in feedback if f.get("vote") == "no")}
    resp = jsonify(totals=totals, days=days, feedback=feedback)
    resp.headers["Cache-Control"] = "no-store"
    return resp


@app.get("/", defaults={"path": "index.html"})
@app.get("/<path:path>")
def site_file(path):
    parts = path.split("/")
    ext = os.path.splitext(path)[1].lower()
    if parts[0] in PRIVATE_FOLDERS or any(p.startswith(".") for p in parts) or ext not in PUBLIC_TYPES:
        return not_found(None)
    if not os.path.isfile(os.path.join(SITE_ROOT, *parts)):
        return not_found(None)
    resp = send_from_directory(SITE_ROOT, path)
    # Short cache, so a new upload shows up within minutes
    resp.headers["Cache-Control"] = "public, max-age=300"
    if path in ("stats.html", "Reimann.html"):
        # Opening a team page marks this device as the team's: its visits stop counting
        resp.headers["Cache-Control"] = "no-store"
        resp.set_cookie(TEAM_COOKIE, "1", max_age=TEAM_COOKIE_DAYS * 86400, httponly=True, samesite="Lax", secure=is_https())
    return resp


@app.errorhandler(404)
def not_found(_error):
    resp = send_from_directory(SITE_ROOT, "404.html")
    resp.status_code = 404
    return resp


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 8080))
    print(f"moustaqbili: http://localhost:{port}  (saving stats to: {STORE_KIND})")
    app.run(host="127.0.0.1", port=port, debug=False)
