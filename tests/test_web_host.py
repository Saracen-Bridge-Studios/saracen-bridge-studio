"""Web host mode (1.3.2; Tim, 22 Nov 2026): the web version hosted from the desktop app, behind a tunnel."""
import importlib
import os
import subprocess
import sys
import time
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def _launcher(monkeypatch):
    monkeypatch.syspath_prepend(str(ROOT))
    import studio_launcher
    return importlib.reload(studio_launcher)


def test_web_setup_uses_its_own_folder_and_reads_the_ai_settings(tmp_path, monkeypatch):
    for k in ("STUDIO_HOME", "STUDIO_WEB", "STUDIO_AI_KEY", "STUDIO_AI_PROVIDER", "STUDIO_AI_MODEL"):
        monkeypatch.delenv(k, raising=False)
    monkeypatch.setenv("HOME", str(tmp_path))
    monkeypatch.setenv("APPDATA", str(tmp_path))
    L = _launcher(monkeypatch)
    folder = Path(L.web_setup())
    assert os.environ["STUDIO_WEB"] == "1"
    assert "web" in folder.name.lower() and folder.name not in ("SaracenStudio", ".saracen-studio")   # never the desktop Library
    f = folder / L.WEB_SETTINGS
    assert "STUDIO_AI_KEY=" in f.read_text()
    assert not os.environ.get("STUDIO_AI_KEY")                     # blank in the file means not set
    assert os.environ["STUDIO_AI_PROVIDER"] == "local"             # and no key means this computer's Gemma (1.3.3)
    f.write_text("STUDIO_AI_PROVIDER=anthropic\nSTUDIO_AI_KEY= test-not-a-real-key \nSTUDIO_AI_MODEL=\n")
    L.web_setup()
    assert os.environ["STUDIO_AI_KEY"] == "test-not-a-real-key" and os.environ["STUDIO_AI_PROVIDER"] == "anthropic"
    for k in ("STUDIO_HOME", "STUDIO_WEB", "STUDIO_AI_KEY", "STUDIO_AI_PROVIDER"):
        os.environ.pop(k, None)


def test_web_host_serves_the_sign_in_page_and_marks_the_cookie_secure_behind_https(tmp_path):
    env = {**os.environ, "STUDIO_HOME": str(tmp_path / "home"), "PYTHONPATH": str(ROOT / "engine")}
    for k in ("STUDIO_WEB", "STUDIO_AI_KEY"):
        env.pop(k, None)
    made = subprocess.run([sys.executable, "-c",
                           "import os,sys; sys.path.insert(0, r'%s'); os.environ['STUDIO_WEB']='1'\n"
                           "from studio import web; print(web.add_user('t@example.com','T','admin'))" % (ROOT / "engine")],
                          env=env, capture_output=True, text=True, timeout=120)
    pw = made.stdout.strip().splitlines()[-1]
    port = 8791
    p = subprocess.Popen([sys.executable, str(ROOT / "studio_launcher.py"), "--web", "--headless", "--port", str(port)], env=env,
                         stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        op = urllib.request.build_opener(urllib.request.ProxyHandler({}))
        for _ in range(200):
            try:
                op.open(f"http://127.0.0.1:{port}/api/health", timeout=1)
                break
            except OSError:
                time.sleep(0.2)
        try:                                                                     # not signed in: nothing of the Library
            op.open(f"http://127.0.0.1:{port}/api/runs", timeout=5)
            raise AssertionError("the Library answered without a sign-in")
        except urllib.error.HTTPError as e:
            assert e.code in (401, 403)
        import json
        req = urllib.request.Request(f"http://127.0.0.1:{port}/api/web/login", method="POST",
                                     data=json.dumps({"email": "t@example.com", "password": pw}).encode(),
                                     headers={"Content-Type": "application/json", "Host": "studio.example.com",
                                              "Origin": "https://studio.example.com", "X-Forwarded-Proto": "https"})
        r = op.open(req, timeout=10)
        cookie = r.headers.get("set-cookie", "")
        assert "Secure" in cookie and "HttpOnly" in cookie
    finally:
        p.terminate()
        p.wait(timeout=20)


def test_the_web_host_can_use_the_host_computers_gemma(tmp_path, monkeypatch):
    """1.3.3 (Tim, 22 Nov): "have it so jon or whoever can use my gemma for now"."""
    from studio import llm, web
    monkeypatch.setenv("STUDIO_HOME", str(tmp_path / "home"))
    monkeypatch.setenv("STUDIO_AI_PROVIDER", "local")
    monkeypatch.delenv("STUDIO_AI_KEY", raising=False)
    monkeypatch.setattr(web, "ENABLED", True)
    monkeypatch.setattr(web, "SCRYPT", {"n": 2 ** 10, "r": 8, "p": 1, "dklen": 32})
    web._sessions.clear(); web._fails.clear()
    gemma = llm.Engine("openai", "http://127.0.0.1:1/v1", "gemma-test")
    monkeypatch.setattr(llm, "_resolve", lambda settings: (gemma, ""))
    monkeypatch.setattr(llm, "can_see", lambda eng: (False, ""))
    assert web.local_ai()
    eng, why = llm.resolve({}, use="writing")
    assert eng is gemma and not why                                # no cloud engine steps in front
    from fastapi.testclient import TestClient
    from studio.server import app
    c = TestClient(app)
    web.add_user("t@example.com", "T", "admin", "correct horse battery")
    assert c.post("/api/web/login", json={"email": "t@example.com", "password": "correct horse battery"}).status_code == 200
    me = c.get("/api/web/me").json()
    assert me["web"] and me["ai"]["local"] and me["ai"]["ready"] and me["ai"]["model"] == "gemma-test"
    st = c.get("/api/ai/status").json()
    assert st["connected"] and st["web"] and st["cloud"]["enabled"] is False


def test_an_admin_picks_the_ai_and_adds_a_key_in_settings(tmp_path, monkeypatch):
    """1.3.4 (Tim, 22 Nov): the three cloud accounts and Gemma as tabs, a key added with Add, then OK to use it."""
    from studio import llm, web, keys
    monkeypatch.setenv("STUDIO_HOME", str(tmp_path / "home"))
    monkeypatch.setenv("STUDIO_AI_PROVIDER", "local")
    monkeypatch.delenv("STUDIO_AI_KEY", raising=False)
    monkeypatch.setattr(web, "ENABLED", True)
    monkeypatch.setattr(web, "SCRYPT", {"n": 2 ** 10, "r": 8, "p": 1, "dklen": 32})
    web._sessions.clear(); web._fails.clear()
    monkeypatch.setattr(llm, "_resolve", lambda settings: (llm.Engine("openai", "http://127.0.0.1:1/v1", "gemma-test"), ""))
    monkeypatch.setattr(llm, "can_see", lambda eng: (False, ""))
    def account(p, k):                                    # 1.3.10: a stand-in account that refuses key IDs
        if not k.startswith("sk-"):
            raise llm.EngineError('401 from https://api.openai.com/v1/models: {"error": {"code": "invalid_api_key"}}')
        return ["gpt-6.1-terra"]
    monkeypatch.setattr(llm, "cloud_models", account)
    from fastapi.testclient import TestClient
    from studio.server import app
    c = TestClient(app)
    web.add_user("boss@example.com", "Boss", "admin", "correct horse battery")
    web.add_user("crew@example.com", "Crew", "member", "correct horse battery")
    assert c.post("/api/web/login", json={"email": "crew@example.com", "password": "correct horse battery"}).status_code == 200
    assert c.get("/api/web/ai").json()["personal"]                       # 1.3.14: a member sees only their own setup
    assert c.put("/api/web/ai", json={"provider": "local", "use": True}).status_code == 400   # and can't touch the company's
    c.post("/api/web/logout")
    assert c.post("/api/web/login", json={"email": "boss@example.com", "password": "correct horse battery"}).status_code == 200
    v = c.get("/api/web/ai").json()
    assert v["provider"] == "local" and [p["id"] for p in v["providers"]] == ["local", "anthropic", "openai", "gemini"]
    assert c.put("/api/web/ai", json={"provider": "openai", "use": True}).status_code == 409   # no key yet
    assert c.put("/api/web/ai", json={"provider": "openai", "key": "too short"}).status_code == 400
    r = c.put("/api/web/ai", json={"provider": "openai", "key": "key_TlOZ" + "x" * 30 + "Un7A"})   # a key ID, not the secret
    assert r.status_code == 424 and "refused" in r.json()["detail"] and "sk-" in r.json()["detail"]
    assert not keys.get("openai")                                                                  # nothing kept
    key = "sk-test-" + "a" * 40
    v = c.put("/api/web/ai", json={"provider": "openai", "key": key}).json()
    ch = next(p for p in v["providers"] if p["id"] == "openai")
    assert ch["has_key"] and ch["hint"] and key not in str(v) and v["provider"] == "local"   # added, not yet in use; never echoed
    v = c.put("/api/web/ai", json={"provider": "openai", "use": True}).json()
    assert v["provider"] == "openai" and web.ai()["key"] == key and not web.local_ai()
    me = c.get("/api/web/me").json()
    assert me["ai"]["provider"] == "openai" and me["ai"]["ready"]
    c.put("/api/web/ai", json={"provider": "openai", "remove_key": True})
    assert keys.get("openai") == "" and not c.get("/api/web/me").json()["ai"]["ready"]
    v = c.put("/api/web/ai", json={"provider": "local", "use": True}).json()
    assert v["provider"] == "local" and web.local_ai()


def test_an_admin_can_choose_a_persons_password(tmp_path, monkeypatch):
    """1.3.4 (Tim, 22 Nov): the admin can type the password when adding someone or resetting theirs."""
    from studio import web
    monkeypatch.setenv("STUDIO_HOME", str(tmp_path / "home"))
    monkeypatch.setattr(web, "ENABLED", True)
    monkeypatch.setattr(web, "SCRYPT", {"n": 2 ** 10, "r": 8, "p": 1, "dklen": 32})
    web._sessions.clear(); web._fails.clear()
    from fastapi.testclient import TestClient
    from studio.server import app
    c = TestClient(app)
    web.add_user("boss@example.com", "Boss", "admin", "correct horse battery")
    c.post("/api/web/login", json={"email": "boss@example.com", "password": "correct horse battery"})
    r = c.post("/api/web/users", json={"email": "Jon@Example.com", "name": "Jon", "role": "member", "password": "chosen-by-boss-1"}).json()
    assert r["password"] == "chosen-by-boss-1" and r["email"] == "jon@example.com" and web.check_password("jon@example.com", "chosen-by-boss-1")
    r = c.post("/api/web/users/jon@example.com/reset", json={"password": "second-choice-22"}).json()
    assert r["password"] == "second-choice-22" and web.check_password("jon@example.com", "second-choice-22")
    r = c.post("/api/web/users/jon@example.com/reset", json={}).json()          # blank: the Studio makes one
    assert len(r["password"]) >= 10 and web.check_password("jon@example.com", r["password"])
    assert c.post("/api/web/users/jon@example.com/reset", json={"password": "short"}).status_code == 400


def test_reload_always_gets_the_newest_studio(tmp_path, monkeypatch):
    """1.3.5 (Tim, 22 Nov): pages name their files with the release stamp and nothing is kept stale."""
    from studio import web
    monkeypatch.setenv("STUDIO_HOME", str(tmp_path / "home"))
    from fastapi.testclient import TestClient
    from studio import server
    c = TestClient(server.app)
    for path in ("/login",) + (() if web.ENABLED else ("/",)):
        r = c.get(path)
        assert r.status_code == 200 and "no-store" in r.headers["cache-control"]
        assert f"/ui/studio.css?v={server.VERSION}-" in r.text
    r = c.get("/ui/studio.js")
    assert r.status_code == 200 and "no-cache" in r.headers["cache-control"]


def test_the_picker_lists_the_accounts_models_and_saves_the_choice(tmp_path, monkeypatch):
    """1.3.6 (Tim, 22 Nov): "ping the api, api tells us what models are available and we choose it"."""
    from studio import llm, web
    monkeypatch.setenv("STUDIO_HOME", str(tmp_path / "home"))
    monkeypatch.setenv("STUDIO_AI_PROVIDER", "local")
    monkeypatch.delenv("STUDIO_AI_KEY", raising=False)
    monkeypatch.setattr(web, "ENABLED", True)
    monkeypatch.setattr(web, "SCRYPT", {"n": 2 ** 10, "r": 8, "p": 1, "dklen": 32})
    web._sessions.clear(); web._fails.clear()
    asked = []
    def fake_models(provider, key):
        asked.append((provider, key))
        return ["model-b", "model-a"]
    monkeypatch.setattr(llm, "cloud_models", fake_models)
    from fastapi.testclient import TestClient
    from studio.server import app
    c = TestClient(app)
    web.add_user("boss@example.com", "Boss", "admin", "correct horse battery")
    c.post("/api/web/login", json={"email": "boss@example.com", "password": "correct horse battery"})
    assert c.get("/api/web/ai-models?provider=anthropic").status_code == 409          # no key yet
    key = "sk-ant-test-" + "b" * 40
    c.put("/api/web/ai", json={"provider": "anthropic", "key": key})
    r = c.get("/api/web/ai-models?provider=anthropic").json()
    assert r["models"] == ["model-b", "model-a"] and r["suggested"] == "model-b" and asked[-1] == ("anthropic", key)
    v = c.put("/api/web/ai", json={"provider": "anthropic", "use": True, "model": "model-a"}).json()
    assert v["provider"] == "anthropic" and web.ai()["model"] == "model-a"
    assert c.get("/api/web/ai-models?provider=anthropic").json()["suggested"] == "model-a"
    assert c.put("/api/web/ai", json={"provider": "anthropic", "use": True, "model": "bad name!"}).status_code == 400


def test_no_written_in_model_when_the_account_can_say(monkeypatch):
    """1.3.8 (Tim, 22 Nov): "stop using gpt 5.5, it's discontinued". With no model chosen, the account's own list decides."""
    from studio import llm
    llm._PICKED.clear()
    monkeypatch.setattr(llm, "cloud_models", lambda p, k: sorted(["chatgpt-x", "gpt-6-luna", "gpt-6.1-terra", "gpt-6.1-sol", "o9"], key=llm._model_order))
    assert llm.CLOUD["openai"]["model"] == "gpt-6.1-terra" and llm.cloud_models("openai", "")[0] == "gpt-6.1-sol"
    assert llm.pick_cloud_model("openai", "sk-test-key-1") == "gpt-6.1-terra"     # the Studio's choice, because the account lists it
    llm._PICKED.clear()
    monkeypatch.setattr(llm, "cloud_models", lambda p, k: ["gpt-7-sol", "gpt-7-terra"])
    assert llm.pick_cloud_model("openai", "sk-test-key-1") == "gpt-7-sol"         # not listed any more: the account's first
    def boom(p, k):
        raise llm.EngineError("offline")
    llm._PICKED.clear()
    monkeypatch.setattr(llm, "cloud_models", boom)
    assert llm.pick_cloud_model("openai", "sk-test-key-2") == "gpt-6.1-terra"     # unreachable: the built-in name as last resort


def test_each_person_sees_only_their_own_library(tmp_path, monkeypatch):
    """1.3.11 (Tim, 28 Nov: "anyone who logs in to web Saracen can see Jon or my full files and history and films.
    User permissions need to be set"): every sign-in has its own Library, its own AI queue and its own Removed list."""
    from studio import jobs, store, web
    monkeypatch.setenv("STUDIO_HOME", str(tmp_path / "home"))
    monkeypatch.setenv("STUDIO_WEB", "1")
    monkeypatch.setattr(web, "ENABLED", True)
    monkeypatch.setattr(web, "SCRYPT", {"n": 2 ** 10, "r": 8, "p": 1, "dklen": 32})
    monkeypatch.setattr(jobs, "ensure_worker", lambda delay=0: None)
    web._sessions.clear(); web._fails.clear()
    from fastapi.testclient import TestClient
    from studio.server import app
    web.add_user("tim@example.com", "Tim", "admin", "correct horse battery")
    web.add_user("jon@example.com", "Jon", "admin", "correct horse battery")
    web.add_user("guest@example.com", "Guest", "member", "correct horse battery")
    with store.as_user("tim@example.com"):
        rec = store.save_run("coverage", "TIMS SECRET FILM", {"file": "a.txt"}, {"breakdown": {}}, {"a.txt": b"INT. HOUSE"})
        store.enqueue("coverage", "coverage", rec["id"], "TIMS SECRET FILM")
    assert not (store.base() / "runs").exists()                   # nothing lands in the shared folder

    def signed_in(email):
        c = TestClient(app)
        assert c.post("/api/web/login", json={"email": email, "password": "correct horse battery"}).status_code == 200
        return c

    tim, jon, guest = signed_in("tim@example.com"), signed_in("jon@example.com"), signed_in("guest@example.com")
    assert [r["title"] for r in tim.get("/api/runs").json()["runs"]] == ["TIMS SECRET FILM"]
    for other in (jon, guest):                                    # another admin and a member alike
        assert other.get("/api/runs").json()["runs"] == []
        assert other.get(f"/api/runs/coverage/{rec['id']}").status_code == 404
        assert other.get(f"/api/runs/coverage/{rec['id']}/files/a.txt").status_code == 404
        assert other.get("/api/jobs").json()["jobs"] == []
        assert "TIMS SECRET FILM" not in other.get("/api/jobs/active").text
        assert other.post("/api/runs/remove", json={"items": [{"tool": "coverage", "id": rec["id"]}]}).status_code in (200, 404)
    assert [r["title"] for r in tim.get("/api/runs").json()["runs"]] == ["TIMS SECRET FILM"]   # still there, untouched

    with store.as_user("tim@example.com"):                        # the worker runs Tim's job inside Tim's Library
        owner, job = jobs._claim()
    assert owner == "tim@example.com" and job["title"] == "TIMS SECRET FILM"
    jobs._current = dict(job, _owner=owner)
    try:
        assert jobs.busy("jon@example.com")["title"] == "Another person's work"
        assert jobs.busy("tim@example.com")["title"] == "TIMS SECRET FILM"
    finally:
        jobs._current = None


def test_the_old_shared_library_goes_to_the_admins_only(tmp_path, monkeypatch):
    """1.3.11: what everyone could see before is Tim's and Jon's work, so it moves to the two admins; members start empty."""
    from studio import store
    monkeypatch.setenv("STUDIO_HOME", str(tmp_path / "home"))
    monkeypatch.delenv("STUDIO_WEB", raising=False)
    rec = store.save_run("coverage", "OLD SHARED FILM", {"file": "a.txt"}, {"breakdown": {}}, {"a.txt": b"x"})
    store.enqueue("coverage", "coverage", rec["id"], "OLD SHARED FILM")
    monkeypatch.setenv("STUDIO_WEB", "1")
    out = store.migrate_shared_library(["jon@example.com", "tim@example.com"])
    assert out["moved"] and not (store.base() / "runs").exists() and (store.base() / store.SHARED_BACKUP / "runs").exists()
    queued = []
    for email in ("jon@example.com", "tim@example.com"):
        with store.as_user(email):
            assert [r["title"] for r in store.list_runs()["runs"]] == ["OLD SHARED FILM"]
            queued.append(len(store.active_jobs()["jobs"]))
    assert sorted(queued) == [0, 1]                               # the waiting AI work runs once, not twice
    with store.as_user("guest@example.com"):
        assert store.list_runs()["runs"] == []
    assert not store.migrate_shared_library(["tim@example.com"])["moved"]   # once only


def test_only_admins_use_the_company_key_members_bring_their_own(tmp_path, monkeypatch):
    """1.3.14 (Tim, 3 Dec: "only jon and i can use the open api no one else they need to use their own"). A member's AI
    work runs on their own key, kept in their own folder; the company's key is never used for them, and the desktop's
    key settings stay closed on the web."""
    from studio import llm, web, keys, server, store
    monkeypatch.setenv("STUDIO_HOME", str(tmp_path / "home"))
    monkeypatch.setenv("STUDIO_AI_PROVIDER", "openai")
    monkeypatch.setenv("STUDIO_AI_KEY", "sk-company-key-000000000000000000")
    monkeypatch.setenv("STUDIO_WEB", "1")
    monkeypatch.setattr(web, "ENABLED", True)
    monkeypatch.setattr(web, "SCRYPT", {"n": 2 ** 10, "r": 8, "p": 1, "dklen": 32})
    monkeypatch.setattr(server, "_check_key", lambda prov, key: ["gpt-test"])
    web._sessions.clear(); web._fails.clear()
    from fastapi.testclient import TestClient
    from studio.server import app
    web.add_user("jon@saracenbridge.com", "Jon", "admin", "correct horse battery")
    web.add_user("amy@example.com", "Amy", "member", "correct horse battery")
    jon, amy = TestClient(app), TestClient(app)
    for c, e in ((jon, "jon@saracenbridge.com"), (amy, "amy@example.com")):
        assert c.post("/api/web/login", json={"email": e, "password": "correct horse battery"}).status_code == 200
    assert jon.get("/api/web/me").json()["ai"]["ready"]                              # admins: the company account
    me = amy.get("/api/web/me").json()["ai"]
    assert me["personal"] and not me["ready"]                                        # a member: nothing until her own key
    with store.as_user("amy@example.com"):
        assert web.ai()["key"] == "" and llm.cloud_engine({}, "writing") is None    # never the company's key
    v = amy.get("/api/web/ai").json()
    assert v["personal"] and [p["id"] for p in v["providers"]] == list(llm.CLOUD)    # no Gemma for members
    assert amy.put("/api/web/ai", json={"provider": "openai", "key": "sk-amys-own-key-1111111111111111"}).status_code == 200
    assert amy.put("/api/web/ai", json={"provider": "openai", "use": True}).status_code == 200
    with store.as_user("amy@example.com"):
        assert web.ai()["key"] == "sk-amys-own-key-1111111111111111"
    with store.as_user("jon@saracenbridge.com"):
        assert web.ai()["key"] == "sk-company-key-000000000000000000"               # the company's is untouched
    assert keys.get("openai") == ""                                                 # nothing written to the shared folder
    assert amy.put("/api/web/ai", json={"provider": "local", "use": True}).status_code == 400
    for call in (lambda: amy.get("/api/cloud"), lambda: amy.put("/api/cloud", json={"provider": "openai", "key": "sk-x" * 10}),
                 lambda: amy.get("/api/cloud/models?provider=openai"), lambda: amy.post("/api/cloud/test", json={}),
                 lambda: amy.post("/api/ai/download", json={"model": "x"})):
        assert call().status_code == 403
    assert jon.get("/api/cloud").status_code == 403                                 # desktop-only on the web, for everyone


def test_admins_see_everyones_projects_members_never_do(tmp_path, monkeypatch):
    """1.3.15 (Tim, 3 Dec: "jon and i have admin meaning we see everything including everyones projects that will
    always stay that way"). An admin can look at any person's Library, files included; it's look-only, and their own AI
    settings stay theirs. A member can't look at anyone else's, whatever cookie they send."""
    from studio import jobs, store, web
    monkeypatch.setenv("STUDIO_HOME", str(tmp_path / "home"))
    monkeypatch.setenv("STUDIO_WEB", "1")
    monkeypatch.setattr(web, "ENABLED", True)
    monkeypatch.setattr(web, "SCRYPT", {"n": 2 ** 10, "r": 8, "p": 1, "dklen": 32})
    monkeypatch.setattr(jobs, "ensure_worker", lambda delay=0: None)
    web._sessions.clear(); web._fails.clear()
    from fastapi.testclient import TestClient
    from studio.server import app
    web.add_user("tim@example.com", "Tim", "admin", "correct horse battery")
    web.add_user("amy@example.com", "Amy", "member", "correct horse battery")
    web.add_user("bob@example.com", "Bob", "member", "correct horse battery")
    with store.as_user("amy@example.com"):
        rec = store.save_run("coverage", "AMYS FILM", {"file": "a.txt"}, {"breakdown": {}}, {"a.txt": b"INT. BARN"})
    with store.as_user("gone@example.com"):                      # a member whose sign-in was later removed
        store.save_run("coverage", "OLD FILM", {"file": "b.txt"}, {"breakdown": {}}, {"b.txt": b"EXT. SEA"})

    def signed_in(email):
        c = TestClient(app)
        assert c.post("/api/web/login", json={"email": email, "password": "correct horse battery"}).status_code == 200
        return c

    tim, bob = signed_in("tim@example.com"), signed_in("bob@example.com")
    people = {p["email"]: p for p in tim.get("/api/web/people").json()["people"]}
    assert set(people) == {"tim@example.com", "amy@example.com", "bob@example.com", "gone@example.com"}
    assert people["gone@example.com"]["removed"] and not people["amy@example.com"]["removed"]
    assert tim.get("/api/runs").json()["runs"] == []             # his own, to start with

    assert tim.post("/api/web/view", json={"email": "amy@example.com"}).json()["viewing"] == "amy@example.com"
    assert tim.get("/api/web/me").json()["viewing"]["name"] == "Amy"
    assert [r["title"] for r in tim.get("/api/runs").json()["runs"]] == ["AMYS FILM"]
    assert tim.get(f"/api/runs/coverage/{rec['id']}").status_code == 200
    assert tim.get(f"/api/runs/coverage/{rec['id']}/files/a.txt").content == b"INT. BARN"
    r = tim.post("/api/runs/remove", json={"items": [{"tool": "coverage", "id": rec["id"]}]})
    assert r.status_code == 403 and "look-only" in r.json()["detail"]
    assert tim.put("/api/settings", json={}).status_code == 403
    assert tim.post("/api/heartbeat").status_code == 200
    assert tim.get("/api/web/ai").json()["personal"] is False    # his AI settings are still the company's
    tim.post("/api/web/view", json={"email": "gone@example.com"})
    assert [r["title"] for r in tim.get("/api/runs").json()["runs"]] == ["OLD FILM"]
    assert tim.post("/api/web/view", json={"email": "nobody@example.com"}).status_code == 404
    tim.post("/api/web/view", json={"email": ""})
    assert tim.get("/api/runs").json()["runs"] == [] and tim.get("/api/web/me").json()["viewing"] is None

    assert bob.get("/api/web/people").status_code == 403
    assert bob.post("/api/web/view", json={"email": "amy@example.com"}).status_code == 403
    bob.cookies.set(web.VIEW_COOKIE, "amy@example.com")          # a hand-made cookie changes nothing for a member
    assert bob.get("/api/runs").json()["runs"] == []
    assert bob.get(f"/api/runs/coverage/{rec['id']}").status_code == 404
    assert bob.get("/api/web/me").json()["viewing"] is None
