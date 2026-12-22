"""Render the ten production rigs at the same pose for visual inspection."""

import argparse
import json
from pathlib import Path

from playwright.sync_api import sync_playwright

ASSETS = Path(__file__).resolve().parents[1] / "assets"
SHEET = """async profiles=>{
 const {actor}=await import('/character.js')
 for (let [key,url] of [['Title','/title.ttf'],['Body','/body.ttf']])
  document.fonts.add(await new FontFace(key,'url('+url+')').load())
 const c=document.querySelector('canvas'),q=c.getContext('2d')
 q.lineCap=q.lineJoin='round'; q.fillStyle='#101d37';q.fillRect(0,0,c.width,c.height)
 q.fillStyle='#fff6e6';q.font='58px Title';q.fillText('Science V5',48,83)
 q.font='26px Body';q.fillStyle='#85e8d9';q.fillText('THƯ VIỆN NHÂN VẬT     /     01 — 10', 381,74)
 profiles.forEach((p,i)=>{
  q.save();q.translate(42+344*(i%5),128+537*Math.floor(i/5))
  q.beginPath();q.roundRect(0,0,322,510,24);q.clip()
  q.fillStyle='#fff6e6';q.fillRect(0,0,322,510)
  q.save();q.beginPath();q.rect(0,0,322,386);q.clip()
  const g=q.createLinearGradient(0,0,320,350)
  g.addColorStop(0,'#fff0cb');g.addColorStop(1,p.colors[4])
  q.fillStyle=g;q.fillRect(0,0,322,386)
  q.fillStyle='#ffffff60';q.beginPath();q.arc(159,177,145,0,7);q.fill()
  q.sceneDirection={cast:{profile:p},s:{mood:'joy'}}
  actor(q,.4,{x:161,y:177,k:.421,tilt:-.035,dx:.28,dy:0,
   left:{x:57,y:280,elbow:[62,331],mode:p.gesture,angle:-.24},right:{x:221,y:348,elbow:[274,335],mode:'hold'}})
  q.restore()
  q.fillStyle='#132644';q.font='38px Title';q.fillText(p.name,19,434)
  q.font='20px Body';q.fillStyle='#355875';q.fillText(p.style,19,474,287)
  q.fillText(String(i+1).padStart(2,'0'),270,429)
  q.restore()
 })
}"""


def sheet(target, root):
    fonts = root / "papercraft/kit/fonts"
    files = {"/title.ttf": fonts / "Baloo2-ExtraBold.ttf", "/body.ttf": fonts / "BVPSub.ttf"}
    files.update({"/" + p.name: p for p in ASSETS.glob("*.js")})

    def serve(route):
        k = route.request.url.removeprefix("http://cast.invalid")
        if k == "/":
            return route.fulfill(
                content_type="text/html",
                body='<style>*{margin:0}</style><canvas width="1782" height="1214"></canvas>',
            )
        if k not in files:
            return route.abort()
        route.fulfill(path=files[k], content_type="text/javascript" if k.endswith(".js") else "font/ttf")

    with sync_playwright() as pw:
        path = Path("C:/Program Files/Google/Chrome/Application/chrome.exe")
        b = pw.chromium.launch(headless=True, executable_path=path if path.exists() else None)
        page = b.new_page(viewport={"width": 1782, "height": 1214})
        page.route("**/*", serve)
        page.goto("http://cast.invalid/")
        page.evaluate(SHEET, json.loads((ASSETS / "cast.json").read_bytes()))
        target.parent.mkdir(parents=True, exist_ok=True)
        page.screenshot(path=target)
        b.close()


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("output", type=Path)
    sheet(ap.parse_args().output, Path.cwd())
