"""Pictures of the 3D bridge and Jonny in every theme, for browsers with no 3D (2.3.3). Needs Playwright and Pillow, and a Studio
running at the address given:  python scripts/build_stills.py http://localhost:8798"""
import asyncio, io, sys
from pathlib import Path
from PIL import Image
from playwright.async_api import async_playwright

OUT = Path(__file__).resolve().parent.parent / "ui" / "brand" / "still"
BASE = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8798"
PAGE = """async ([what, theme]) => { SB_THEME.set(theme); const m = await import('/ui/scene3d.js'); document.body.innerHTML = '<div id=h style="position:fixed;overflow:visible"></div>'; const h = document.getElementById('h');
  if (what === 'jonny') { document.documentElement.style.background = 'transparent'; document.body.style.background = 'transparent'; h.style.cssText += ';left:300px;top:200px;width:300px;height:325px'; const j = m.createJonny(); j.theme(SB_THEME.three); j.mount(h); j.hold(); for (let i = 0; i < 60; i++) j.step(.03); }
  else { h.style.cssText += what === 'gate' ? ';inset:0' : ';left:0;top:0;width:1600px;height:720px'; if (what === 'gate') { await document.fonts.load('800 60px "Source Serif 4"'); await document.fonts.load('700 60px Geist'); const l = m.createLot(); l.hold(); l.theme(SB_THEME.three); l.say('Welcome'); l.mount(h); l.hold(); for (let i = 0; i < 120; i++) l.step(.08, i === 119); return; } const g = m.createScene({ shot: 'home' }); g.theme(SB_THEME.three); g.mount(h, 'home'); g.still(9); } }"""


async def main():
    OUT.mkdir(parents=True, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
        pg = await b.new_page(viewport={"width": 1600, "height": 1000}); await pg.add_init_script("window.__sbForceGL=1"); await pg.goto(BASE + "/ui/reset.html"); ids = await pg.evaluate("SB_THEME.list.map(t => t.id)")
        for what, clip in (("bridge", (0, 0, 1600, 720)), ("gate", (0, 0, 1600, 1000)), ("jonny", (300, 200, 300, 325))):
            for t in ids:
                await pg.goto(BASE + "/ui/reset.html"); await pg.evaluate(PAGE, [what, t]); await pg.add_style_tag(content='canvas { opacity: 1 !important; animation: none !important; transition: none !important; }'); await pg.wait_for_timeout(300)
                png = await pg.screenshot(clip=dict(zip(("x", "y", "width", "height"), clip)), omit_background=what == "jonny")
                f = OUT / f"{what}-{t}.webp"; Image.open(io.BytesIO(png)).save(f, quality=84, method=6); print(f.name, f.stat().st_size // 1024, "KB")
        await b.close()

asyncio.run(main())
