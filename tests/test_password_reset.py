"""S-158 (1.3.17): "Forgot your password?" on the web Studio on Cloudflare. The Worker checks the reset code and passes
its SHA-256 in x-studio-reset; the Studio lets each code set one password and offers nothing outside Cloudflare."""
import hashlib

import pytest

from studio import web


@pytest.fixture()
def client(tmp_path, monkeypatch):
    monkeypatch.setenv("STUDIO_HOME", str(tmp_path / "home"))
    monkeypatch.setenv("STUDIO_CLOUD", "1")
    monkeypatch.setattr(web, "ENABLED", True)
    monkeypatch.setattr(web, "SCRYPT", {"n": 2 ** 10, "r": 8, "p": 1, "dklen": 32})
    web._sessions.clear(); web._fails.clear()
    from fastapi.testclient import TestClient
    from studio.server import app
    web.add_user("tim@example.com", "Tim", "admin", "old password here")
    return TestClient(app)


TAG = hashlib.sha256(b"a long reset code here").hexdigest()


def reset(c, tag=TAG, new="brand new password", email="tim@example.com"):
    return c.post("/api/web/reset-password", json={"email": email, "new": new}, headers={"x-studio-reset": tag} if tag else {})


def test_a_reset_code_sets_one_password_and_ends_sessions(client):
    r = client.post("/api/web/login", json={"email": "tim@example.com", "password": "old password here"})
    old = client.cookies.get(web.COOKIE)
    assert r.status_code == 200 and web.session(old)
    assert reset(client).status_code == 200
    assert web.check_password("tim@example.com", "brand new password")
    assert not web.check_password("tim@example.com", "old password here")
    assert web.session(old) is None                                           # signed out everywhere
    again = reset(client, new="someone else's try")
    assert again.status_code == 403 and "used" in again.json()["detail"]       # one password per code
    assert web.check_password("tim@example.com", "brand new password")
    other = hashlib.sha256(b"the next reset code").hexdigest()
    assert reset(client, tag=other, new="third password ok").status_code == 200   # a new code works


def test_no_reset_without_the_front_doors_check(client):
    for tag in ("", "1", "yes", "z" * 64):
        r = reset(client, tag=tag)
        assert r.status_code == 403
    assert web.check_password("tim@example.com", "old password here")


def test_a_failed_reset_does_not_use_up_the_code(client):
    assert reset(client, email="nobody@example.com").status_code == 404
    assert reset(client, new="short").status_code == 400
    assert reset(client).status_code == 200


def test_the_reset_is_not_there_off_cloudflare(client, monkeypatch):
    monkeypatch.delenv("STUDIO_CLOUD")
    assert reset(client).status_code == 404
    assert web.check_password("tim@example.com", "old password here")


def test_the_reset_form_is_unlisted(client, monkeypatch):
    """1.3.19: not on the public sign-in page; its own page at /reset, on Cloudflare only."""
    page = client.get("/login").text
    assert "Forgot" not in page and "reset" not in page.lower()
    r = client.get("/reset")
    assert r.status_code == 200 and "/api/web/reset-password" in r.text
    monkeypatch.delenv("STUDIO_CLOUD")
    assert client.get("/reset").status_code == 404
