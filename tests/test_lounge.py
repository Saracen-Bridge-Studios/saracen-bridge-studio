"""2.5.0: the Lounge (Tim, 22 Dec 2026: "music like that plays softly in the background while you work with a volume and mute toggle"), and instant password copies."""
import importlib.util
import os
import threading
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
UI = ROOT / "ui"


def test_the_lounge_plays_quietly_across_pages():
    lounge, js = (UI / "lounge.js").read_text(encoding="utf-8"), (UI / "studio.js").read_text(encoding="utf-8")
    assert "loungeButton()," in js[js.index("function topbar("):] and '"aria-label": "Volume"' in js and '"Unmute" : "Mute"' in js
    assert "createMediaElementSource(reel)" in lounge and "reel.volume" not in lounge      # an iPad ignores a player's own volume
    assert "let on = false" in lounge and "BroadcastChannel" in lounge
    assert "/ui/lounge.js" in (UI / "index.html").read_text(encoding="utf-8") and '"/ui/lounge.js"' in (ROOT / "engine/studio/server.py").read_text(encoding="utf-8")
    credits = (UI / "music" / "CREDITS.txt").read_text(encoding="utf-8")
    import re
    tracks = re.findall(r'file: "([^"]+)", title: "([^"]+)", by: "[^"]+", credit: "([^"]+)"', lounge)
    assert tracks and all((UI / "music" / f"{f}.m4a").exists() and c.split(",")[0] in credits for f, _, c in tracks)


def test_a_new_password_is_copied_up_at_once(tmp_path, monkeypatch):
    from studio import web
    mark = tmp_path / "push-now"
    monkeypatch.setenv("STUDIO_PUSH_MARK", str(mark)); monkeypatch.setenv("SYNC_SECONDS", "60")
    monkeypatch.setattr(web, "_cloud", lambda: True); monkeypatch.setattr(web, "_users_path", lambda: tmp_path / "web_users.json")
    spec = importlib.util.spec_from_file_location("cloud_sync_t", ROOT / "packaging/cloudflare/cloud_sync.py"); cs = importlib.util.module_from_spec(spec); spec.loader.exec_module(cs)
    pushed = threading.Event(); monkeypatch.setattr(cs, "push", pushed.set)
    threading.Thread(target=cs.watch, args=(os.getpid(),), daemon=True).start()
    time.sleep(.3); assert not pushed.is_set()
    web._save({"a@b.co": {}})
    assert pushed.wait(4) and not mark.exists()
