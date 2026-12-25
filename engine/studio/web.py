"""Web mode (1.3.0): the Studio on a server, for a team, in their browsers (Tim and Jon, 9 Nov 2026).

Switched on by STUDIO_WEB=1 (the server's setup sets it). The desktop app is unchanged: without the switch none of this
runs. What web mode adds:

* team sign-in: a login per person (email and password), kept in the data folder as web_users.json. Passwords are
  hashed with scrypt (n=2^17, r=8, p=1, 16-byte salt: OWASP's figures), never stored or logged in clear.
* sessions held on the server: a random 256-bit id in an HttpOnly, SameSite=Strict cookie (Secure over https), a new id
  at every sign-in, 30 minutes without use (2.4.7) and 7 days at most, and every session of a person ends when their password changes.
* sign-in throttling: five wrong passwords in 15 minutes for one email from one address, or twenty from one address,
  wait 15 minutes. Counted per address (1.3.15), so guesses from elsewhere never lock the real person out.
* cross-site requests refused: a request that changes something must come from the Studio's own pages (the browser's
  Sec-Fetch-Site or Origin header), on top of the SameSite cookie.
* the AI brain from the server: the company's cloud AI key lives on the server (STUDIO_AI_KEY), never in a browser.
* Import data: the desktop Studio's data folder, zipped, brings its Library across; entries that would land outside the
  Library are refused (a "zip slip" restore was CVE-2026-29065 in another app).

Sources: Rule 1 pass, 9 Nov (MDN session management; OWASP ASVS V3; OWASP scrypt figures; FastAPI behind a proxy;
Anthropic API and data retention), in docs/CIPHER_SARACEN_STUDIO_WEB_20261109.md.
"""
from __future__ import annotations

import hashlib
import hmac
import json
import os
import re
import secrets
import shutil
import threading
import time
import zipfile
from pathlib import Path

from . import store

ENABLED = os.environ.get("STUDIO_WEB") == "1"
COOKIE = "sb_session"
USERS_FILE = "web_users.json"
# 2.4.7 (Tim, 25 Dec: "make sure log in time out to the log in page when no use for 30 min that way updates get pushed to every user and better
# security"). An open page checks in every few seconds; those calls say how long nobody has touched it, and don't count as use.
IDLE_S, ABSOLUTE_S = int(float(os.environ.get("STUDIO_IDLE_MINUTES", "30")) * 60), 7 * 24 * 3600
SCRYPT = {"n": 2 ** 17, "r": 8, "p": 1, "dklen": 32}
SCRYPT_MAXMEM = 256 * 1024 * 1024
MAX_FAILS_EMAIL, MAX_FAILS_IP, WINDOW_S = 5, 20, 15 * 60
MAX_IMPORT_BYTES = int(os.environ.get("STUDIO_WEB_MAX_IMPORT_GB", "20")) * 1024 ** 3
ROLES = ("admin", "member")

_lock = threading.Lock()
_sessions: dict[str, dict] = {}        # keyed by the SHA-256 of the cookie's id, never the id itself
_sessions_loaded = False
_sessions_saved = 0.0
SESSIONS_FILE = "web_sessions.json"
_fails: dict[str, list[float]] = {}


class WebError(Exception):
    def __init__(self, status: int, message: str, retry_after: int | None = None):
        super().__init__(message)
        self.status, self.retry_after = status, retry_after


# ---------------------------------------------------------------- people
def _users_path() -> Path:
    return store.base() / USERS_FILE


def users() -> dict:
    f = _users_path()
    return json.loads(f.read_text(encoding="utf-8")) if f.exists() else {}


def _save(us: dict) -> None:
    f = _users_path()
    tmp = f.with_suffix(".tmp")
    tmp.write_text(json.dumps(us, indent=1), encoding="utf-8")
    try:
        os.chmod(tmp, 0o600)
    except OSError:
        pass
    tmp.replace(f)


# 1.3.15 audit: each check takes about 128 MB, so only a couple run at once; a flood of sign-ins waits its turn (or is
# told to try again) instead of using up the container's memory.
_HASH_SLOTS = threading.BoundedSemaphore(2)


def _hash(password: str, salt: bytes) -> str:
    if not _HASH_SLOTS.acquire(timeout=15):
        raise WebError(503, "The Studio is busy signing people in. Try again in a moment.", 5)
    try:
        return hashlib.scrypt(password.encode("utf-8"), salt=salt, maxmem=SCRYPT_MAXMEM, **SCRYPT).hex()
    finally:
        _HASH_SLOTS.release()


def _norm(email: str) -> str:
    return (email or "").strip().lower()


def public(email: str, u: dict) -> dict:
    return {"email": email, "name": u.get("name", ""), "role": u.get("role", "member"), "created": u.get("created", "")}


def add_user(email: str, name: str, role: str = "member", password: str | None = None) -> str:
    """Add a person; returns their password (a new random one unless given). Shown once, never stored in clear."""
    email = _norm(email)
    if "@" not in email or len(email) > 200:
        raise WebError(400, "Enter the person's email address.")
    if role not in ROLES:
        raise WebError(400, "Role is admin or member.")
    password = password or secrets.token_urlsafe(12)
    if len(password) < 10:
        raise WebError(400, "Passwords are at least 10 characters.")
    salt = os.urandom(16)
    with _lock:
        us = users()
        if email in us:
            raise WebError(409, f"{email} already has a login.")
        us[email] = {"name": (name or "").strip()[:120], "role": role, "salt": salt.hex(), "hash": _hash(password, salt),
                     "created": time.strftime("%Y-%m-%d %H:%M")}
        _save(us)
    return password


def remove_user(email: str, by: str) -> None:
    email = _norm(email)
    with _lock:
        us = users()
        if email not in us:
            raise WebError(404, "No such login.")
        if email == by:
            raise WebError(400, "You can't remove your own login.")
        if us[email].get("role") == "admin" and sum(u.get("role") == "admin" for u in us.values()) == 1:
            raise WebError(400, "The last admin can't be removed.")
        del us[email]
        _save(us)
    end_sessions(email)


def make_member(email: str) -> None:
    """Take admin away from a login (1.3.12). Only on the host's command line; the last admin stays."""
    email = _norm(email)
    with _lock:
        us = users()
        if email not in us:
            raise WebError(404, "No such login.")
        if us[email].get("role") == "admin" and sum(u.get("role") == "admin" for u in us.values()) == 1:
            raise WebError(400, "The last admin can't be made a member.")
        us[email]["role"] = "member"
        _save(us)
    end_sessions(email)


def set_password(email: str, password: str | None = None) -> str:
    """A new password (random unless given); every session of that person ends."""
    email = _norm(email)
    password = password or secrets.token_urlsafe(12)
    if len(password) < 10:
        raise WebError(400, "Passwords are at least 10 characters.")
    salt = os.urandom(16)
    with _lock:
        us = users()
        if email not in us:
            raise WebError(404, "No such login.")
        us[email].update(salt=salt.hex(), hash=_hash(password, salt))
        _save(us)
    end_sessions(email)
    return password


RESETS_FILE = "web_resets_used.json"
_reset_lock = threading.Lock()      # its own: set_password takes _lock


def reset_with_code(email: str, password: str, code_hash: str) -> None:
    """1.3.17: a new password through the sign-in page's "Forgot your password?", on Cloudflare only. code_hash is the
    SHA-256 of the reset code, set by the Worker after it checked the code; the Worker strips it from every other
    request. Each code sets one password; the next reset needs a new code in Cloudflare."""
    if not re.fullmatch(r"[0-9a-f]{64}", code_hash or ""):
        raise WebError(403, "Password reset isn't available here.")
    f = _users_path().with_name(RESETS_FILE)    # beside the sign-ins, so R2 keeps it with them
    with _reset_lock:
        try:
            used = set(json.loads(f.read_text(encoding="utf-8")))
        except (OSError, ValueError):
            used = set()
        if code_hash in used:
            raise WebError(403, "That reset code has been used. Tim or Jon sets a new one in Cloudflare.")
        if not password:
            raise WebError(400, "Choose a new password.")
        set_password(email, password)
        used.add(code_hash)
        store.write_whole(f, json.dumps(sorted(used)))


def check_password(email: str, password: str) -> bool:
    u = users().get(_norm(email))
    salt = bytes.fromhex(u["salt"]) if u else b"\0" * 16           # unknown email: same work, so timing tells nothing
    got = _hash(password or "", salt)
    return bool(u) and hmac.compare_digest(got, u["hash"])


# ---------------------------------------------------------------- sessions
def _throttled(key: str, limit: int, now: float) -> int:
    hits = [t for t in _fails.get(key, []) if now - t < WINDOW_S]
    _fails[key] = hits
    return int(WINDOW_S - (now - hits[0])) + 1 if len(hits) >= limit else 0


def login(email: str, password: str, ip: str = "") -> tuple[str, dict]:
    # 1.3.15 audit: wrong passwords for an email are counted per address they came from, so guesses from somewhere
    # else can't lock the real person out of their own sign-in.
    email, now = _norm(email), time.time()
    ekey = f"e:{email}|{ip}"
    with _lock:
        wait = max(_throttled(ekey, MAX_FAILS_EMAIL, now), _throttled("i:" + ip, MAX_FAILS_IP, now) if ip else 0)
    if wait:
        raise WebError(429, f"Too many attempts. Try again in {max(1, wait // 60)} minutes.", wait)
    if not check_password(email, password):
        with _lock:
            _fails.setdefault(ekey, []).append(now)
            if ip:
                _fails.setdefault("i:" + ip, []).append(now)
        raise WebError(401, "That email and password don't match.")
    sid = secrets.token_urlsafe(32)                                   # 256 bits; a new id at every sign-in
    with _lock:
        _fails.pop(ekey, None)
        _load_sessions()
        _sessions[_skey(sid)] = {"email": email, "created": now, "used": now}
        _save_sessions(force=True)
    return sid, public(email, users()[email])


def _skey(sid: str) -> str:
    return hashlib.sha256(sid.encode()).hexdigest()


def _cloud() -> bool:
    return os.environ.get("STUDIO_CLOUD") == "1"


def _load_sessions() -> None:
    """In a Cloudflare container (1.3.13) the Studio sleeps when no one is using it; sign-ins are kept on disk (as
    hashes of the cookie ids) so people stay signed in across a sleep. Elsewhere they live in memory only."""
    global _sessions_loaded
    if _sessions_loaded or not _cloud():
        _sessions_loaded = True
        return
    _sessions_loaded = True
    try:
        saved = json.loads((store.base() / SESSIONS_FILE).read_text(encoding="utf-8"))
        _sessions.update({k: v for k, v in saved.items() if "used" in v})        # sign-ins from before 2.4.7 end here, so every page gets the new version
    except (OSError, ValueError):
        pass


def _save_sessions(force: bool = False) -> None:
    global _sessions_saved
    if not _cloud() or (not force and time.time() - _sessions_saved < 60):
        return
    _sessions_saved = time.time()
    now = time.time()
    keep = {k: v for k, v in _sessions.items() if now - v["used"] <= IDLE_S and now - v["created"] <= ABSOLUTE_S}
    f = store.base() / SESSIONS_FILE
    tmp = f.with_suffix(".tmp")
    tmp.write_text(json.dumps(keep), encoding="utf-8")
    os.chmod(tmp, 0o600)
    os.replace(tmp, f)


def session(sid: str | None, used: bool = True) -> dict | None:
    """Who this sign-in belongs to. `used`: a person did this, so their 30 minutes start again."""
    if not sid:
        return None
    now = time.time()
    with _lock:
        _load_sessions()
        k = _skey(sid)
        s = _sessions.get(k)
        if not s or now - s["used"] > IDLE_S or now - s["created"] > ABSOLUTE_S:
            _sessions.pop(k, None)
            return None
        if used:
            s["used"] = now
        email = s["email"]
        _save_sessions()
    u = users().get(email)
    if not u:                                                         # removed while signed in
        logout(sid)
        return None
    return public(email, u)


def logout(sid: str | None) -> None:
    with _lock:
        _load_sessions()
        _sessions.pop(_skey(sid or ""), None)
        _save_sessions(force=True)


def end_sessions(email: str) -> None:
    with _lock:
        _load_sessions()
        for k in [k for k, v in _sessions.items() if v["email"] == email]:
            del _sessions[k]
        _save_sessions(force=True)


def same_site(headers) -> bool:
    """A state-changing request must come from the Studio's own pages. Browsers send Sec-Fetch-Site; older ones send
    Origin. A request with neither isn't from a browser, so it carries no one's cookie."""
    site = headers.get("sec-fetch-site")
    if site:
        return site in ("same-origin", "none")
    origin = headers.get("origin")
    if not origin:
        return True
    host = headers.get("x-forwarded-host") or headers.get("host") or ""
    return origin.split("://", 1)[-1].rstrip("/") == host


# ---------------------------------------------------------------- the AI brain
AI_CHOICES = ("local", "anthropic", "openai", "gemini")


MY_AI = "my_ai.json"


# 1.3.15 (Tim, 3 Dec: "jon and i have admin meaning we see everything including everyones projects that will always
# stay that way"): an admin can look at any person's Library. Which one is carried in its own cookie, so pictures, films
# and downloads follow it too. Members never can; a member's cookie is ignored. Looking is look-only (see server.py).
VIEW_COOKIE = "sb_view"


def people() -> list[dict]:
    """Everyone whose work is on this Studio: each sign-in, and anyone whose sign-in was removed but whose Library is
    still here (marked removed), so an admin can still see that work."""
    us = users()
    out = {e: {**public(e, u), "removed": False} for e, u in us.items()}
    root = store.base() / "users"
    if root.is_dir():
        for d in sorted(root.iterdir()):
            f = d / "owner.json"
            try:
                e = _norm(json.loads(f.read_text(encoding="utf-8")).get("email", "")) if f.is_file() else ""
            except (OSError, ValueError):
                e = ""
            if e and e not in out and store.user_folder_name(e) == d.name:
                out[e] = {"email": e, "name": "", "role": "member", "created": "", "removed": True}
    return [out[e] for e in sorted(out)]


def view_target(user: dict | None, wanted: str | None) -> str:
    """Whose Library an admin is looking at: another person's email, or "" for their own."""
    if not user or user.get("role") != "admin":
        return ""
    e = _norm(wanted or "")
    if not e or e == user.get("email"):
        return ""
    return e if any(p["email"] == e for p in people()) else ""


def is_member() -> bool:
    """1.3.14 (Tim, 3 Dec: "only jon and i can use the open api ... they need to use their own"): on the web, a member's
    AI work runs on their own key, never the company's. Admins (Tim and Jon) use the company account."""
    if not ENABLED:
        return False
    email = store.current_user()
    return bool(email) and users().get(email, {}).get("role") != "admin"


def my_ai() -> dict:
    try:
        d = json.loads((store.home() / MY_AI).read_text(encoding="utf-8"))
        return d if isinstance(d, dict) else {}
    except (OSError, ValueError):
        return {}


def save_my_ai(provider: str, model: str) -> None:
    f = store.home() / MY_AI
    store.write_whole(f, json.dumps({"provider": provider, "model": model}))       # 1.3.15: whole or not at all


def ai() -> dict:
    """Where the team's AI work runs. An admin's choice in Settings comes first (1.3.4: Gemma on the host computer, or
    Claude, ChatGPT or Gemini with a key added there); otherwise the server's own setting: STUDIO_AI_PROVIDER (local,
    openai, anthropic or gemini), STUDIO_AI_KEY and STUDIO_AI_MODEL (blank uses the Studio's default)."""
    if is_member():                                       # their own account and key only; never Gemma, never the company's
        from . import keys
        mine = my_ai()
        prov = mine.get("provider") if mine.get("provider") in AI_CHOICES[1:] else "openai"
        return {"provider": prov, "key": keys.get(prov, personal=True),
                "model": str(mine.get("model") or "") if mine.get("provider") == prov else "", "personal": True}
    env_prov = os.environ.get("STUDIO_AI_PROVIDER", "openai").strip().lower()
    prov, model = env_prov, os.environ.get("STUDIO_AI_MODEL", "").strip()
    try:
        from . import store
        picked = store.load_settings().get("web_ai") or {}
    except Exception:  # noqa: BLE001 - settings unreadable: the server's setting stands
        picked = {}
    if picked.get("provider") in AI_CHOICES:
        if picked["provider"] != env_prov:
            model = ""
        prov = picked["provider"]
        if str(picked.get("model") or "").strip():
            model = str(picked["model"]).strip()
    key = ""
    if prov != "local":
        from . import keys
        key = keys.get(prov) or (os.environ.get("STUDIO_AI_KEY", "").strip() if prov == env_prov else "")
    return {"provider": prov, "key": key, "model": "" if prov == "local" else model}


def ai_key_for(prov: str) -> str:
    """The key the Studio would use for this cloud account: one added in Settings, else the server's own."""
    from . import keys
    if prov not in AI_CHOICES or prov == "local":
        return ""
    if is_member():
        return keys.get(prov, personal=True)
    return keys.get(prov) or (os.environ.get("STUDIO_AI_KEY", "").strip()
                              if os.environ.get("STUDIO_AI_PROVIDER", "openai").strip().lower() == prov else "")   # same default as ai()


def local_ai() -> bool:
    """STUDIO_AI_PROVIDER=local (1.3.3; Tim, 22 Nov: "have it so jon or whoever can use my gemma for now"): the team's AI
    work runs on the Gemma of the computer hosting the web version. No cloud account, nothing leaves that computer."""
    return ENABLED and ai()["provider"] == "local"


# ---------------------------------------------------------------- Import data
def import_zip(path: Path) -> dict:
    """Bring a desktop Studio's Library across: the data folder zipped (SaracenStudio, or its contents). Takes the run
    folders (runs/<tool>/<id>/...) and nothing else: settings, saved keys (locked to the old computer), the AI model and
    the Room stay behind. A run already here is kept as it is."""
    root = (store.home() / "runs").resolve()
    new, skipped, refused = set(), set(), 0
    try:
        z = zipfile.ZipFile(path)
    except zipfile.BadZipFile as e:
        raise WebError(400, "That isn't a zip file. Zip the SaracenStudio folder and upload the .zip.") from e
    with z:
        infos = [i for i in z.infolist() if not i.is_dir()]
        if sum(i.file_size for i in infos) > MAX_IMPORT_BYTES:
            raise WebError(413, f"That zip unpacks to more than {MAX_IMPORT_BYTES // 1024 ** 3} GB.")
        before = {(p.parent.parent.name, p.parent.name) for p in root.glob("*/*/run.json")} if root.exists() else set()
        for info in infos:
            name = info.filename.replace("\\", "/")
            parts = [p for p in name.split("/") if p not in ("", ".")]
            is_link = (info.external_attr >> 16) & 0o170000 == 0o120000
            if name.startswith("/") or ".." in parts or (parts and ":" in parts[0]) or is_link:
                refused += 1                                          # would land outside the Library: never written
                continue
            if "runs" not in parts:
                continue                                              # settings, keys, model, Room: stay behind
            rel = parts[parts.index("runs") + 1:]
            if len(rel) < 3:
                continue
            tool, rid = rel[0], rel[1]
            if (tool, rid) in before:
                skipped.add((tool, rid))
                continue
            dest = (root.joinpath(*rel)).resolve()
            if root not in dest.parents:
                refused += 1
                continue
            dest.parent.mkdir(parents=True, exist_ok=True)
            with z.open(info) as src, open(dest, "wb") as out:
                shutil.copyfileobj(src, out, 1 << 20)
            new.add((tool, rid))
    indexed = 0
    for tool, rid in sorted(new):
        f = root / tool / rid / "run.json"
        if f.exists():
            try:
                store.index_run(json.loads(f.read_text(encoding="utf-8")))
                indexed += 1
            except (ValueError, KeyError, OSError):
                pass
    return {"imported": indexed, "already_here": len(skipped), "refused": refused}


# ---------------------------------------------------------------- the server's own command line
def main(argv: list[str] | None = None) -> int:
    """python -m studio.web add-user EMAIL "Name" [--admin]   |   make-member EMAIL   |   reset EMAIL   |   list"""
    import sys
    a = list(sys.argv[1:] if argv is None else argv)
    try:
        if a[:1] == ["add-user"] and len(a) >= 3:
            pw = add_user(a[1], a[2], "admin" if "--admin" in a else "member")
            print(f"Login for {_norm(a[1])} ({'admin' if '--admin' in a else 'member'}). Password, shown once: {pw}")
        elif a[:1] == ["make-member"] and len(a) == 2:
            make_member(a[1])
            print(f"{_norm(a[1])} is now a member: they see only their own work and can't run the team.")
        elif a[:1] == ["reset"] and len(a) == 2:
            print(f"New password for {_norm(a[1])}, shown once: {set_password(a[1])}")
        elif a[:1] == ["list"]:
            for e, u in users().items():
                print(f"{e}\t{u.get('role')}\t{u.get('name')}")
        else:
            print(main.__doc__)
            return 2
    except WebError as e:
        print(e)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
