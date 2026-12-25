"""2.4.6 (Tim, 25 Dec 2026: "we are calling it The Bridge now not saracen bridge so lets make that change everywhere ... take out the
purple saracen bridge logo for now too"). The old name may stay only where the software needs it: folders, addresses, Jon's own files."""
import io
import re
import zipfile
from pathlib import Path

from studio import assist, brand, llm, refdata, report, sales

ROOT = Path(__file__).resolve().parent.parent


def test_the_rename_and_what_it_leaves_alone():
    c = brand.clean
    assert c("the Saracen Bridge database, Saracen Bridge's notes, SARACEN BRIDGE ANALYTICS") == "The Bridge database, The Bridge's notes, THE BRIDGE"
    assert c("Saracen Bridge Analytics") == c("Saracen Bridge Studio") == "The Bridge"
    for keep in ("Saracen Bridge Films", "Saracen Bridge Ltd", "jon@saracenbridge.com", "www.saracenbridge.com", "SaracenStudio", None, 4):
        assert c(keep) == keep


def test_no_page_shows_the_old_name_or_logo():
    for f in [*(ROOT / "ui").glob("*.html"), *(ROOT / "ui").glob("*.js"), ROOT / "ui3d" / "lot.js", ROOT / "tools" / "catalog.json",
              *(ROOT / "engine" / "room_hub" / "static").glob("*.js"), *(ROOT / "engine" / "room_hub" / "static").glob("*.webmanifest")]:
        s = re.sub(r"/\*.*?\*/", "", f.read_text(encoding="utf-8"), flags=re.S)
        assert not re.search(r"saracen bridge", s, re.I) and "/ui/logo.png" not in s and "SB_MARKS" not in s, f.name
    assert not (ROOT / "ui" / "logo.png").exists() and not (ROOT / "ui" / "brand" / "marks.js").exists()


def test_reports_and_the_sales_workbook_carry_the_new_name():
    z = zipfile.ZipFile(io.BytesIO(report.Builder().bytes()))
    words = {n: re.sub(r"<[^>]+>", "", z.read(n).decode("utf-8")) for n in z.namelist() if n.endswith(".xml")}
    assert not [n for n, t in words.items() if re.search("saracen bridge", t, re.I)]
    assert "THE BRIDGE" in words["word/header1.xml"] and "The Bridge" in words["word/document.xml"]
    pics = [n for n in z.namelist() if n.endswith((".png", ".jpeg", ".jpg"))]
    assert len(pics) == 1 and z.read(pics[0]) == report.COVER.read_bytes()
    import openpyxl
    wb = openpyxl.load_workbook(io.BytesIO(sales.workbook_bytes({})))
    assert wb["START_HERE"]["A1"].value == "THE BRIDGE"


def test_jonny_the_ai_and_the_databases_use_it(monkeypatch):
    assert "always say The Bridge" in assist.RULES and "inside The Bridge" in assist.RULES
    seen = {}
    monkeypatch.setattr(llm, "_chat_once", lambda engine, system, user, **k: seen.update(system=system, user=user) or "ok")
    try:
        llm.chat(llm.Engine("x", "http://127.0.0.1:1", "m"), "You work for Saracen Bridge Analytics.", "INT. SARACEN BRIDGE - NIGHT")
    except Exception:
        pass
    assert seen["system"] == "You work for The Bridge." and "SARACEN BRIDGE" in seen["user"]      # a script is never touched
    assert not refdata.rows("SELECT analyst FROM talent_directors WHERE analyst LIKE '%x%'") and refdata.rows("SELECT analyst FROM talent_directors LIMIT 1")[0]["analyst"] == "The Bridge"


def test_the_emblem_takes_the_themes_colours():
    """S-202 (Tim, 25 Dec 2026): the emblem is at the top left, and its colour is the theme's, never written in."""
    from pathlib import Path
    ui = Path(__file__).resolve().parents[1] / "ui"
    assert 'class="emblem"' in (ui / "index.html").read_text(encoding="utf-8")
    css = (ui / "studio.css").read_text(encoding="utf-8")
    assert ".emblem { display: block; height: 48px; background: var(--gold-metal);" in css
    assert "fill=" not in (ui / "brand" / "emblem.svg").read_text(encoding="utf-8")
