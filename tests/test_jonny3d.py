"""S-170 (2.1.0): Jonny in 3D. Tim, 21 Dec: "Could we animate Johnny more ... make this magical. It's Hollywood"."""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
JS, CSS, FIG = ((ROOT / p).read_text(encoding="utf-8") for p in ("ui/studio.js", "ui/studio.css", "ui3d/jonny.js"))
ASSIST = (ROOT / "engine" / "studio" / "assist.py").read_text(encoding="utf-8")


def test_every_mood_and_act_the_studio_asks_for_exists():
    moods = set(re.findall(r"^  (\w+)\(t, a", FIG, re.M)); acts = set(re.findall(r"^  (\w+): \[[\d.]+, \(t, a", FIG, re.M))
    assert {"idle", "listen", "think", "talk", "concern"} <= moods and {"enter", "bow", "snap", "wave", "hop"} <= acts
    assert set(re.findall(r'fig\.mood\("(\w+)"\)', JS)) <= moods
    assert {a for q in re.findall(r"fig\.play\(([^)]*)\)", JS) for a in re.findall(r'"(\w+)"', q)} <= acts


def test_one_figure_only_and_the_drawing_stays_for_machines_that_cannot():
    assert JS.count("createJonny(") == 1                                    # browsers allow only a few 3D pictures on a page
    alive = JS[JS.index("async function jonAlive"):JS.index("function jonHeard")]
    assert "calm: calmNow()" in alive and 'pictureOf("jonny")' in alive        # standing still, or a picture: never the flat drawing
    assert "jonSvg(false)" in JS and ".has-3d > .jon-svg" in CSS


def test_his_entrance_is_once_a_day_and_never_over_work():
    p = JS[JS.index("function jonPremiere"):JS.index("function jonMood")]
    assert "tipsOn()" in p and "jon-premiere" in p and "home" in p
    assert 'addEventListener("pointerdown", end, true)' in p and 'addEventListener("hashchange", end)' in p


def test_the_showman_stays_out_of_the_figures():
    assert "old Hollywood" in ASSIST and "Never put showmanship in the steps, the figures" in ASSIST
    assert "Never imitate a real actor" in ASSIST
