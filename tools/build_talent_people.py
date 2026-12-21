"""Build talent_people in data/studio_reference.db from a Wikidata pull (1.3.22).

Tim, 21 Dec: "we need the db filled in with cast and directors from imdb and other sites". IMDb's terms forbid scraping
and its free files are non-commercial only, so names come from Wikidata (CC0, free for commercial use): everyone credited
as cast (two or more films) or director on a feature film with an IMDb ID released since the pull's first year, with
their IMDb ID kept so licensed IMDb figures can be joined later. These are facts only: nobody here is valued until the
Saracen Bridge formulas score them. Anyone already in the valued actor or director tables is linked, not duplicated.

Usage: python tools/build_talent_people.py <folder with q_*.json, people_*.json>
"""
import glob, json, os, sqlite3, sys, unicodedata
from datetime import date

DB = os.path.join(os.path.dirname(__file__), "..", "data", "studio_reference.db")


def norm(s: str) -> str:
    s = unicodedata.normalize("NFKD", s or "").encode("ascii", "ignore").decode().casefold()
    return " ".join("".join(ch if ch.isalnum() else " " for ch in s).split())


def main(src: str) -> None:
    films, last = {}, {}
    cast, dirs = {}, {}
    for f in sorted(glob.glob(os.path.join(src, "q_*.json")) + glob.glob(os.path.join(src, "h_*.json"))):
        year = int(os.path.basename(f).split("_")[1])
        for film, p, role in json.load(open(f)):
            book = cast if role == "cast" else dirs
            book.setdefault(p, set()).add(film)
            last[p] = max(last.get(p, 0), year)
    people = {}
    for f in sorted(glob.glob(os.path.join(src, "people_*.json"))):
        for r in json.load(open(f)):
            q = r["p"].rsplit("/", 1)[1]
            if q in people and people[q].get("imdb"):
                continue
            people[q] = r
    con = sqlite3.connect(DB)
    valued_a = {norm(n): n for (n,) in con.execute("SELECT actor FROM talent_actors")}
    valued_d = {norm(n): n for (n,) in con.execute("SELECT director_name FROM talent_directors")}
    con.execute("DROP TABLE IF EXISTS talent_people")
    con.execute("""CREATE TABLE talent_people (wikidata_id TEXT, kind TEXT, name TEXT, name_key TEXT, gender TEXT,
        birth_year INTEGER, nationality TEXT, imdb_id TEXT, films INTEGER, last_film_year INTEGER, valued_as TEXT,
        source TEXT, fetched TEXT, PRIMARY KEY (wikidata_id, kind))""")
    rows = 0
    for kind, book, need, valued in (("actor", cast, 2, valued_a), ("director", dirs, 1, valued_d)):
        for q, fs in book.items():
            r = people.get(q)
            if len(fs) < need or not r or not r.get("name") or r["name"] == q:
                continue
            key = norm(r["name"])
            born = (r.get("born") or "")[:4]
            con.execute("INSERT INTO talent_people VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)",
                        (q, kind, r["name"], key, (r.get("g") or "").capitalize() or None,
                         int(born) if born.isdigit() else None, r.get("nat") or None, r.get("imdb") or None,
                         len(fs), last.get(q), valued.get(key), "Wikidata (CC0)", date.today().isoformat()))
            rows += 1
    con.execute("CREATE INDEX IF NOT EXISTS talent_people_key ON talent_people (kind, name_key)")
    con.commit()
    for kind in ("actor", "director"):
        n, v = con.execute("SELECT COUNT(*), COUNT(valued_as) FROM talent_people WHERE kind = ?", (kind,)).fetchone()
        print(f"{kind}s: {n} ({v} already valued)")
    con.execute("VACUUM")
    con.close()


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else ".")
