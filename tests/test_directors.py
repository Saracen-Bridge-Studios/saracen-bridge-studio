"""S-163 (1.3.22): a Director category like Cast. Tim, 21 Dec: "we need a director catagory just like cast"."""
from pathlib import Path

from studio import casting

JS = (Path(__file__).resolve().parents[1] / "ui" / "studio.js").read_text(encoding="utf-8")


def test_director_shortlist_fits_the_budget():
    r = casting.directors(genre="Horror", budget_usd=5_000_000)
    assert r["considered"] == 500 and r["shortlist"]
    for d in r["shortlist"]:
        assert d["tier_fit"] in ("within", "stretch")
        assert not d["min_budget"] or d["min_budget"] <= 5_000_000
        assert not d["fee_low"] or d["fee_low"] <= casting.FEE_STRETCH * 5_000_000
    assert r["shortlist"][0]["genre_match"]
    assert r["over_budget"] > 0


def test_without_a_budget_every_director_is_open_best_score_first():
    r = casting.directors()
    scores = [d["score"] for d in r["shortlist"]]
    assert r["fit"] == 500 and scores == sorted(scores, reverse=True)


def test_director_search_by_name():
    names = [d["director"] for d in casting.search_directors("nolan")]
    assert "Christopher Nolan" in names


def test_unvalued_names_never_crash_the_search():
    assert isinstance(casting.people_search("zz", "actor"), list)
    assert casting.people_search("", "director") == []


def test_casting_page_has_the_director_card():
    assert "const directorCard = () =>" in JS and "directorCard()," in JS
    assert "search?who=director" in JS and 'pkgAttach("directors"' in JS


def test_wikidata_names_fill_the_gaps_and_link_the_valued():
    """S-164: tens of thousands of working actors and directors from Wikidata, kept apart from the valued tables."""
    from studio import refdata
    n = {r["kind"]: r for r in refdata.rows("SELECT kind, COUNT(*) AS n, COUNT(valued_as) AS v, COUNT(imdb_id) AS i FROM talent_people GROUP BY kind")}
    assert n["actor"]["n"] > 20000 and n["director"]["n"] > 20000
    assert n["actor"]["v"] > 800 and n["director"]["v"] > 400          # linked to the valued, not duplicated
    assert n["actor"]["i"] > 0.9 * n["actor"]["n"]                       # IMDb IDs kept for licensed data later
    hit = casting.people_search("mantovani", "director")
    assert hit and hit[0]["valued"] is False and hit[0]["imdb_id"]
    assert not casting.people_search("christopher nolan", "director")    # valued names stay in the valued search
