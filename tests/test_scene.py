"""S-168 (2.0.0): the 3D bridge, the turning screenplay and page turns. Tim, 21 Dec: "can we bring 3d, or book like animation to this site"."""
import hashlib
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
UI = ROOT / "ui"
JS, BOOK, CSS, LOGIN = ((UI / f).read_text(encoding="utf-8") for f in ("studio.js", "book.js", "studio.css", "login.html"))


def test_the_built_scene_matches_its_source_and_needs_no_internet():
    built = (UI / "scene3d.js").read_text(encoding="utf-8")
    sha = hashlib.sha256((ROOT / "ui3d" / "scene.js").read_bytes() + (ROOT / "ui3d" / "jonny.js").read_bytes() + (ROOT / "ui3d" / "lot.js").read_bytes()).hexdigest()[:16]
    assert f"({sha})" in built[:300], "ui3d/scene.js changed: run scripts/build_scene.sh"
    assert (UI / "vendor" / "LICENSE-three.txt").exists() and (UI / "fonts" / "LICENSE-CourierPrime.txt").exists()
    assert not re.search(r"""(?:import|from)\s*\(?["']https?:""", built + BOOK)


def test_the_scene_clock_never_runs_backwards():
    """A first frame can be stamped before the scene started: that gave the arch a negative position and stopped the scene."""
    assert "Math.max(0, n - last)" in (ROOT / "ui3d" / "scene.js").read_text(encoding="utf-8")


def test_everything_moving_can_be_switched_off_but_nobody_is_left_with_a_flat_page():
    """2.3.3 (Tim, 22 Dec: "None of the 3d worked on my laptop everything is 2d"): Windows' animation setting, or graphics acceleration
    being off, swapped the whole Studio for flat drawings and never said so. Now it stands still in 3D, or shows a picture of the 3D, says why,
    and since 2.4.3 (Tim: "I want everyone to see the animations by default") it plays unless stopped, which is one click."""
    theme = (UI / "theme.js").read_text(encoding="utf-8")
    assert 'calm = pref === "still";' in theme                                   # the person's own choice, and since 2.4.3 only that
    assert "SB_MOTION.calm" in LOGIN and "/ui/brand/still/gate-" in LOGIN and "calmNow()" in BOOK
    for part in ("async function bridgeIn", "async function jonAlive", "async function turnTo"):
        assert "calmNow()" in JS[JS.index(part):][:420], part
    assert "calmNow() ||" not in JS[JS.index("async function bridgeIn"):][:200] and "body.calm .book" not in CSS
    assert "prefers-reduced-motion" not in CSS                                                          # one switch, html.calm
    for f in ("scene.js", "jonny.js", "lot.js"):
        assert "failIfMajorPerformanceCaveat" not in (ROOT / "ui3d" / f).read_text(encoding="utf-8")
    assert "Animations off" in JS and "graphics acceleration" in JS
    for t in re.findall(r'^  \["(\w+)", "', theme, re.M):
        for what in ("bridge", "gate", "jonny"):
            assert (UI / "brand" / "still" / f"{what}-{t}.webp").stat().st_size > 3000, (what, t)


def test_the_script_holds_every_tool_as_a_real_link():
    assert "CAT.groups.map(g =>" in BOOK and 'href: `#/tool/${t.id}`' in BOOK


def test_sign_in_never_waits_on_the_3d():
    """If the scene can't load, signing in goes straight through; if it stalls, the flight has a time limit."""
    assert "if (window.openGate) await window.openGate(j.user || {}).catch(() => {});" in LOGIN
    assert "setTimeout(done, ms + 2500)" in (ROOT / "ui3d" / "lot.js").read_text(encoding="utf-8")


def test_a_turning_page_keeps_its_margins_and_covers_the_page_below():
    # margins are percentages: a page laid straight in a narrow strip loses them, and its text jumps to the corner mid-turn
    assert 'class: "full-page"' in BOOK and "width:${W}px` }, c)" in BOOK and ".face > .full-page { position: absolute" in CSS
    # in the same plane as the page below, the page below shows through the closed cover
    assert ".leaf { left: 50%; transform: translateZ(1px)" in CSS


def test_the_book_never_restyles_the_tool_pages():
    # 2.0.0 went out with `.wide`, `.stack` and `.pg` for the book: names the tool pages and Settings already used, so their panels
    # collapsed over each other. A name the pages use may only be styled here through something that belongs to 2.0.0.
    ours = {"motion-note", "recent-card",   # 2.3.3: ours, and the white theme's satin on the Continue cards
            "hero", "has-gl", "span-art", "gate-page", "gate-stage", "main", "credits", "suite-title", "calm",
            "jon-dock", "jon-3d", "jon-gl", "jon-line", "has-3d", "ask-stage",
            "ask", "ask-head", "ask-list", "ask-empty", "ask-compose", "ask-size", "msg", "ask-send",
            "theme-btn", "theme-dot", "theme-row", "theme-pop", "theme-grid",
            "eq", "lounge-btn", "lounge-now", "lounge-pop", "lounge-row", "lounge-say", "lounge-vol"}   # 2.5.0: the Lounge; eq only inside its button                # 2.1.0: Jonny's own
    pages = JS + "".join((UI / f).read_text(encoding="utf-8") for f in ("room.js", "room-meet.js", "room-callsheet.js"))
    used = {c for q in re.findall(r"""class["\s]*[:=]\s*[`"']([^`"']+)""", pages) for c in re.split(r"[\s${}]+", q)}
    rules = re.sub(r"/\*.*?\*/", "", CSS[CSS.index("*/", CSS.index("= 2.0.0 (Tim")) + 2:], flags=re.S)
    first = {m for sel in re.findall(r"([^{}]+)\{", rules) if "@" not in sel for part in sel.split(",") for m in re.findall(r"^\s*\.([A-Za-z][\w-]*)", part)}
    assert first, "no rules found"
    assert not (first & used) - ours, f"these would restyle other pages: {sorted((first & used) - ours)}"


def test_a_slower_computer_slows_the_bridge_but_never_freezes_it():
    """2.4.4 (Tim, 22 Dec: "this is a 5090 laptop"): on a machine that couldn't keep up the Home bridge stopped dead, and every visit started the stutter again."""
    home, lot = [(ROOT / "ui3d" / f).read_text(encoding="utf-8") for f in ("scene.js", "lot.js")]
    assert all("webglcontextlost" in home[x.start() - 90:x.start()] for x in re.finditer("dead = true", home[:home.index("  return {")]))      # only a lost graphics card stops it
    assert 'paceOf("home")' in home and "memo.keep(level)" in home and 'paceOf("lot")' in lot and "memo.keep(level)" in lot


def test_the_way_in_crosses_the_bridge_and_opens_the_script():
    """2.4.4 (Tim, 22 Dec: "where did the book opening animation and the bridge crossing animations go?"): the new gate had replaced the crossing."""
    home, studio = (ROOT / "ui3d" / "scene.js").read_text(encoding="utf-8"), (UI / "studio.js").read_text(encoding="utf-8")
    assert "crossOver(ms" in home and "setTimeout(res, ms + 900)" in home and "span.crossOver(4400, near)" in LOGIN and "span.park(box)" in LOGIN and "lot.enter({ near: go })" in LOGIN
    assert 'setItem("sb-open", "1")' in LOGIN and "openScript(hero);" in studio and '["wheel", "pointerdown", "keydown", "touchstart"]' in studio      # your own hand always wins
