"""S-162 (1.3.21): the budget page. Tab bodies must not hand arrays or null to Element.append (they show as
"[object HTMLDivElement]" and "null"); the top sheet is not capped in an inner scroll box; Jonny introduces himself
as Jonny Bravo once."""
import re
from pathlib import Path

UI = Path(__file__).resolve().parents[1] / "ui"
JS = (UI / "studio.js").read_text(encoding="utf-8")
CSS = (UI / "studio.css").read_text(encoding="utf-8")


def test_tab_bodies_flatten_and_skip_empties():
    assert "d => d.append(" not in JS
    assert "function addKids(" in JS and ".flat(Infinity)" in JS


def test_top_sheet_is_shown_in_full():
    assert re.search(r'class: "card flush full"[^\n]*Top sheet', JS)
    assert ".card.flush.full .scroll { max-height: none; }" in CSS


def test_jonny_bravo_introduces_himself_once():
    assert "Jonny Bravo" in JS and 'localStorage.setItem("jonny-introduced"' in JS


def test_jonny_steps_back_while_scrolling():
    assert "body.scrolling .jon-dock" in CSS and 'classList.add("scrolling")' in JS
