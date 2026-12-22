"""S-165 (1.5.0): the new look. Tim, 21 Dec: "modernize and make it look a little clasier"."""
import re
from pathlib import Path

UI = Path(__file__).resolve().parents[1] / "ui"
CSS = (UI / "studio.css").read_text(encoding="utf-8")
JS = (UI / "studio.js").read_text(encoding="utf-8")


def _lum(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return sum(w * (x / 12.92 if x <= .03928 else ((x + .055) / 1.055) ** 2.4) for w, x in zip((.2126, .7152, .0722), c))


def test_no_shouted_capitals():
    for f in ("studio.css", "room.css"):
        assert "text-transform: uppercase" not in (UI / f).read_text(encoding="utf-8")


def test_quiet_text_and_selected_text_still_read():
    """Last value wins in a stylesheet: the quietest text and the selected label keep 4.5:1 on the page and card blacks."""
    for var in ("--fg-4", "--fg-3", "--gold-tab-ink"):
        colour = re.findall(re.escape(var) + r": (#[0-9a-f]{6})", CSS)[-1]
        for back in ("#080808", "#0e0e0e"):
            assert (_lum(colour) + .05) / (_lum(back) + .05) >= 4.5, (var, colour, back)


def test_the_bridge_is_there_and_the_gate_pages_wear_it():
    assert (UI / "brand" / "span.svg").read_text(encoding="utf-8").startswith("<svg")
    assert 'url("brand/span.svg")' in CSS
    h, r = ((UI / f).read_text(encoding="utf-8") for f in ("login.html", "reset.html"))
    assert 'class="gate-page"' in r and "span-art" in r and "<style>" not in r
    assert 'class="lot-page"' in h and "<style>" not in h      # 2.4.0: sign-in is the studio lot


def test_every_tool_is_listed_by_department():
    assert "CAT.groups.map(g =>" in JS and "tools.map(credit)" in JS
    assert "SUITE_FILTER" not in JS
