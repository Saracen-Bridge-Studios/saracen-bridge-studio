"""S-168 (2.0.0): the 3D bridge, the turning screenplay and page turns. Tim, 21 Dec: "can we bring 3d, or book like animation to this site"."""
import hashlib
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
UI = ROOT / "ui"
JS, BOOK, CSS, LOGIN = ((UI / f).read_text(encoding="utf-8") for f in ("studio.js", "book.js", "studio.css", "login.html"))


def test_the_built_scene_matches_its_source_and_needs_no_internet():
    built = (UI / "scene3d.js").read_text(encoding="utf-8")
    sha = hashlib.sha256((ROOT / "ui3d" / "scene.js").read_bytes() + (ROOT / "ui3d" / "jonny.js").read_bytes()).hexdigest()[:16]
    assert f"({sha})" in built[:300], "ui3d/scene.js changed: run scripts/build_scene.sh"
    assert (UI / "vendor" / "LICENSE-three.txt").exists() and (UI / "fonts" / "LICENSE-CourierPrime.txt").exists()
    assert not re.search(r"""(?:import|from)\s*\(?["']https?:""", built + BOOK)


def test_the_scene_clock_never_runs_backwards():
    """A first frame can be stamped before the scene started: that gave the arch a negative position and stopped the scene."""
    assert "Math.max(0, n - last)" in (ROOT / "ui3d" / "scene.js").read_text(encoding="utf-8")


def test_everything_moving_can_be_switched_off_and_the_drawn_bridge_stays():
    assert "prefers-reduced-motion" in LOGIN and "sb-motion" in LOGIN and "span-art" in LOGIN
    for part in ("async function bridgeIn", "async function turnTo"):
        assert "calmNow()" in JS[JS.index(part):][:400]
    assert "calmNow()" in BOOK and "body.calm .book" in CSS and "body.calm .main .credits" in CSS


def test_the_script_holds_every_tool_as_a_real_link():
    assert "CAT.groups.map(g =>" in BOOK and 'href: `#/tool/${t.id}`' in BOOK


def test_sign_in_never_waits_on_the_3d():
    """If the scene can't load, signing in goes straight through; if it stalls, the flight has a time limit."""
    assert "if (window.crossOver) await window.crossOver();" in LOGIN
    assert "setTimeout(res, ms + 700)" in (ROOT / "ui3d" / "scene.js").read_text(encoding="utf-8")


def test_a_turning_page_keeps_its_margins_and_covers_the_page_below():
    # margins are percentages: a page laid straight in a narrow strip loses them, and its text jumps to the corner mid-turn
    assert 'class: "full-page"' in BOOK and "width:${W}px` }, c)" in BOOK and ".face > .full-page { position: absolute" in CSS
    # in the same plane as the page below, the page below shows through the closed cover
    assert ".leaf { left: 50%; transform: translateZ(1px)" in CSS


def test_the_book_never_restyles_the_tool_pages():
    # 2.0.0 went out with `.wide`, `.stack` and `.pg` for the book: names the tool pages and Settings already used, so their panels
    # collapsed over each other. A name the pages use may only be styled here through something that belongs to 2.0.0.
    ours = {"hero", "has-gl", "span-art", "gate-page", "gate-stage", "main", "credits", "suite-title", "calm",
            "jon-dock", "jon-3d", "jon-gl", "jon-line", "has-3d", "ask-stage",
            "ask", "ask-head", "ask-list", "ask-empty", "ask-compose", "ask-size", "msg", "ask-send",
            "theme-btn", "theme-dot", "theme-row", "theme-pop", "theme-grid"}                # 2.1.0: Jonny's own
    pages = JS + "".join((UI / f).read_text(encoding="utf-8") for f in ("room.js", "room-meet.js", "room-callsheet.js"))
    used = {c for q in re.findall(r"""class["\s]*[:=]\s*[`"']([^`"']+)""", pages) for c in re.split(r"[\s${}]+", q)}
    rules = re.sub(r"/\*.*?\*/", "", CSS[CSS.index("*/", CSS.index("= 2.0.0 (Tim")) + 2:], flags=re.S)
    first = {m for sel in re.findall(r"([^{}]+)\{", rules) if "@" not in sel for part in sel.split(",") for m in re.findall(r"^\s*\.([A-Za-z][\w-]*)", part)}
    assert first, "no rules found"
    assert not (first & used) - ours, f"these would restyle other pages: {sorted((first & used) - ours)}"
