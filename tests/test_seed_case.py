"""S-161 (1.3.20): the laptop's zip went into R2 under "Seed/"; R2 names are case-sensitive, so the Studio must find the
seed folder and the zip whatever their capitals."""
import importlib.util
from pathlib import Path

import pytest

SYNC = Path(__file__).resolve().parents[1] / "packaging" / "cloudflare" / "cloud_sync.py"


@pytest.fixture()
def sync(monkeypatch, tmp_path):
    monkeypatch.setenv("STUDIO_HOME", str(tmp_path))
    spec = importlib.util.spec_from_file_location("cloud_sync_t", SYNC)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


@pytest.mark.parametrize("folder,files,want", [
    ("Seed/", ["SaracenStudioWeb.zip"], ("Seed", "SaracenStudioWeb.zip")),
    ("SEED/", ["saracenstudioweb.ZIP"], ("SEED", "saracenstudioweb.ZIP")),
    ("seed/", ["SaracenStudioWeb (1).zip"], ("seed", "SaracenStudioWeb (1).zip")),
    ("Seed/", ["a.zip", "b.zip"], None),
    ("Seed/", [], None),
])
def test_seed_found_whatever_the_capitals(sync, monkeypatch, folder, files, want):
    monkeypatch.setattr(sync, "_list", lambda path, tries=6: files)
    assert sync._seed(["other/", folder]) == want


def test_no_seed_folder_means_no_seed(sync, monkeypatch):
    monkeypatch.setattr(sync, "_list", lambda path, tries=6: ["SaracenStudioWeb.zip"])
    assert sync._seed(["studio/"]) is None
