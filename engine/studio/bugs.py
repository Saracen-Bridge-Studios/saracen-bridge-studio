"""Bug reports (1.5.1; Tim, 21 Dec 2026: "each page should have its own button so we know what page it was an issue and have an
area where someone can type the bug and attach a scrfeenshot").

One folder per report under bugs/ in the team's folder (store.base(), beside the sign-ins), so on the web version it is saved
to the cloud store with everything else. Tim and Jon see every report; a member sees only their own. A screenshot is taken
only if its first bytes say it is a PNG, JPEG or WebP, and is sent back as that type and nothing else."""
from __future__ import annotations

import json
import re
import secrets
import shutil
import threading
import time
from pathlib import Path

from . import store

MAX_TEXT, MAX_SHOTS, MAX_SHOT, MAX_A_DAY = 5000, 3, 10 * 1024 * 1024, 100
_ID = re.compile(r"\d{8}-\d{6}-[0-9a-f]{8}")
_lock = threading.Lock()
TYPES = {"png": "image/png", "jpg": "image/jpeg", "webp": "image/webp"}


class BugError(ValueError):
    def __init__(self, status: int, message: str):
        super().__init__(message)
        self.status = status


def root() -> Path:
    return store.base() / "bugs"


def kind(data: bytes) -> str | None:
    if data.startswith(b"\x89PNG\r\n\x1a\n"):
        return "png"
    if data.startswith(b"\xff\xd8\xff"):
        return "jpg"
    if data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        return "webp"
    return None


def _clip(v, n: int) -> str:
    return re.sub(r"[\x00-\x08\x0b-\x1f\x7f]", "", str(v or "")).strip()[:n]


def _write(folder: Path, rec: dict) -> None:
    tmp = folder / "report.json.tmp"
    tmp.write_text(json.dumps(rec, ensure_ascii=False, indent=1), encoding="utf-8")
    tmp.replace(folder / "report.json")


def _all() -> list[dict]:
    out = []
    for f in root().glob("*/report.json"):
        try:
            out.append(json.loads(f.read_text(encoding="utf-8")))
        except (ValueError, OSError):
            continue
    return sorted(out, key=lambda r: r.get("id", ""), reverse=True)


def add(text: str, page: str, link: str = "", details: dict | None = None, shots: list[bytes] = (), by: dict | None = None,
        version: str = "") -> dict:
    text = _clip(text, MAX_TEXT + 1)
    if not text:
        raise BugError(400, "Say what went wrong first.")
    if len(text) > MAX_TEXT:
        raise BugError(413, f"That's longer than {MAX_TEXT:,} characters. Shorten it, or send it as two reports.")
    if len(shots) > MAX_SHOTS:
        raise BugError(400, f"Attach up to {MAX_SHOTS} screenshots.")
    kinds = []
    for s in shots:
        if len(s) > MAX_SHOT:
            raise BugError(413, "A screenshot is over 10 MB. Attach a smaller one.")
        k = kind(s)
        if not k:
            raise BugError(400, "A screenshot has to be a PNG, JPEG or WebP picture.")
        kinds.append(k)
    by = by or {}
    email = _clip(by.get("email"), 200).lower()
    link = _clip(link, 300)
    with _lock:
        today = time.strftime("%Y%m%d")
        if sum(1 for r in _all() if r["id"].startswith(today) and r.get("email", "") == email) >= MAX_A_DAY:
            raise BugError(429, "That's a lot of reports for one day. Try again tomorrow, or tell Tim or Jon directly.")
        rid = time.strftime("%Y%m%d-%H%M%S-") + secrets.token_hex(4)
        folder = root() / rid
        folder.mkdir(parents=True)
        try:
            names = []
            for i, (s, k) in enumerate(zip(shots, kinds), 1):
                (folder / f"{i}.{k}").write_bytes(s)
                names.append(f"{i}.{k}")
            rec = {"id": rid, "created": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), "page": _clip(page, 200) or "Unknown page",
                   "link": link if link.startswith("#/") else "", "text": text, "shots": names, "name": _clip(by.get("name"), 120),
                   "email": email, "version": version, "status": "open",
                   "details": {str(a)[:40]: _clip(b, 600) for a, b in list((details or {}).items())[:8]}}
            _write(folder, rec)
        except OSError:
            shutil.rmtree(folder, ignore_errors=True)
            raise
    return rec


def listing(email: str | None = None) -> list[dict]:
    """Every report, newest first; with an email, only that person's."""
    return [r for r in _all() if email is None or r.get("email", "") == email.lower()]


def _folder(rid: str) -> Path:
    if not _ID.fullmatch(rid or "") or not (root() / rid / "report.json").is_file():
        raise BugError(404, "That report isn't there any more.")
    return root() / rid


def get(rid: str) -> dict:
    return json.loads((_folder(rid) / "report.json").read_text(encoding="utf-8"))


def set_status(rid: str, status: str, by: str = "") -> dict:
    if status not in ("open", "fixed"):
        raise BugError(400, "A report is either open or fixed.")
    with _lock:
        rec = get(rid)
        rec["status"] = status
        rec["closed"] = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()) if status == "fixed" else None
        rec["closed_by"] = by if status == "fixed" else None
        _write(_folder(rid), rec)
    return rec


def shot(rid: str, n: int) -> tuple[Path, str]:
    names = get(rid)["shots"]
    if not 1 <= n <= len(names):
        raise BugError(404, "That screenshot isn't there any more.")
    return _folder(rid) / names[n - 1], TYPES[names[n - 1].rsplit(".", 1)[1]]
