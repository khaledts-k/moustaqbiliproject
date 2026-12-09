"""
Where the statistics are saved.

Two "stores" do the same job in different places:
- LocalStore saves to backend/local-data.json, for testing on your own computer.
- FirestoreStore saves to Firestore, Google Cloud's database, when the site is online.

main.py picks one with the STATS_STORE setting ("local" or "firestore").

What is saved (no names, emails or IP addresses):
- days/<date>: for each day (Kuwait time)
    visitors      how many different visitors came
    views.<page>  how many different visitors opened each page
    hits.<page>   how many times each page was opened, repeats included
    lang.<en|ar>  which language each visitor used first that day
- seen/<date>_<visitor>: which pages one visitor already opened today, so they count once.
  Only needed for a day or two (Firestore deletes them after "expires", see README).
- feedback/<visitor>_<page>: one answer per visitor per page. Sending again replaces it.
- fix/<id>: one report from the red lasso (the Fix! page): page, what was lassoed, an optional
  note, and votes {<visitor>: "up" | "down"}.
- fixlimit/<date>_<visitor>: how many reports one visitor sent that day (the daily limit).

<visitor> is a scrambled (hashed) form of the cookie, so the database never holds the cookie itself.
"""

import json
import os
import threading
from datetime import datetime, timedelta, timezone


class LocalStore:
    def __init__(self, path):
        self.path = path
        self.lock = threading.Lock()
        try:
            with open(path, encoding="utf-8") as f:
                self.data = json.load(f)
        except (FileNotFoundError, ValueError):
            self.data = {}
        for key in ("days", "seen", "feedback", "fix", "fixlimit"):
            self.data.setdefault(key, {})

    def _save(self):
        tmp = self.path + ".tmp"
        with open(tmp, "w", encoding="utf-8") as f:
            json.dump(self.data, f, ensure_ascii=False, indent=1)
        os.replace(tmp, self.path)

    def record_visit(self, date, visitor, page, lang):
        with self.lock:
            day = self.data["days"].setdefault(date, {"visitors": 0, "views": {}, "hits": {}, "lang": {}})
            seen_key = f"{date}_{visitor}"
            pages = self.data["seen"].get(seen_key)
            if pages is None:
                pages = self.data["seen"][seen_key] = []
                day["visitors"] += 1
                day["lang"][lang] = day["lang"].get(lang, 0) + 1
            day["hits"][page] = day["hits"].get(page, 0) + 1
            if page not in pages:
                pages.append(page)
                day["views"][page] = day["views"].get(page, 0) + 1
            # Forget "seen" lists from earlier days (dates sort as text: YYYY-MM-DD)
            self.data["seen"] = {k: v for k, v in self.data["seen"].items() if k[:10] >= date}
            self._save()

    def save_feedback(self, visitor, page, record):
        with self.lock:
            self.data["feedback"][f"{visitor}_{page}"] = record
            self._save()

    def add_fix(self, record, visitor, date, per_day):
        with self.lock:
            key = f"{date}_{visitor}"
            sent = self.data["fixlimit"].get(key, 0)
            if sent >= per_day:
                return False
            self.data["fixlimit"] = {k: v for k, v in self.data["fixlimit"].items() if k[:10] >= date}
            self.data["fixlimit"][key] = sent + 1
            self.data["fix"][record["id"]] = record
            self._save()
            return True

    def list_fix(self, limit):
        with self.lock:
            return sorted(self.data["fix"].values(), key=lambda r: r["created"], reverse=True)[:limit]

    def vote_fix(self, fix_id, visitor, vote):
        with self.lock:
            item = self.data["fix"].get(fix_id)
            if not item:
                return None
            votes = item.setdefault("votes", {})
            if vote:
                votes[visitor] = vote
            else:
                votes.pop(visitor, None)
            self._save()
            return item

    def edit_fix(self, fix_id, fields):
        with self.lock:
            item = self.data["fix"].get(fix_id)
            if not item:
                return None
            item.update(fields)
            self._save()
            return item

    def delete_fix(self, fix_id):
        with self.lock:
            self.data["fix"].pop(fix_id, None)
            self._save()

    def get_stats(self, dates):
        with self.lock:
            days = [{"date": d, **self.data["days"].get(d, {"visitors": 0, "views": {}, "hits": {}, "lang": {}})} for d in dates]
            feedback = sorted(self.data["feedback"].values(), key=lambda r: r["updated"], reverse=True)
        return days, feedback


class FirestoreStore:
    def __init__(self):
        # Imported here so local testing works without the Google library installed
        from google.cloud import firestore
        self.firestore = firestore
        self.db = firestore.Client()

    def record_visit(self, date, visitor, page, lang):
        fs = self.firestore
        day_ref = self.db.collection("days").document(date)
        seen_ref = self.db.collection("seen").document(f"{date}_{visitor}")

        @fs.transactional
        def run(tx):
            snap = seen_ref.get(transaction=tx)
            pages = (snap.to_dict() or {}).get("pages", []) if snap.exists else []
            update = {"hits": {page: fs.Increment(1)}}
            if not snap.exists:
                update["visitors"] = fs.Increment(1)
                update["lang"] = {lang: fs.Increment(1)}
            if page not in pages:
                update["views"] = {page: fs.Increment(1)}
                tx.set(seen_ref, {"pages": pages + [page], "expires": datetime.now(timezone.utc) + timedelta(days=2)})
            tx.set(day_ref, update, merge=True)

        run(self.db.transaction())

    def save_feedback(self, visitor, page, record):
        self.db.collection("feedback").document(f"{visitor}_{page}").set(record)

    def get_stats(self, dates):
        refs = [self.db.collection("days").document(d) for d in dates]
        found = {snap.id: snap.to_dict() for snap in self.db.get_all(refs) if snap.exists}
        days = [{"date": d, "visitors": 0, "views": {}, "hits": {}, "lang": {}, **found.get(d, {})} for d in dates]
        query = (self.db.collection("feedback")
                 .order_by("updated", direction=self.firestore.Query.DESCENDING)
                 .limit(500))
        feedback = [snap.to_dict() for snap in query.stream()]
        return days, feedback

    def add_fix(self, record, visitor, date, per_day):
        fs = self.firestore
        limit_ref = self.db.collection("fixlimit").document(f"{date}_{visitor}")
        fix_ref = self.db.collection("fix").document(record["id"])

        @fs.transactional
        def run(tx):
            snap = limit_ref.get(transaction=tx)
            sent = (snap.to_dict() or {}).get("sent", 0) if snap.exists else 0
            if sent >= per_day:
                return False
            tx.set(limit_ref, {"sent": sent + 1, "expires": datetime.now(timezone.utc) + timedelta(days=2)})
            tx.set(fix_ref, record)
            return True

        return run(self.db.transaction())

    def list_fix(self, limit):
        query = (self.db.collection("fix")
                 .order_by("created", direction=self.firestore.Query.DESCENDING)
                 .limit(limit))
        return [snap.to_dict() for snap in query.stream()]

    def vote_fix(self, fix_id, visitor, vote):
        ref = self.db.collection("fix").document(fix_id)
        if not ref.get().exists:
            return None
        # One field per visitor (votes.<visitor>), so two people voting at once never clash.
        # FieldPath quotes the visitor ID: Firestore refuses a bare name that starts with a digit,
        # which broke voting for most visitors before.
        from google.cloud.firestore_v1.field_path import FieldPath
        path = FieldPath("votes", visitor).to_api_repr()
        ref.update({path: vote if vote else self.firestore.DELETE_FIELD})
        snap = ref.get()
        return snap.to_dict() if snap.exists else None

    def edit_fix(self, fix_id, fields):
        ref = self.db.collection("fix").document(fix_id)
        if not ref.get().exists:
            return None
        ref.update(fields)
        snap = ref.get()
        return snap.to_dict() if snap.exists else None

    def delete_fix(self, fix_id):
        self.db.collection("fix").document(fix_id).delete()
