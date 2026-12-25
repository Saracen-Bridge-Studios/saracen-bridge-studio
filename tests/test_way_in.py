"""2.4.0 (Tim, 22 Dec 2026: "I want the log in page to make you feel like your logging into a virtual studio ... Think Disney land"). The lot is
decoration around an ordinary form: these keep it that way."""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LOGIN = (ROOT / "ui" / "login.html").read_text(encoding="utf-8")
LOT = (ROOT / "ui3d" / "lot.js").read_text(encoding="utf-8")
SOUND = (ROOT / "ui" / "lot-sound.js").read_text(encoding="utf-8")
CSS = (ROOT / "ui" / "studio.css").read_text(encoding="utf-8")


def test_the_form_is_there_before_any_of_the_show():
    form = LOGIN.index('<form id="f"')
    assert form < LOGIN.index('type="module"') and 'autocomplete="username"' in LOGIN and 'autocomplete="current-password"' in LOGIN
    plain = LOGIN[LOGIN.index("<script>\n  const f"):LOGIN.index('<script type="module">')]
    assert 'fetch("/api/web/login"' in plain and 'location.replace("/")' in plain and "import" not in plain


def test_the_public_page_says_nothing_private():
    # Tim, 9 Dec: "This should not be listed on our public sign in area." Nobody is named until the server has let them in
    assert "reset" not in LOGIN.lower() and "@" not in re.sub(r"<script.*?</script>", "", LOGIN, flags=re.S)
    assert LOGIN.index("lot.say(first") > LOGIN.index("window.openGate = async who")


def test_the_ride_can_be_skipped_and_is_never_cut_down():
    assert 'id="skip"' in LOGIN and '"Escape"' in LOGIN and "if (calm) return;" in LOGIN
    assert "if (pace > 110) ms = Math.min(ms, 2600)" in LOT and "[...gaps].sort" in LOT      # only a computer that is slow all the time, never one hiccup
    assert "been ?" not in LOGIN and "ms = 7000" in LOT      # 2.4.4 (Tim, 22 Dec: "it crushed the drive though the studio"): the whole drive, every time


def test_sound_plays_unless_muted_and_is_a_real_licensed_recording():
    """2.4.4 (Tim, 22 Dec: "No music though"): on by default, from the first click, with Mute always in reach. 2.4.2 (Tim, 22 Dec: "this is heavily synthised and not doing it justice"): a real cello, kept with the credit its licence asks for."""
    assert 'getItem("sb-sound") !== "off"' in LOGIN and "http" not in SOUND and "createOscillator" not in SOUND
    assert 'm.on ? "Mute" : "Play music"' in LOGIN and ".admitted #snd" not in CSS
    credit = (ROOT / "ui" / "music" / "CREDITS.txt").read_text(encoding="utf-8")
    assert "Philip Milman" in credit and "creativecommons.org/licenses/by/3.0" in credit and "BWV 1007" in credit
    assert "Philip Milman, CC BY 3.0" in LOGIN and 'cred.hidden = !m.on' in LOGIN
    for n in ("gate", "ride"):
        assert 60_000 < (ROOT / "ui" / "music" / f"{n}.m4a").stat().st_size < 3_500_000 and n in SOUND


def test_a_wrong_password_is_said_in_words_as_well_as_lights():
    assert "msg.textContent = e.message" in LOGIN and 'role="alert"' in LOGIN and "window.gateNo" in LOGIN


def test_a_hidden_button_is_really_hidden():
    # .btn sets display, which beats the hidden attribute: Skip showed before there was anything to skip
    assert ".lot-tools [hidden] { display: none; }" in CSS


def test_the_pass_is_stamped_before_it_leaves():
    # it was a transition, and the entrance animation above it meant the browser skipped it: the pass vanished unstamped
    assert ".admitted .pass { animation: pass-out .95s cubic-bezier(.6, -.18, .8, .4) .75s both; }" in CSS


def test_the_picture_is_never_stretched():
    # setViewOffset takes its shape from the numbers it is given: 1000 by 1000 squeezed the gate on every screen
    assert "setViewOffset(1000" not in LOT and LOT.count("setViewOffset(asp * 1000, 1000") == 2


def test_the_stages_are_the_studio_s_own_parts():
    names = re.search(r"const STAGES = (\[\[.*?\]\]);", LOT).group(1)
    for n in ("Development", "Production", "Sales & Marketing", "Finance", "Creative"):
        assert n in names


def test_the_show_plays_for_everyone_and_can_be_stopped():
    """2.4.3 (Tim, 22 Dec: "I want everyone to see the animations by default"): the computer's setting no longer holds the page still, and stopping it is one click."""
    theme = (ROOT / "ui" / "theme.js").read_text(encoding="utf-8")
    assert 'calm = pref === "still";' in theme and 'pref === "auto" && os' not in theme
    assert 'id="rest" hidden>Animations off<' in LOGIN and '$("rest").hidden = calm;' in LOGIN and 'motion("still")' in LOGIN
    assert 'id="play">Play the entrance<' in LOGIN and '$("still").hidden = !calm' in LOGIN and 'motion("full")' in LOGIN
    carried = re.findall(r'sessionStorage.setItem\("sb-email", ([^;]+)\)', LOGIN)
    assert carried == ['$("email").value'] and ".pass-still[hidden] { display: none; }" in CSS      # the email comes along, never the password


def test_the_music_never_has_to_be_ready_in_time():
    """2.4.9 (Tim, 25 Dec: "the sound still cuts out and only works half the time"): it gave up if the player wasn't ready 0.4 s after signing in, heard only
    the first touch, streamed the piece, and faded the last chord as it landed."""
    assert "Promise.race([tune()" not in LOGIN and LOGIN.index("gateMusic({") < LOGIN.index('import("/ui/scene3d.js")')          # ready before the 3D
    assert "new Audio(" not in SOUND and "once: true" not in SOUND and '"pointerup"' in SOUND and '"keydown"' in SOUND and "from: late" in SOUND
    assert "lot.enter({ near })]); if (s && s.on) { s.fade(.45); await" in LOGIN and "s.fade(1.1)" not in LOGIN
