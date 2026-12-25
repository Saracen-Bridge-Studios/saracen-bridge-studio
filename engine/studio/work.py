"""What a person was typing, and their notes on a film (2.4.10).

Typing: Tim, 25 Dec 2026: "for the auto sign out make sure to save anything if someone is typing into a window". The page sends it here a moment
after each pause, so it's already safe when the sign-out comes, and it isn't left behind in a shared computer's browser. Passwords and keys are never sent.
Notes: Jon, 22 Dec 2026: "Add a notes section that would be attributed to each project". A project is a film's title: every item in the
Library with that title shows the same notes. Both live in the person's own folder."""
from __future__ import annotations

import json
import secrets
import threading
import time
from pathlib import Path

from . import store

MAX_BYTES, MAX_ITEMS, MAX_NOTE, MAX_NOTES = 1_000_000, 500, 20_000, 500
_lock = threading.Lock()


class WorkError(Exception):
    def __init__(self, status: int, message: str):
        super().__init__(message)
        self.status = status


def _read(name: str) -> dict:
    try:
        d = json.loads((store.home() / name).read_text(encoding="utf-8"))
        return d if isinstance(d, dict) else {}
    except (OSError, ValueError):
        return {}


def draft() -> dict:
    return _read("draft.json")


def save_draft(d: dict) -> dict:
    items = [i for i in (d.get("items") or []) if isinstance(i, dict)][:MAX_ITEMS]
    chat = [m for m in (d.get("chat") or []) if isinstance(m, dict)][-30:]
    f: Path = store.home() / "draft.json"
    with _lock:
        own = d.get("own") if isinstance(d.get("own"), dict) else None
        if not items and not chat and not own:
            f.unlink(missing_ok=True)
            return {"saved": 0}
        page = str(d.get("page") or "")[:300]
        text = json.dumps({"page": page if page.startswith("#/") else "#/", "items": items, "chat": chat, "own": own, "tabs": [str(t)[:80] for t in (d.get("tabs") or [])][:20], "at": time.time()}, ensure_ascii=False)
        if len(text.encode("utf-8")) > MAX_BYTES:
            raise WorkError(413, "That's too much typing to keep for later.")
        store.write_whole(f, text)
    return {"saved": len(items)}


def _key(title: str) -> str:
    return " ".join(str(title or "").split()).casefold()


def notes(title: str) -> list[dict]:
    return _read("notes.json").get(_key(title), [])


def _change(title: str, fn) -> list[dict]:
    k = _key(title)
    if not k:
        raise WorkError(400, "Notes need a project.")
    with _lock:
        d = _read("notes.json")
        rows = fn(list(d.get(k, [])))
        if rows:
            d[k] = rows
        else:
            d.pop(k, None)
        store.write_whole(store.home() / "notes.json", json.dumps(d, ensure_ascii=False, indent=1))
    return rows


def _text(text) -> str:
    t = str(text or "").strip()
    if not t:
        raise WorkError(400, "Write the note first.")
    if len(t) > MAX_NOTE:
        raise WorkError(413, f"That's longer than {MAX_NOTE:,} characters. Split it into two notes.")
    return t


def add_note(title: str, text: str, by: str = "") -> list[dict]:
    row = {"id": secrets.token_hex(6), "text": _text(text), "at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), "by": by}

    def put(rows):
        if len(rows) >= MAX_NOTES:
            raise WorkError(400, "That project has 500 notes. Remove some first.")
        return [row, *rows]
    return _change(title, put)


def edit_note(title: str, nid: str, text: str) -> list[dict]:
    text = _text(text)

    def put(rows):
        if not any(r["id"] == nid for r in rows):
            raise WorkError(404, "That note isn't there any more.")
        return [r | {"text": text, "edited": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())} if r["id"] == nid else r for r in rows]
    return _change(title, put)


def remove_note(title: str, nid: str) -> list[dict]:
    return _change(title, lambda rows: [r for r in rows if r["id"] != nid])


def same_film(title: str) -> list[dict]:
    """Every item in this Library with exactly this title."""
    return [r for r in store.list_runs(q=str(title).strip(), limit=100000)["runs"] if _key(r["title"]) == _key(title)]


def rename(tool: str, run_id: str, title: str, everywhere: bool = True) -> dict:
    """Jon, 22 Dec 2026: "The AI is renaming Projects based on the documents uploaded, we need to be able to change the name". The name given here is
    kept: no later reading of the script changes it. The Word reports are made again under it."""
    title = " ".join(str(title or "").split())[:160]
    if not title:
        raise WorkError(400, "Type the new name first.")
    old = store.get_run(tool, run_id)[0].get("title") or ""
    todo = [(tool, run_id)] + [(r["tool"], r["id"]) for r in (same_film(old) if everywhere else []) if (r["tool"], r["id"]) != (tool, run_id)]
    for t, rid in todo:
        store.rename_run(t, rid, title)
    if _key(old) != _key(title) and not same_film(old):                       # the film's notes go with it
        moved = notes(old)
        if moved:
            _change(title, lambda rows: sorted(moved + rows, key=lambda r: r.get("at", ""), reverse=True))
            _change(old, lambda rows: [])
    return {"title": title, "renamed": len(todo)}
