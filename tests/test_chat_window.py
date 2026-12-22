"""S-171 (2.2.0): Jonny's chat is a small window. Tim, 21 Dec: "a chat window is a better way to go for talking to him not a one third page"."""
import re
from pathlib import Path

UI = Path(__file__).resolve().parent.parent / "ui"
JS, CSS = ((UI / f).read_text(encoding="utf-8") for f in ("studio.js", "studio.css"))
NEW = CSS[CSS.index("= 2.2.0 (Tim"):]


def test_it_is_a_window_not_a_side_panel():
    rule = re.search(r"^\.ask \{([^}]*)\}", NEW, re.M).group(1)
    assert "top: auto" in rule and "min(388px" in rule and "min(500px" in rule


def test_it_moves_remembers_its_place_and_cannot_leave_the_screen():
    place, drag = JS[JS.index("function askPlace"):JS.index("function askDrag")], JS[JS.index("function askDrag"):JS.index("function askToggle")]
    assert "Math.max(8, Math.min(" in place and "jonny-window" in place and "askSmall()" in place
    assert 'closest("button, a")' in drag and 'addEventListener("resize"' in drag and "dblclick" in drag


def test_its_states_do_not_borrow_names_the_studio_already_styles():
    # `.ask.big` turned the whole chat into headline type, because `.big` already meant that
    old = re.sub(r"/\*.*?\*/", "", CSS[:CSS.index("= 1.5.0")], flags=re.S)
    states = set(re.findall(r"\.ask\.([a-z][\w-]*)", NEW)) - {"open"}
    alone = {s for s in states if re.search(rf"(?:^|[,}}\s])\.{re.escape(s)}\s*[{{,]", old)}
    assert states and not alone, alone
