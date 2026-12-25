"""2.4.7 (Tim, 25 Dec 2026: "make sure log in time out to the log in page when no use for 30 min")."""
import json
import threading
import time

from studio import jobs, store, web
from test_web import client, signin  # noqa: F401


def _back(minutes):
    for s in web._sessions.values():
        s["used"] -= minutes * 60


def test_thirty_minutes_without_use_signs_out_even_with_the_page_open(client):  # noqa: F811
    assert web.IDLE_S == 1800
    web.add_user("jon@saracenbridge.com", "Jon", "admin", "correct horse battery"); signin(client)
    assert client.get("/api/web/me").json()["away_s"] == 1800
    away = {"X-Studio-Away": "1"}
    _back(20); assert client.get("/api/jobs/active", headers=away).status_code == 200       # the page checking in: not use
    _back(11); assert client.get("/api/jobs/active", headers=away).status_code == 401
    signin(client); _back(20); assert client.get("/api/runs").status_code == 200            # a person: their 30 minutes start again
    _back(20); assert client.get("/api/runs").status_code == 200
    _back(31); assert client.get("/", follow_redirects=False).headers["location"] == "/login"


def test_sign_ins_from_before_this_version_end(tmp_path, monkeypatch):
    monkeypatch.setenv("STUDIO_HOME", str(tmp_path)); monkeypatch.setenv("STUDIO_CLOUD", "1")
    now = time.time(); (store.base() / web.SESSIONS_FILE).write_text(json.dumps({"old": {"email": "a", "created": now, "seen": now}, "new": {"email": "a", "created": now, "used": now}}))
    monkeypatch.setattr(web, "_sessions", {}); monkeypatch.setattr(web, "_sessions_loaded", False)
    web._load_sessions(); assert list(web._sessions) == ["new"]


def test_a_long_job_keeps_the_server_awake(monkeypatch):
    seen = []
    monkeypatch.setenv("STUDIO_CLOUD", "1"); monkeypatch.setenv("STUDIO_PUBLIC_URL", "https://x.example/"); monkeypatch.setattr(jobs, "STAY_UP_S", .01)
    done = threading.Event()
    monkeypatch.setattr(jobs.urllib.request, "urlopen", lambda r, timeout: seen.append(r.full_url) or done.set() or open("/dev/null"))
    jobs._stay_up(done); assert seen == ["https://x.example/api/health"]
