"""2.4.11. Jon, 23 Dec 2026: "We need to account for more than one location country city, state region for schedule & budgeting"."""
import io

import openpyxl
import pytest

from studio import budget
from test_budget import breakdown

ABROAD = [{"jurisdiction": "Ireland", "region": None, "city": "Galway", "sites": ["HARBOUR"]}]


def _build(places=None, **k):
    return budget.build(breakdown(), jurisdiction="United Kingdom", region=None, tier=2, pages_per_day=None, inputs=k.pop("inputs", {}), places=places, **k)


def test_without_places_nothing_changes():
    a, b = _build(), _build(places=[])
    assert a["budget"] == b["budget"] and a["stripboard"] == b["stripboard"] and "places" not in a


@pytest.mark.parametrize("scenario", budget.SCENARIOS)
def test_each_place_is_one_block_and_the_money_adds_up(scenario):
    r = _build(ABROAD)
    main, away = r["places"]
    assert away["label"] == "Galway, Ireland" and away["currency"] == "EUR" and r["currency"] == "GBP"
    b = r["budget"][scenario]
    assert main["days"][scenario] + away["days"][scenario] == b["shoot_days"] == r["schedule"][scenario]["shoot_days"]
    assert main["spend"][scenario] + away["spend"][scenario] == pytest.approx(b["known_total"], abs=.05)
    assert away["spend"][scenario] > 0
    seen = [d["place"] for d in r["stripboard"]]
    assert seen == sorted(seen) and set(seen) == {0, 1}
    by = {s["number"]: s["location"] for s in breakdown()["scenes"]}
    for d in r["stripboard"]:
        assert all((by[n] == "HARBOUR") == (d["place"] == 1) for n in d["scenes"])
    assert {n for d in r["stripboard"] for n in d["scenes"]} == set(by)


def test_the_place_is_priced_on_its_own_card_and_converted():
    r = _build(ABROAD)
    line = next(x for x in r["budget"]["base"]["lines"] if x["description"].startswith("Gaffer") and x.get("place"))
    irish = budget.build(breakdown(), jurisdiction="Ireland", region=None, tier=2, pages_per_day=None, inputs={})
    home = next(x for x in irish["budget"]["base"]["lines"] if x["description"] == "Gaffer")
    k = budget.Card("United Kingdom").in_local(1.0, "EUR")
    days = r["places"][1]["days"]["base"]
    def daily(x):
        return x["rate"] / (5 if "week" in x["unit"] else 1)
    assert daily(line) == pytest.approx(daily(home) * k, rel=.001)
    assert line["amount"] == pytest.approx(daily(line) * days, rel=.01)      # only the days shot there: no second prep


def test_two_cities_in_one_country_and_a_place_with_no_scenes():
    r = _build([{"jurisdiction": "United Kingdom", "city": "Leeds", "sites": ["OFFICE"]}, {"jurisdiction": "Malta" if "Malta" in {j["jurisdiction"] for j in budget.jurisdictions()} else "Ireland", "city": "Nowhere", "sites": []}])
    assert [p["label"] for p in r["places"]][1:] == ["Leeds, United Kingdom"]
    assert any("Nowhere" in w for w in r["warnings"])
    todo = [x for x in r["budget"]["base"]["lines"] if x.get("place") and x["description"].startswith("Travel, accommodation")]
    assert len(todo) == 1 and todo[0]["amount"] is None                     # said to be missing, never counted as zero


def test_a_price_entered_for_one_place_stays_with_it():
    r = _build(ABROAD)
    t = next(x for x in r["budget"]["base"]["lines"] if x.get("place") and x["description"].startswith("Travel, accommodation"))
    from studio.budget import workbook
    wb = workbook("FILM", r)
    wb = openpyxl.load_workbook(io.BytesIO(wb)) if isinstance(wb, bytes) else wb
    assert "Places" in wb.sheetnames and wb["Places"].max_row == 3
    again = _build(ABROAD, inputs={"overrides": {f"{t['account']}|{t['description']}": 5000}})
    d = again["budget"]["base"]["known_direct"] - r["budget"]["base"]["known_direct"] if "known_direct" in r["budget"]["base"] else None
    x = next(x for x in again["budget"]["base"]["lines"] if x["description"] == t["description"])
    assert x["amount"] == 5000 and (d is None or d == pytest.approx(5000, abs=.05))
    assert again["places"][1]["spend"]["base"] == pytest.approx(r["places"][1]["spend"]["base"] + 5000, abs=.05)
