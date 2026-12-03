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

Settings (environment variables):
    STATS_STORE    "local" (default) saves to backend/local-data.json; "firestore" uses Google Cloud
    VISITOR_SALT   secret text mixed into visitor IDs before they are saved (set one online)
    STATS_KEY      password for /api/stats. Empty = /api/stats is switched off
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
    if path == "stats.html":
        # Opening the stats page marks this device as the team's: its visits stop counting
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
