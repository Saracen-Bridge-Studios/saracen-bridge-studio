"""2.4.5 (Tim, 25 Dec 2026: "can we have a happy holidays message on the studio message today"): it shows for the holidays and takes itself down."""
import json
import re
import shutil
import subprocess
from pathlib import Path

import pytest

UI = Path(__file__).resolve().parent.parent / "ui"
THEME, LOGIN, STUDIO = ((UI / f).read_text(encoding="utf-8") for f in ("theme.js", "login.html", "studio.js"))


def test_every_greeting_uses_it():
    assert "hello = window.SB_HOLIDAY ?" in LOGIN and "from all of us at Saracen Bridge" in LOGIN
    assert "const hello = (window.SB_HOLIDAY ?" in STUDIO


@pytest.mark.skipif(not shutil.which("node"), reason="needs node")
def test_it_comes_and_goes_by_itself():
    rule = re.search(r"window\.SB_HOLIDAY = (\(d => .*?\}\))\(new Date\(\)\);", THEME, re.S).group(1)
    days = [[2026, 11, 23], [2026, 11, 24], [2026, 11, 25], [2026, 11, 31], [2027, 0, 1], [2027, 0, 2], [2027, 6, 1]]
    out = subprocess.run(["node", "-e", f"const f={rule}; console.log(JSON.stringify({json.dumps(days)}.map(d => f(new Date(...d)))))"], capture_output=True, text=True, check=True)
    assert [bool(x) for x in json.loads(out.stdout)] == [False, True, True, True, True, False, False]


def test_the_tree_lights_and_snow_are_only_made_for_the_holidays():
    ui3d = UI.parent / "ui3d"
    lot, scene = ((ui3d / f).read_text(encoding="utf-8") for f in ("lot.js", "scene.js"))
    assert LOGIN.count("holiday: !!window.SB_HOLIDAY") == 2 and "holiday: !!window.SB_HOLIDAY" in STUDIO
    assert "holiday ? dressLot(" in lot and "if (holiday) {" in scene and lot.count("holiday = false") == scene.count("holiday = false") == 1
