"""S-157 (1.3.16): the Cloudflare deploy must run when cloudflare-deploy moves, because GitHub only offers a by-hand
run for workflows on main, and main is never merged into."""
from pathlib import Path

WF = Path(__file__).resolve().parents[1] / ".github" / "workflows" / "deploy-cloudflare.yml"


def _on_block():
    lines = WF.read_text(encoding="utf-8").splitlines()
    start = lines.index("on:")
    block = []
    for line in lines[start + 1:]:
        if line and not line.startswith(" "):
            break
        block.append(line)
    return "\n".join(block)


def test_cloudflare_deploy_runs_on_push_to_deploy_branch():
    on = _on_block()
    assert "push:" in on
    assert "branches: [cloudflare-deploy]" in on
    assert "workflow_dispatch:" in on


def test_worker_knows_the_studio_version():
    """S-159 (1.3.18): the Worker replaces a running Studio whose version differs from STUDIO_VERSION, so the two must
    match or every visit would restart it."""
    import re
    root = WF.parents[2]
    server = (root / "engine" / "studio" / "server.py").read_text(encoding="utf-8")
    wrangler = (root / "wrangler.jsonc").read_text(encoding="utf-8")
    ours = re.search(r'^VERSION = "([^"]+)"', server, re.M).group(1)
    theirs = re.search(r'"STUDIO_VERSION":\s*"([^"]+)"', wrangler).group(1)
    assert ours == theirs
