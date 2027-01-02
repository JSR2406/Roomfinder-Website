"""Real browser check of the fictional rental reviewer; no account/network use."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
BASE=os.environ.get("PREVIEW_URL","http://127.0.0.1:43131")
output=Path(os.environ.get("SCREENSHOT_DIR","/tmp/roomfinder-ui-screenshots")); output.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
    opts={"headless":True,"args":["--no-sandbox"]}
    if os.environ.get("CHROMIUM_EXECUTABLE"): opts["executable_path"]=os.environ["CHROMIUM_EXECUTABLE"]
    browser=p.chromium.launch(**opts)
    for label,viewport,reduced in [("desktop",{"width":1440,"height":900},"no-preference"),("mobile",{"width":390,"height":844},"reduce"),("reduced",{"width":1440,"height":900},"reduce")]:
        ctx=browser.new_context(viewport=viewport,reduced_motion=reduced)
        page=ctx.new_page(); errors=[]; external=[]
        page.on("pageerror",lambda e:errors.append(str(e)))
        page.on("request",lambda r:external.append(r.url) if not r.url.startswith(BASE) else None)
        page.goto(BASE)
        expect(page.get_by_role("heading",name="Find a better fit for your budget.")).to_be_visible()
        expect(page.get_by_text("Illustrative review demo.",exact=True)).to_be_visible()
        page.keyboard.press("Tab");expect(page.get_by_text("Skip to content")).to_be_focused()
        page.keyboard.press("Enter");expect(page.locator("#main")).to_be_focused()
        page.evaluate("document.activeElement.blur(); scrollTo(0,0)")
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        page.screenshot(path=output/f"{label}-browse.png",full_page=True,animations="disabled")
        query=page.get_by_label("Search area or sample title")
        query.fill("Akurdi")
        expect(page.get_by_role("status")).to_have_text("2 sample listings")
        rent=page.get_by_label("Max monthly rent",exact=False)
        rent.fill("6500")
        expect(page.get_by_role("status")).to_have_text("1 sample listing")
        page.get_by_role("button",name="Save Sample hostel A").click()
        expect(page.get_by_role("button",name="Remove saved Sample hostel A")).to_have_attribute("aria-pressed","true")
        page.get_by_role("button",name="Compare details").click()
        expect(page.get_by_role("heading",name="Sample hostel A")).to_be_visible()
        expect(page.get_by_text("First month + deposit",exact=True)).to_be_visible()
        expect(page.get_by_text("₹12,000",exact=True)).to_be_visible()
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        page.screenshot(path=output/f"{label}-detail.png",full_page=True)
        page.reload()
        expect(page.get_by_role("button",name="Saved example")).to_have_attribute("aria-pressed","true")
        page.get_by_role("button",name="Saved (1)").click()
        expect(page.get_by_role("status")).to_have_text("1 sample listing")
        page.get_by_role("button",name="Browse examples").click()
        expect(page.get_by_role("status")).to_have_text("6 sample listings")
        query.fill("no-example")
        expect(page.get_by_role("heading",name="No example matches.")).to_be_visible()
        page.get_by_role("button",name="Reset filters").last.click()
        expect(page.get_by_role("status")).to_have_text("6 sample listings")
        page.goto(BASE+"/property/unknown")
        expect(page.get_by_role("heading",name="Page unavailable")).to_be_visible()
        page.get_by_role("button",name="Clear favorites").click()
        expect(page.get_by_text("Favorites cleared.",exact=True)).to_be_visible()
        assert not errors,errors
        assert not external,external
        ctx.close()
        print(f"{label}: filters, save, genuine local state after reload, cost math, invalid route, reset and keyboard navigation passed")
    browser.close()
