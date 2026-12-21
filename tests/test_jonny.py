"""S-167 (1.6.0): a better Jonny. Tim, 21 Dec: "what anout johnny can he be improved?  rule 1"."""
from pathlib import Path

import pytest

import jonny_questions
from studio import assist, bugs, knowledge, server, web

JS = (Path(__file__).resolve().parents[1] / "ui" / "studio.js").read_text(encoding="utf-8")


def test_everyday_questions_find_the_right_document():
    """Before 1.6.0: 6 of 21 and 6 of 20 had the right tool's document first."""
    first, top = jonny_questions.score(knowledge.search, jonny_questions.LEARN)
    assert first >= 19 and top >= 20
    first, top = jonny_questions.score(knowledge.search, jonny_questions.CHECK)
    assert first >= 18 and top >= 18


def test_an_unclear_question_is_left_to_the_page():
    assert knowledge.subject("Help me sharpen this") is None and knowledge.subject("hello") is None
    assert knowledge.subject("Walk me through Finance Plan") == "finance"


def test_he_knows_whether_he_is_on_the_web():
    """He told web users "no website, servers or account sit behind the Studio" and to send studio.log."""
    on, off = (assist.system_prompt(server.CATALOG, {"web": w}, True) for w in (True, False))
    assert "This is the web version" in on and "Everything runs on this computer" not in on and "studio.log" not in on
    assert "Everything runs on this computer" in off and "web version" not in off
    assert "Report a bug" in on and "Report a bug" in off


def test_only_the_tool_in_question_is_described_in_full():
    full = assist.system_prompt(server.CATALOG, {}, True)
    some = assist.system_prompt(server.CATALOG, {"about": ["finance"]}, True)
    assert len(some) < len(full) * .7
    assert all(f"#/tool/{t['id']}" in some for t in server.CATALOG["tools"])              # still knows they all exist


BUDGET = {"currency": "GBP", "jurisdiction": "United Kingdom", "region": "London", "tier": 2, "built": "x", "warnings": ["Two moves a day"],
          "budget": {"base": {"known_total": 1000.0, "allowance_total": 9000.0, "unknown_lines": 2, "shoot_days": 5, "status": "PRELIMINARY",
                              "categories": [{"name": "CAMERA", "known": 1000.0}, {"name": "CAST", "known": 0.0}],
                              "lines": [{"description": "Camera kit", "amount": 1000.0, "status": "card"},
                                        {"description": "MARA", "amount": 9000.0, "status": "allowance"},
                                        {"description": "Director", "amount": None}]}}}


def test_he_never_mixes_placeholder_allowances_into_the_total():
    f = assist.film_facts({"summary": {"pages": 3}, "outputs": {"budget": BUDGET, "breakdown": {"scenes": [{"n": i} for i in range(400)]}}})
    assert "base case: priced total GBP 1,000" in f
    big = next(x for x in f.split("\n") if x.startswith("biggest priced lines"))
    assert "Camera kit GBP 1,000" in big and "MARA" not in big
    assert "NOT included in the priced total, GBP 9,000 in all: MARA GBP 9,000" in f and "no price or allowance (1): Director" in f
    assert len(f) <= assist.FILM_CHARS + 40 and f.index("budget, base") < f.index("breakdown")


@pytest.fixture()
def client(tmp_path, monkeypatch):
    monkeypatch.setenv("STUDIO_HOME", str(tmp_path))
    from fastapi.testclient import TestClient
    return TestClient(server.app)


def _asked(client, monkeypatch, page):
    from studio import llm
    seen = {}

    class E:
        is_cloud = True

        def describe(self):
            return "fake"
    monkeypatch.setattr(llm, "cloud_engine", lambda s, use: E())
    monkeypatch.setattr(llm, "stream", lambda e, system, msgs, **k: seen.update(system=system) or iter(["ok"]))
    r = client.post("/api/assist/chat", json={"messages": [{"role": "user", "content": "Where is the money going?"}], "page": page})
    assert r.status_code == 200
    return seen["system"]


def test_the_open_result_reaches_him_only_when_the_page_is_shared(client, monkeypatch):
    from studio import store
    rec = store.save_run("schedule", "The Night Ferry", {}, {"budget": BUDGET}, {}, {"pages": 3}) if hasattr(store, "save_run") else None
    rid = rec if isinstance(rec, str) else rec["id"]
    path = f"#/run/schedule/{rid}"
    assert "priced total GBP 1,000" in _asked(client, monkeypatch, {"title": "x", "path": path})
    assert "priced total" not in _asked(client, monkeypatch, None)
    assert "INJECTED" not in _asked(client, monkeypatch, {"title": "x", "path": "#/", "film": "INJECTED", "about": ["x"], "web": True})
    assert _asked(client, monkeypatch, {"title": "x", "path": "#/run/schedule/../../etc"})      # a bad address is just no film


def test_a_source_can_be_opened_and_read(client):
    r = knowledge.search("how much can I borrow against presales", None, k=1)[0]
    got = client.get("/api/assist/source", params={"doc": r["doc"], "seq": r["seq"]}).json()
    assert got["text"] == r["text"]
    assert client.get("/api/assist/source", params={"doc": 99999, "seq": 1}).status_code == 404


def test_the_panel_says_what_he_used_and_takes_a_complaint():
    assert "Where Jonny looked" in JS and "Not right?" in JS and "askFollowUps" in JS
    assert "sessionStorage.removeItem(askKey())" in JS[JS.index("async function webSignOut"):][:200]
