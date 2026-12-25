"""S-172 (2.3.0): themes. Tim, 21 Dec: "Could we have a small selector that says theme somewhere and have these as options ... one a straight up
matte black and clean fluorescent white"."""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
UI = ROOT / "ui"
JS, CSS, THEME = ((UI / f).read_text(encoding="utf-8") for f in ("studio.js", "studio.css", "theme.js"))
IDS = re.findall(r'^\s*\["(\w+)", "', THEME, re.M)
BLOCKS = {i: re.search(rf'html\[data-theme="{i}"\] \{{ --page([^}}]*)', CSS) for i in IDS if i != "classic"}


def lum(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    c = [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c]
    return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]


def contrast(a, b):
    a, b = sorted((lum(a), lum(b)), reverse=True)
    return (a + .05) / (b + .05)


def test_seven_new_themes_and_the_look_he_had():
    assert IDS[0] == "white" and "classic" in IDS and len(IDS) == 8 and all(BLOCKS.values())
    three = THEME[THEME.index("const three"):]
    assert all(re.search(rf"^    {i}: \{{", three, re.M) for i in IDS if i != "classic")        # the bridge and Jonny change with it


def test_the_selector_says_theme_and_is_on_every_page_and_in_settings():
    bar = JS[JS.index("function topbar("):JS.index("let WORK =")]
    assert "themeMenu" in bar and '"Theme"' in bar and 'themeList("theme-grid")' in JS and 'role: "radio"' in JS


def test_no_page_flashes_the_wrong_colours():
    for f in ("index.html", "login.html", "reset.html"):
        h = (UI / f).read_text(encoding="utf-8")
        assert 0 < h.index("/ui/theme.js") < h.index("/ui/studio.css")
    assert "/ui/theme.js" in (ROOT / "engine/studio/server.py").read_text(encoding="utf-8")


def test_words_can_be_read_in_every_theme():
    base = re.search(r"html\[data-theme\] \{(.*?)\n?\}", CSS, re.S).group(1)
    fg4 = re.search(r"--fg-4: (#\w{6})", base).group(1)
    for i, m in BLOCKS.items():
        v = dict(re.findall(r"--([\w-]+): (#[0-9a-f]{6})", "--page" + m.group(1)))
        own = re.search(rf'html\[data-theme="{i}"\] \{{ --fg:([^}}]*)', CSS)
        quiet = re.search(r"--fg-4: (#\w{6})", own.group(1)).group(1) if own else fg4
        for bg in (v["page"], v["panel"], v["ink-4"]):
            assert contrast(quiet, bg) >= 4.5, (i, quiet, bg)
            assert contrast(v["gold-400"], bg) >= 4.5, (i, "accent", bg)
        assert contrast(v["on-gold"], v["gold"]) >= 4.5 and contrast("#f1ebe0", v["bubble"]) >= 4.5, i


def test_no_rule_fixes_the_gold_by_number():
    rules = re.sub(r"/\*.*?\*/", "", CSS, flags=re.S)
    assert not re.findall(r"rgba\((?:242, 192, 77|219, 165, 52|157, 111, 226|239, 198, 95),", rules)


def test_white_is_what_everyone_sees_until_they_choose():
    # Tim, 22 Dec: "Make number three the default"
    assert 'let now = "white";' in THEME and "if (known(v)) now = v" in THEME
    boot = re.search(r'html\[data-theme\] \.boot \{([^}]*)\}', CSS).group(1)
    assert "var(--ink-0)" in boot                                              # the loading screen is the first thing they see


def test_the_whole_bridge_follows_the_theme():
    # Tim, 22 Dec: "Did you change the animation color on the bridge for the themes?" The pages and the drawn bridge hadn't.
    scene = (ROOT / "ui3d/scene.js").read_text(encoding="utf-8"); theme = scene[scene.index("    theme(t) {"):]
    for part in ("gold", "lit", "lampMat", "sparkMat", "dust", "pages", "sky", "water"):
        assert re.search(rf"\b{part}\b", theme[:theme.index("still(t")]), part
    assert 'html[data-theme] .span-art::after' in CSS and 'paper: "#eef3f7"' in THEME


def test_the_sign_in_page_has_the_theme_choice():
    """S-200 (Tim, 25 Dec 2026: "also have the theme color choice on the log screen as well"): the same list, not a copy of it."""
    from pathlib import Path
    page = (Path(__file__).resolve().parents[1] / "ui" / "login.html").read_text(encoding="utf-8")
    assert 'id="theme"' in page and "of SB_THEME.list" in page and "SB_THEME.set(t.id)" in page
    assert 'addEventListener("sb-theme", () => { lot.theme(SB_THEME.three)' in page
