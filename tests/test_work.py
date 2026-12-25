"""2.4.10. Tim, 25 Dec 2026: "for the auto sign out make sure to save anything if someone is typing into a window". Jon, 22 Dec 2026: "we need to be able
to change the name of docs within the system", "Add a notes section that would be attributed to each project", "We need a walk through set up guide",
"Bridging the gap from script to screen"."""
from pathlib import Path

import pytest

from studio import script, server, store, web, work
from test_web import client, signin  # noqa: F401

ROOT = Path(__file__).resolve().parent.parent
JS, LOGIN = ((ROOT / "ui" / f).read_text(encoding="utf-8") for f in ("studio.js", "login.html"))
FERRY = (ROOT / "tests" / "fixtures" / "night_ferry.fountain").read_bytes()


@pytest.fixture()
def lib(tmp_path, monkeypatch):
    monkeypatch.setenv("STUDIO_HOME", str(tmp_path / "home"))


def _script(tool, title="A.I. GUESS"):
    b = script.parse("night_ferry.fountain", FERRY)
    b["title"] = title
    return store.save_run(tool, title, {"file": "night_ferry.fountain", "sha256": tool}, {"breakdown": b}, {"night_ferry.fountain": FERRY}, summary={"scene_count": b["scene_count"]})


def test_a_new_name_goes_everywhere_and_is_never_changed_back(lib):
    a, b, other = _script("coverage"), _script("schedule"), _script("coverage", "ANOTHER FILM")
    work.add_note("A.I. Guess", "Call the agent", "Jon")
    assert work.rename("coverage", a["id"], "  The Night   Ferry ") == {"title": "The Night Ferry", "renamed": 2}
    for r in (a, b):
        rec, d = store.get_run(r["tool"], r["id"])
        assert rec["title"] == rec["outputs"]["breakdown"]["title"] == "The Night Ferry" and (d / "night_ferry.fountain").is_file()
    assert store.get_run("coverage", other["id"])[0]["title"] == "ANOTHER FILM"
    assert [n["text"] for n in work.notes("the night ferry")] == ["Call the agent"] and work.notes("A.I. GUESS") == []
    rec, d = store.get_run("coverage", a["id"])                                     # an old reading, read again: the name stays
    store.update_run("coverage", a["id"], outputs={"breakdown": rec["outputs"]["breakdown"] | {"parser": 0}})
    again = server.fresh_breakdown("coverage", a["id"])
    assert again["outputs"]["breakdown"]["parser"] == script.PARSER_VERSION and again["title"] == again["outputs"]["breakdown"]["title"] == "The Night Ferry"
    work.rename("coverage", a["id"], "S N O W", everywhere=False)                    # and the start-up tidy leaves it alone
    con = store._index(); store._clean_titles(con); con.close()
    assert store.get_run("coverage", a["id"])[0]["title"] == "S N O W" and store.get_run("schedule", b["id"])[0]["title"] == "The Night Ferry"
    with pytest.raises(work.WorkError):
        work.rename("coverage", a["id"], "  ")


def test_notes_belong_to_a_film_and_to_one_person(client, monkeypatch):  # noqa: F811
    monkeypatch.setenv("STUDIO_WEB", "1")                                           # as on the server: a folder each
    web.add_user("jon@saracenbridge.com", "Jon", "admin", "correct horse battery"); web.add_user("amy@example.com", "Amy", "member", "correct horse battery")
    signin(client)
    n = client.post("/api/notes", json={"title": "Snowstorm", "text": "First"}).json()["notes"][0]
    assert n["by"] == "Jon" and client.get("/api/notes", params={"title": " SNOWSTORM "}).json()["notes"][0]["text"] == "First"
    assert client.post("/api/notes", json={"title": "Snowstorm", "id": n["id"], "text": "Changed"}).json()["notes"][0]["edited"]
    assert client.post("/api/notes", json={"title": "Snowstorm", "text": " "}).status_code == 400
    signin(client, "amy@example.com")
    assert client.get("/api/notes", params={"title": "Snowstorm"}).json()["notes"] == []
    signin(client)
    assert client.post("/api/notes", json={"title": "Snowstorm", "id": n["id"], "remove": True}).json()["notes"] == []


def test_typing_is_kept_through_a_sign_out_for_that_person_only(client, monkeypatch):  # noqa: F811
    monkeypatch.setenv("STUDIO_WEB", "1")                                           # as on the server: a folder each
    web.add_user("jon@saracenbridge.com", "Jon", "admin", "correct horse battery"); web.add_user("amy@example.com", "Amy", "member", "correct horse battery")
    signin(client)
    item = {"area": "page", "tag": "textarea", "type": "textarea", "label": "New note", "nth": 0, "value": "half a thought"}
    assert client.put("/api/web/draft", json={"page": "#/run/coverage/x", "items": [item], "chat": []}).json() == {"saved": 1}
    client.post("/api/web/logout", json={}); assert client.get("/api/web/draft").status_code == 401
    signin(client, "amy@example.com"); assert client.get("/api/web/draft").json() == {}
    signin(client); d = client.get("/api/web/draft").json(); assert d["items"] == [item] and d["page"] == "#/run/coverage/x"
    assert client.put("/api/web/draft", json={"page": "#/", "items": [{"value": "x" * 1_100_000}]}).status_code == 413
    client.put("/api/web/draft", json={"page": "#/", "items": []}); assert client.get("/api/web/draft").json() == {}


def test_a_key_or_a_password_is_never_kept():
    rule = JS[JS.index("const draftable ="):][:420]
    assert '"password"' in rule and '"file"' in rule and 'startsWith("#/settings")' in rule
    assert "draftSend(ASK.msgs" in JS[JS.index("const leave = async"):][:300]


def test_the_guide_and_jons_line():
    assert "Bridging the gap from script to screen" in LOGIN and "Bridging the gap from script to screen" in (ROOT / "ui" / "reset.html").read_text(encoding="utf-8")
    assert 'if (kind === "guide") return await guidePage();' in JS and 'link("#/guide", "Setup guide"' in JS
