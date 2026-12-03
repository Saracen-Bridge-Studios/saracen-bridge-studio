"""1.3.15: the holes found by the 3 Dec audit of 1.3.14, each proven first and kept closed here."""
import os
import tempfile
from pathlib import Path

import pytest

PW = "correct horse battery"
FERRY = (Path(__file__).parent / "fixtures" / "night_ferry.fountain").read_bytes()


@pytest.fixture()
def team(tmp_path, monkeypatch):
    from studio import jobs, web
    monkeypatch.setenv("STUDIO_HOME", str(tmp_path / "home"))
    monkeypatch.setenv("STUDIO_WEB", "1")
    monkeypatch.setenv("STUDIO_AI_PROVIDER", "openai")
    monkeypatch.setenv("STUDIO_AI_KEY", "sk-company-key-000000000000000000")
    monkeypatch.setattr(web, "ENABLED", True)
    monkeypatch.setattr(web, "SCRYPT", {"n": 2 ** 10, "r": 8, "p": 1, "dklen": 32})
    monkeypatch.setattr(jobs, "ensure_worker", lambda delay=0: None)
    web._sessions.clear(); web._fails.clear()
    from fastapi.testclient import TestClient
    from studio.server import app
    web.add_user("tim@example.com", "Tim", "admin", PW)
    web.add_user("bob@example.com", "Bob", "member", PW)

    def signed_in(email):
        c = TestClient(app, raise_server_exceptions=False)
        assert c.post("/api/web/login", json={"email": email, "password": PW}).status_code == 200
        return c
    return signed_in("tim@example.com"), signed_in("bob@example.com"), tmp_path / "home"


def test_a_draft_name_never_reaches_another_folder(team):
    """Finding 1: the Agreement builder's draft name was a path and a wildcard; ../ with * copied any file on the
    server (the sign-ins, other people's scripts) into the member's own run."""
    from studio import store
    tim, bob, home = team
    trid = tim.post("/api/tools/script/intake", data={"tool": "coverage"},
                    files=[("files", ("Tims Secret Film.fountain", FERRY))]).json()[0]["run_id"]
    blank = bob.get("/api/tools/agreement/blank").content
    rel = os.path.relpath(home, tempfile.gettempdir() + "/tmpXXXX")
    tim_folder = store.user_folder_name("tim@example.com")
    for draft in (f"{rel}/web_user*", f"{rel}/users/{tim_folder}/runs/coverage/*/*", "/etc/pass*"):
        j = bob.post("/api/tools/agreement/build", data={"draft_name": draft}, files={"file": ("in.xlsx", blank)}).json()
        names = j.get("files") or []
        assert not any("web_users" in n or n.endswith(".fountain") or "passwd" in n for n in names), names
        assert all("/" not in n and "*" not in n for n in names)
    assert not any("*" in p.name or p.name.endswith(".validation.json") for p in home.iterdir())   # nothing dropped in the shared folder
    assert sorted(p.name for p in (home / "users" / tim_folder / "runs" / "coverage" / trid).iterdir()) == \
        sorted(p.name for p in (home / "users" / tim_folder / "runs" / "coverage" / trid).iterdir() if not p.name.endswith((".docx", ".validation.json", ".completion.txt")))


def test_an_upload_name_is_only_a_name(team):
    """Finding 3: the uploaded file's name as sent (../../web_users.json) was kept and read back by the AI jobs."""
    from studio import jobs, llm, store
    _, bob, _ = team
    out = bob.post("/api/tools/script/intake", data={"tool": "coverage"},
                   files=[("files", ("../../../../../web_users.json", b"INT. ROOM - DAY\n\nBOB\nHello there.\n"))]).json()[0]
    rec = bob.get(f"/api/runs/coverage/{out['run_id']}").json()
    assert rec["inputs"]["file"] == "web_users.json" and "/" not in "".join(rec["files"])
    seen = []

    def fake_chat(engine, system, user, **kw):
        seen.append(user)
        raise llm.EngineError("stop here")
    llm_chat, llm.chat = llm.chat, fake_chat
    llm_ce = llm.cloud_engine
    llm.cloud_engine = lambda s, use: llm.Engine("cloud", "", "m", "k", "openai")
    try:
        assert bob.post("/api/tools/coverage/write", json={"run_ids": [out["run_id"]]}).status_code == 200
        with store.as_user("bob@example.com"):
            job = store.claim_job()
            try:
                jobs.HANDLERS[job["kind"]](job)
            except Exception:  # noqa: BLE001 - the fake engine stops the job
                pass
    finally:
        llm.chat, llm.cloud_engine = llm_chat, llm_ce
    assert "tim@example.com" not in "\n".join(seen) and '"hash"' not in "\n".join(seen)


def test_a_member_without_a_key_never_gets_the_hosts_engine(team, monkeypatch):
    """Finding 4: with no key of her own, a member's work fell through to the host computer's Gemma."""
    from studio import llm, store, web
    monkeypatch.setattr(llm, "_resolve", lambda settings: (llm.Engine("bundled", "", "gemma-host"), ""))
    with store.as_user("bob@example.com"):
        assert web.is_member()
        e, why = llm.resolve(store.load_settings(), "quick")
        assert e is None and "your own" in why
    with store.as_user("tim@example.com"):
        e, _ = llm.resolve(store.load_settings(), "quick", use="writing")
        assert e and e.is_cloud                                      # an admin still has the company account


def test_members_dont_see_the_teams_engine_key(team):
    """Finding 5: GET /api/settings gave a member the team engine's access key."""
    tim, bob, _ = team
    s = tim.get("/api/settings").json()
    s["ai_engine"].update(provider="openai", url="http://10.0.0.5:8080/v1", api_key="SECRET-ENGINE-KEY")
    assert tim.put("/api/settings", json=s).status_code == 200
    got = bob.get("/api/settings").json()
    assert got["ai_engine"]["api_key"] == "" and got["ai_engine"]["url"] == "" and "web_ai" not in got
    assert tim.get("/api/settings").json()["ai_engine"]["api_key"] == "SECRET-ENGINE-KEY"
    st = bob.get("/api/ai/status").json()
    assert "company" not in st.get("description", "") and "STUDIO_AI_KEY" not in st.get("reason", "")   # finding 12


def test_guesses_from_elsewhere_dont_lock_the_real_person_out(team):
    """Finding 6: five wrong passwords from anywhere paused that email for everyone, the real person included."""
    from studio import web
    for _ in range(5):
        with pytest.raises(web.WebError):
            web.login("tim@example.com", "wrong-wrong-wrong", "203.0.113.9")
    with pytest.raises(web.WebError) as e:
        web.login("tim@example.com", PW, "203.0.113.9")                  # the guessing address waits
    assert e.value.status == 429
    sid, user = web.login("tim@example.com", PW, "198.51.100.7")        # Tim, from his own address, gets in
    assert sid and user["role"] == "admin"


def test_long_titles_can_still_be_opened_and_removed(team):
    """Finding 8: a title cut at 60 characters could end in "-", and that run couldn't be opened or removed."""
    from studio import store
    _, bob, _ = team
    with store.as_user("bob@example.com"):
        rec = store.save_run("coverage", "A" * 59 + " Part Two", {"file": "a.txt"}, {"breakdown": {}}, {"a.txt": b"x"})
    assert not rec["id"].endswith("-")
    assert bob.get(f"/api/runs/coverage/{rec['id']}").status_code == 200
    assert store._id("20261203-101010_" + "A" * 59 + "-") .endswith("-")       # an older id that ends in "-" still matches its folder


def test_downloads_work_for_any_alphabet():
    """Finding 9: a title like 東京物語 or Żywot made the download a server error."""
    from studio.server import _download_name
    h = _download_name("東京物語 – Żywot - Schedule and Budget.xlsx")["Content-Disposition"]
    h.encode("latin-1")
    assert "filename*=UTF-8''" in h and "%E6%9D%B1" in h


@pytest.mark.skipif(not __import__("shutil").which("rclone"), reason="rclone isn't installed here")
def test_a_failed_look_at_r2_never_wipes_it(tmp_path):
    """Finding 2: a failed R2 listing at start was taken for an empty bucket; the Studio started blank and the next push
    copied the blank folder over everyone's data. Finding 10: a non-database file named .db went up empty."""
    import subprocess
    import sys
    sync = Path(__file__).resolve().parents[1] / "packaging" / "cloudflare" / "cloud_sync.py"
    bucket, home, bin_ = tmp_path / "bucket", tmp_path / "home", tmp_path / "bin"
    (bucket / "studio" / "users" / "a").mkdir(parents=True); home.mkdir(); bin_.mkdir()
    (bucket / "studio" / "web_users.json").write_text('{"tim@x": {}}')
    (bucket / "studio" / "users" / "a" / "script.txt").write_text("film")
    fail = tmp_path / "FAIL"
    real = __import__("shutil").which("rclone")
    (bin_ / "rclone").write_text(f'#!/bin/sh\nif [ "$1" = "lsf" ] && [ -f {fail} ]; then echo boom >&2; exit 1; fi\nexec {real} "$@"\n')
    (bin_ / "rclone").chmod(0o755)
    env = {**os.environ, "PATH": f"{bin_}:{os.environ['PATH']}", "RCLONE_CONFIG_R2_TYPE": "local", "R2_BUCKET": str(bucket),
           "STUDIO_HOME": str(home), "STUDIO_RESTORED_MARK": str(tmp_path / "mark")}

    def run(cmd):
        return subprocess.run([sys.executable, str(sync), cmd], env=env, capture_output=True, text=True, timeout=120)
    fail.write_text("x")
    src = sync.read_text()
    assert "min(2 ** i, 15)" in src                                      # it does wait and ask again before giving up
    r = subprocess.run([sys.executable, "-c", f"import sys; sys.argv=['x','restore']; import time; time.sleep=lambda s: None; "
                        f"exec(compile(open({str(sync)!r}).read(), 'cloud_sync', 'exec'))"], env=env, capture_output=True, text=True, timeout=120)
    assert r.returncode == 1 and not (tmp_path / "mark").exists()       # R2 never answered: the container doesn't start
    (home / "settings.json").write_text("{}")
    fail.unlink()
    assert "not pushing" in run("push").stdout                          # and nothing goes up from it
    assert (bucket / "studio" / "web_users.json").exists() and (bucket / "studio" / "users" / "a" / "script.txt").exists()
    assert run("restore").returncode == 0 and (home / "users" / "a" / "script.txt").read_text() == "film"
    (home / "users" / "a" / "notes.db").write_text("not a database")
    assert run("push").returncode == 0
    assert (bucket / "studio" / "users" / "a" / "notes.db").read_text() == "not a database"
    (home / "web_users.json").unlink()                                  # a folder that has lost the sign-ins
    assert "not pushing" in run("push").stdout and (bucket / "studio" / "web_users.json").exists()
