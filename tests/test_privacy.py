"""S-198 (2.4.10). Tim, 25 Dec 2026: "no one should be able to see other users info other than jon and i". One member's
work is made in every part of the Studio, then another member calls every address the site has, with the first one's
item, job, report and email in it. Nothing of hers may come back, and nothing of hers may change. New addresses are
covered as they are added, because the list is read from the app itself."""
import hashlib
import io
import re

import pytest

MARK = "ZEPHYRINE"                     # in everything Amy makes, and nowhere else


def _tree(root):
    return {str(p.relative_to(root)): hashlib.sha256(p.read_bytes()).hexdigest() for p in root.rglob("*")
            if p.is_file() and not p.name.endswith(("-wal", "-shm"))}


@pytest.fixture()
def team(tmp_path, monkeypatch):
    from studio import jobs, web
    monkeypatch.setenv("STUDIO_HOME", str(tmp_path / "home"))
    monkeypatch.setenv("STUDIO_WEB", "1")
    monkeypatch.setattr(web, "ENABLED", True)
    monkeypatch.setattr(web, "SCRYPT", {"n": 2 ** 10, "r": 8, "p": 1, "dklen": 32})
    monkeypatch.setattr(jobs, "ensure_worker", lambda delay=0: None)
    web._sessions.clear(); web._fails.clear()
    from fastapi.testclient import TestClient
    from studio.server import app

    def signed_in(name, role):
        web.add_user(f"{name}@example.com", name.title(), role, "correct horse battery")
        c = TestClient(app, raise_server_exceptions=False)
        assert c.post("/api/web/login", json={"email": f"{name}@example.com", "password": "correct horse battery"}).status_code == 200
        return c
    return signed_in("tim", "admin"), signed_in("zephyrine", "member"), signed_in("bob", "member")


def _fill(amy):
    """One member's work, in every part that keeps any."""
    from studio import store
    with store.as_user("zephyrine@example.com"):
        scenes = [{"number": 1, "heading": f"INT. {MARK} BARN - DAY", "int_ext": "INT", "location": f"{MARK} BARN", "time_of_day": "DAY",
                   "characters": [MARK], "lines": 30}]
        ids = {}
        for tool in ("coverage", "schedule", "sales", "finance", "lookbook", "bfi", "greenlight", "incentives", "brand", "casting"):
            ids[tool] = store.save_run(tool, f"{MARK} FILM", {"file": "a.txt"},
                                       {"breakdown": {"pages": 4, "scene_count": 1, "scenes": scenes, "cast": [{"name": MARK, "dialogue_blocks": 3}]}},
                                       {"a.txt": f"INT. {MARK}".encode()})["id"]
        job = store.enqueue("coverage", "coverage", ids["coverage"], f"{MARK} FILM", {})
    assert amy.post("/api/notes", json={"title": f"{MARK} FILM", "text": f"{MARK} note"}).status_code == 200
    assert amy.put("/api/web/draft", json={"page": "#/", "items": [{"k": "x", "v": f"{MARK} typing"}]}).status_code == 200
    bug = amy.post("/api/web/bugs", data={"text": f"{MARK} bug"}, files={"shots": ("a.png", io.BytesIO(b"\x89PNG\r\n\x1a\n" + b"0" * 64), "image/png")})
    assert bug.status_code == 200, bug.text
    return ids, job["id"] if isinstance(job, dict) else job, bug.json()["id"]


def test_another_member_can_reach_nothing_and_change_nothing(team, monkeypatch):
    from studio import jobs, ocr, store, web
    from studio.server import app
    tim, amy, bob = team
    ids, job, bug = _fill(amy)
    with store.as_user("zephyrine@example.com"):
        root = store.home()
    before = _tree(root)
    # her work is running and her scan is being read while he looks
    monkeypatch.setattr(jobs, "_current", {"id": job, "user": "zephyrine@example.com", "title": f"{MARK} FILM", "kind": "coverage", "tool": "coverage"})
    skip = {"/api/web/logout", "/api/web/login", "/api/web/password", "/api/web/reset-password", "/api/heartbeat"}
    tried, opened = 0, []
    for route in app.routes:
        for method in sorted(getattr(route, "methods", None) or []):
            if route.path in skip or method == "HEAD":
                continue
            for tool, rid in ids.items():
                values = {"tool": tool, "run_id": rid, "job_id": str(job), "rid": bug, "n": "0", "email": "zephyrine@example.com",
                          "name": "a.txt", "app_id": "x", "agent_id": "x", "project": f"{MARK} FILM"}
                path = re.sub(r"\{(\w+)(:\w+)?\}", lambda m: values.get(m[1], "x"), route.path)
                q = {"run_id": rid, "tool": tool, "id": rid, "title": "FILM", "email": "zephyrine@example.com", "project": "FILM"}
                body = {"run_id": rid, "run_ids": [rid], "tool": tool, "id": job if "jobs" in path else rid, "items": [{"tool": tool, "id": rid}],
                        "email": "zephyrine@example.com", "title": "FILM", "key": f"{tool}/{rid}", "text": "x", "message": "what is on screen?",
                        "context": {"tool": tool, "run_id": rid}, "jurisdiction": "United Kingdom"}
                r = bob.request(method, path, params=q, json=None if method == "GET" else body)
                tried += 1
                text = r.content.decode("utf-8", "replace")
                if MARK.lower() in text.lower():
                    opened.append(f"{method} {path} -> {r.status_code}: {text[:160]}")
    assert tried > 500 and not opened, "\n".join(opened[:20])
    assert _tree(root) == before, "his calls changed something of hers"

    # out of his own folder by the path
    mine = root.name
    for bad in (f"../../../{mine}/runs/coverage/{ids['coverage']}", f"..%2F..%2F..%2F{mine}%2Fruns%2Fcoverage%2F{ids['coverage']}"):
        for p in (f"/api/runs/coverage/{bad}", f"/api/runs/coverage/{bad}/files/a.txt", f"/api/runs/coverage/x/files/{bad}/a.txt"):
            assert MARK not in bob.get(p).text
        assert bob.post("/api/runs/coverage/x/rename", json={"run_id": bad, "title": "MINE"}).status_code >= 400
    # she still has it all, and Tim can look
    assert len(amy.get("/api/runs").json()["runs"]) == len(ids)
    assert MARK in amy.get("/api/notes", params={"title": f"{MARK} FILM"}).text
    assert tim.post("/api/web/view", json={"email": "zephyrine@example.com"}).status_code == 200
    assert len(tim.get("/api/runs").json()["runs"]) == len(ids)
    assert MARK in tim.get("/api/web/bugs").text
    f = amy.get(f"/api/runs/coverage/{ids['coverage']}/files/a.txt")
    assert f.status_code == 200 and "private" in f.headers["cache-control"]


def test_a_member_cannot_list_or_run_the_team(team):
    _, _, bob = team
    for m, p in (("GET", "/api/web/people"), ("GET", "/api/web/users"), ("POST", "/api/web/users"), ("POST", "/api/web/users/tim@example.com/reset"),
                 ("DELETE", "/api/web/users/tim@example.com")):
        r = bob.request(m, p, json=None if m == "GET" else {"email": "new@example.com", "name": "N", "role": "admin"})
        assert r.status_code == 403 and "tim@" not in r.text, (m, p, r.text)


def test_what_the_browser_keeps_is_kept_per_person():
    from pathlib import Path
    js = (Path(__file__).resolve().parents[1] / "ui" / "studio.js").read_text(encoding="utf-8")
    for key in ("sb-sales-package", "sb-assessor"):
        assert f'localStorage.setItem("{key}"' not in js and f'localStorage.setItem(mineKey("{key}")' in js
