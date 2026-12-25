"""S-166 (1.5.1): a Report a bug button on every page, with a screenshot. Tim, 21 Dec: "each page should have its own button so we
know what page it was an issue"."""
from pathlib import Path

import pytest

from studio import bugs, store, web

PNG = b"\x89PNG\r\n\x1a\n" + b"\0" * 40
JS = (Path(__file__).resolve().parents[1] / "ui" / "studio.js").read_text(encoding="utf-8")


@pytest.fixture()
def make(tmp_path, monkeypatch):
    monkeypatch.setenv("STUDIO_HOME", str(tmp_path / "home"))
    monkeypatch.setattr(web, "ENABLED", True)
    monkeypatch.setattr(web, "SCRYPT", {"n": 2 ** 10, "r": 8, "p": 1, "dklen": 32})
    web._sessions.clear(); web._fails.clear()
    from fastapi.testclient import TestClient
    from studio.server import app
    for who, role in (("tim", "admin"), ("sam", "member"), ("ann", "member")):
        web.add_user(f"{who}@x.com", who.title(), role, "correct horse battery")

    def client(who=None):
        c = TestClient(app)
        if who:
            assert c.post("/api/web/login", json={"email": f"{who}@x.com", "password": "correct horse battery"}).status_code == 200
        return c
    return client


def send(c, text="The total is wrong", shots=(("a.png", PNG),), **k):
    return c.post("/api/web/bugs", data={"text": text, "page": "Production / Scheduling & Budgeting", "link": "#/tool/schedule", **k},
                  files=[("shots", (n, d, "image/png")) for n, d in shots] or None)


def test_a_report_knows_its_page_and_person_and_reaches_the_admins(make):
    sam, tim, ann = make("sam"), make("tim"), make("ann")
    rid = send(sam).json()["id"]
    r = tim.get("/api/web/bugs").json()
    assert r["all"] and r["open"] == 1
    x = r["reports"][0]
    assert (x["page"], x["link"], x["email"], x["name"]) == ("Production / Scheduling & Budgeting", "#/tool/schedule", "sam@x.com", "Sam")
    s = tim.get(f"/api/web/bugs/{rid}/shot/1")
    assert s.content == PNG and s.headers["content-type"] == "image/png" and s.headers["x-content-type-options"] == "nosniff"
    # each member sees only their own, and only an admin marks one fixed
    assert len(sam.get("/api/web/bugs").json()["reports"]) == 1 and ann.get("/api/web/bugs").json()["reports"] == []
    assert ann.get(f"/api/web/bugs/{rid}/shot/1").status_code == 404 and sam.get(f"/api/web/bugs/{rid}/shot/1").status_code == 200
    assert sam.put(f"/api/web/bugs/{rid}", json={"status": "fixed"}).status_code == 403
    assert tim.put(f"/api/web/bugs/{rid}", json={"status": "fixed"}).json()["closed_by"] == "Tim"
    assert sam.get("/api/web/bugs").json()["reports"][0]["status"] == "fixed"


def test_signed_out_people_cannot_report_or_read(make):
    c = make()
    assert send(c).status_code == 401 and c.get("/api/web/bugs").status_code == 401


def test_only_real_pictures_and_only_a_few(make):
    c = make("sam")
    assert send(c, shots=[("x.png", b"<svg onload=alert(1)>")]).status_code == 400
    assert send(c, shots=[("x.png", PNG)] * 4).status_code == 400
    assert send(c, shots=[("x.png", PNG + b"\0" * bugs.MAX_SHOT)]).status_code == 413
    assert send(c, text="   ").status_code == 400 and send(c, text="x" * 5001).status_code == 413
    assert bugs.listing() == []                                                   # nothing half-saved
    assert send(c, shots=[], link="javascript:alert(1)").status_code == 200
    assert bugs.listing()[0]["link"] == "" and bugs.listing()[0]["shots"] == []


def test_ids_cannot_reach_other_files(make):
    (store.base() / "report.json").write_text("{}")
    c = make("tim")
    for bad in ("..", "%2e%2e", "20261221-000000-zzzzzzzz"):
        assert c.get(f"/api/web/bugs/{bad}/shot/1").status_code == 404


def test_reports_are_kept_with_the_team_files_that_are_backed_up(make):
    send(make("sam"))
    assert list((store.base() / "bugs").glob("*/report.json"))


def test_the_button_is_in_the_top_bar_every_page_draws():
    bar = JS[JS.index("function topbar(crumbs)"):JS.index("let WORK =")]
    assert "onclick: reportBug" in bar


def test_the_bug_list_button_is_for_admins_only(make):
    """S-201 (Tim, 25 Dec 2026): "prefece with for jon and tims eye only"."""
    assert 'WEB.web && seesBugs() ? el("button", { type: "button", class: "bug-btn bug-list-btn"' in JS and "For Jon and Tim's eyes only" in JS
    rid = send(make("sam"), "SAMS REPORT").json()["id"]
    assert "SAMS REPORT" not in make("ann").get("/api/web/bugs").text
    assert make("sam").put(f"/api/web/bugs/{rid}", json={"status": "fixed"}).status_code == 403
    assert make("tim").put(f"/api/web/bugs/{rid}", json={"status": "fixed"}).json()["status"] == "fixed"
