"""Keeps the web Studio's data in an R2 bucket (1.3.13).

A Cloudflare container's disk is wiped whenever it goes to sleep, so the data folder (STUDIO_HOME) is copied to R2:

    restore        bring the folder down from R2 before the Studio starts; if the bucket is empty and holds
                   seed/SaracenStudioWeb.zip (the laptop's web data folder, zipped), unpack that instead
    push           copy the folder up now: files with rclone, each SQLite database through SQLite's own backup, so
                   a copy taken while the Studio is writing is still a whole, consistent database
    watch PID      push every SYNC_SECONDS (120) while the Studio (PID) runs, and at once when a login or password changes

R2 is reached with rclone. Its settings come from the container's environment:
    R2_ACCOUNT_ID, R2_BUCKET, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY   (from the Worker's secrets)
For a test without R2, set RCLONE_CONFIG_R2_TYPE=local and R2_BUCKET to a folder.
"""
from __future__ import annotations

import os
import shutil
import sqlite3
import subprocess
import sys
import tempfile
import time
import zipfile
from pathlib import Path

HOME = Path(os.environ.get("STUDIO_HOME", "/data/studio"))
BUCKET = os.environ.get("R2_BUCKET", "")
PREFIX = "studio"
DB_SUFFIXES = (".db", ".sqlite", ".sqlite3")
SKIP = ("*-wal", "*-shm", "*-journal", "*.tmp", "llm/**", "_nobody/**")


def log(msg: str) -> None:
    print(f"[cloud_sync] {msg}", flush=True)


def _env() -> dict:
    e = dict(os.environ)
    if e.get("RCLONE_CONFIG_R2_TYPE", "s3") == "s3":
        e.update({
            "RCLONE_CONFIG_R2_TYPE": "s3",
            "RCLONE_CONFIG_R2_PROVIDER": "Cloudflare",
            "RCLONE_CONFIG_R2_ACCESS_KEY_ID": e.get("R2_ACCESS_KEY_ID", ""),
            "RCLONE_CONFIG_R2_SECRET_ACCESS_KEY": e.get("R2_SECRET_ACCESS_KEY", ""),
            "RCLONE_CONFIG_R2_ENDPOINT": f"https://{e.get('R2_ACCOUNT_ID', '')}.r2.cloudflarestorage.com",
            "RCLONE_CONFIG_R2_NO_CHECK_BUCKET": "true",
        })
    return e


def configured() -> bool:
    e = os.environ
    if e.get("RCLONE_CONFIG_R2_TYPE") == "local":
        return bool(BUCKET)
    return all(e.get(k) for k in ("R2_ACCOUNT_ID", "R2_BUCKET", "R2_ACCESS_KEY_ID", "R2_SECRET_ACCESS_KEY"))


def rclone(*args: str, check: bool = True) -> subprocess.CompletedProcess:
    r = subprocess.run(["rclone", *args, "--config", "/dev/null"], env=_env(), capture_output=True, text=True)
    if check and r.returncode:
        raise RuntimeError(f"rclone {args[0]} failed: {r.stderr.strip()[-400:]}")
    return r


def remote(path: str = "") -> str:
    return f"r2:{BUCKET}/{PREFIX}" + (f"/{path}" if path else "")


def _excludes() -> list[str]:
    out = []
    for pat in SKIP:
        out += ["--exclude", pat]
    for suf in DB_SUFFIXES:
        out += ["--exclude", f"*{suf}"]
    return out


# 1.3.15 audit: a failed look at R2 was taken for an empty bucket, the Studio started blank, and the next push copied
# that blank folder over everyone's data. Now R2 must answer before anything starts, and nothing is ever pushed by a
# container whose restore didn't finish.
RESTORED = Path(os.environ.get("STUDIO_RESTORED_MARK", "/tmp/studio-restored"))
SIGNINS = "web_users.json"
PUSH_NOW = Path(os.environ.get("STUDIO_PUSH_MARK", "/tmp/studio-push-now"))


def _list(path: str, tries: int = 6) -> list[str]:
    """The names at one level of R2, asked until R2 answers. Raises if it never does: never guess "empty"."""
    err = ""
    for i in range(tries):
        r = rclone("lsf", path, "--max-depth", "1", check=False)
        if r.returncode == 0:
            return [x for x in r.stdout.split("\n") if x.strip()]
        err = r.stderr.strip()[-300:]
        time.sleep(min(2 ** i, 15))
    raise RuntimeError(f"R2 didn't answer ({err}); not starting rather than starting on an empty folder")


def _seed(top: list[str]) -> tuple[str, str] | None:
    """1.3.20: the seed folder and zip, whatever their capitals. Tim made the folder as "Seed" in R2's page, and R2 names
    are case-sensitive, so the Studio started empty. A lone .zip in that folder is taken too, whatever it's called."""
    folder = next((x for x in top if x.lower() == "seed/"), "")
    if not folder:
        return None
    files = [x for x in _list(f"r2:{BUCKET}/{folder}") if not x.endswith("/")]
    named = [x for x in files if x.lower() == "saracenstudioweb.zip"]
    zips = [x for x in files if x.lower().endswith(".zip")]
    pick = named[0] if named else (zips[0] if len(zips) == 1 else "")
    return (folder.rstrip("/"), pick) if pick else None


def restore() -> None:
    HOME.mkdir(parents=True, exist_ok=True)
    RESTORED.unlink(missing_ok=True)
    if not configured():
        log("R2 is not set up: the Studio starts with an empty folder and nothing is kept when it sleeps.")
        return
    top = _list(f"r2:{BUCKET}")                     # the bucket itself always answers; its folders are listed in it
    if f"{PREFIX}/" in top and _list(remote()):
        rclone("copy", remote(), str(HOME), "--transfers", "16", "--retries", "5")
        log(f"restored {sum(1 for _ in HOME.rglob('*'))} items from R2")
    elif seed := _seed(top):
        folder, zname = seed
        with tempfile.TemporaryDirectory() as t:
            rclone("copy", f"r2:{BUCKET}/{folder}/{zname}", t, "--retries", "5")
            with zipfile.ZipFile(Path(t) / zname) as z:
                root = _zip_root(z)
                for m in z.infolist():
                    name = m.filename[len(root):] if root and m.filename.startswith(root) else m.filename
                    if not name or name.endswith("/"):
                        continue
                    dest = (HOME / name).resolve()
                    if HOME.resolve() not in dest.parents:          # never write outside the data folder
                        continue
                    dest.parent.mkdir(parents=True, exist_ok=True)
                    with z.open(m) as src, open(dest, "wb") as out:
                        shutil.copyfileobj(src, out)
        log(f"first start: unpacked the laptop's web data from {folder}/{zname}")
        RESTORED.write_text("seed")
        push()
        return
    else:
        log("first start: R2 holds no Studio data yet, the Studio starts fresh")
    RESTORED.write_text("ok")


def _zip_root(z: zipfile.ZipFile) -> str:
    """'SaracenStudioWeb/' when the zip holds the folder itself rather than its contents."""
    names = [n for n in z.namelist() if n.strip("/")]
    tops = {n.split("/", 1)[0] for n in names}
    if len(tops) == 1 and all("/" in n for n in names):
        return next(iter(tops)) + "/"
    return ""


def push() -> None:
    if not configured() or not HOME.exists():
        return
    if not RESTORED.exists():
        log("not pushing: this container's restore from R2 didn't finish, so its folder may not be the real one")
        return
    if not (HOME / SIGNINS).exists() and f"{PREFIX}/" in _list(f"r2:{BUCKET}") and SIGNINS in _list(remote()):
        log(f"not pushing: R2 has the sign-ins ({SIGNINS}) but this folder doesn't, so it looks incomplete")
        return
    rclone("sync", str(HOME), remote(), *_excludes(), "--transfers", "16")
    with tempfile.TemporaryDirectory() as t:
        n = 0
        for db in HOME.rglob("*"):
            if db.suffix.lower() not in DB_SUFFIXES or not db.is_file():
                continue
            rel = db.relative_to(HOME)
            if rel.parts and rel.parts[0] in ("llm", "_nobody"):
                continue
            out = Path(t) / rel
            out.parent.mkdir(parents=True, exist_ok=True)
            try:
                with open(db, "rb") as f:
                    is_sqlite = f.read(16) == b"SQLite format 3\x00"
            except OSError:
                continue
            if not is_sqlite:                              # 1.3.15 audit: an uploaded file that only has a .db name
                shutil.copy2(db, out)
                n += 1
                continue
            try:
                src = sqlite3.connect(f"file:{db}?mode=ro", uri=True, timeout=30)
                dst = sqlite3.connect(out)
                src.backup(dst)
                dst.close(); src.close()
                n += 1
            except sqlite3.Error as e:
                out.unlink(missing_ok=True)                # never send up a half-made copy over the good one
                log(f"skipped {rel} this round: {e}")
        if n:
            rclone("copy", t, remote(), "--transfers", "16")
        gone = rclone("lsf", remote(), "-R", "--files-only", check=False).stdout.split()
        stale = [p for p in gone if p.lower().endswith(DB_SUFFIXES) and not (HOME / p).exists()]
        for p in stale:                                    # a database deleted in the Studio goes from R2 too
            rclone("deletefile", remote(p), check=False)
    log(f"pushed to R2 ({n} databases)")


def watch(pid: int) -> None:
    every = int(os.environ.get("SYNC_SECONDS", "120"))
    while True:
        end = time.monotonic() + every                     # 2.5.0: sooner when the Studio asks (a login or password changed)
        while time.monotonic() < end and not PUSH_NOW.exists():
            time.sleep(min(1, every))
        PUSH_NOW.unlink(missing_ok=True)                   # before the copy, so a change made during it asks again
        try:
            os.kill(pid, 0)
        except OSError:
            return
        try:
            push()
        except Exception as e:  # noqa: BLE001
            log(f"push failed, trying again next round: {e}")


if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else ""
    if cmd == "restore":
        try:
            restore()
        except Exception as e:  # noqa: BLE001 - the container stops; the next visit starts it again
            log(f"restore failed: {e}")
            sys.exit(1)
    elif cmd == "push":
        push()
    elif cmd == "watch" and len(sys.argv) == 3:
        watch(int(sys.argv[2]))
    else:
        sys.exit(__doc__)
