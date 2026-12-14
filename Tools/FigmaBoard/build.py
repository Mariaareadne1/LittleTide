#!/usr/bin/env python3
"""Assemble the Little Tide Figma plugin.

Prepares downsized images from the repo (App Store screenshots, painted scenes, the
app icon, a Home Screen capture) and the real NOAA fixture for Santa Monica, then
reads the web case study (case_study.py), and inlines them into build/code.js with
src/caseStudy.js and src/board.js. Run from anywhere:

    python3 Tools/FigmaBoard/build.py [--home-screen <png>]

In Figma desktop: Plugins → Development → Import plugin from manifest… and pick
Tools/FigmaBoard/manifest.json, then run "Little Tide Board" in a design file.
"""
import argparse, base64, datetime as dt, json, pathlib, subprocess, tempfile

import case_study

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parents[1]
SHOTS = ROOT / "Documentation/AppStore/6.9in"
SCENES = ROOT / "Packages/TideKit/Sources/TideUI/Scenes"
FIXTURES = ROOT / "Packages/TideKit/Tests/TideKitTests/Fixtures"
CASE_PAGE = ROOT / "CaseStudy/site/work/littletide/index.html"
CASE_MEDIA = ROOT / "CaseStudy/site/work/media/littletide"
PST = dt.timedelta(hours=-8)  # Nov 16 2026 is standard time in California
FEET = 3.28084


def sips(src, out, *args):
    subprocess.run(["sips", *args, str(src), "--out", str(out)], check=True, capture_output=True)


def jpeg(src, width, tmp, name, crop=None):
    """Downsize (and optionally crop: (height, width, offsetY, offsetX) in source pixels)."""
    work = tmp / f"{name}-work.png"
    sips(src, work, "-s", "format", "png")
    if crop:
        h, w, oy, ox = crop
        sips(work, work, "-c", str(h), str(w), "--cropOffset", str(oy), str(ox))
    out = tmp / f"{name}.jpg"
    sips(work, out, "-s", "format", "jpeg", "-s", "formatOptions", "84", "--resampleWidth", str(width))
    return base64.b64encode(out.read_bytes()).decode()


def png(src, width, tmp, name):
    out = tmp / f"{name}.png"
    sips(src, out, "-s", "format", "png", "--resampleWidth", str(width))
    return base64.b64encode(out.read_bytes()).decode()


def tide_day():
    """Santa Monica (9410840), local Mon Nov 16 2026: NOAA's recorded 15-minute
    predictions and published highs and lows, converted to feet and PST."""
    start = dt.datetime(2026, 11, 16)
    def local(t):
        return dt.datetime.strptime(t, "%Y-%m-%d %H:%M") + PST
    curve = []
    for p in json.loads((FIXTURES / "santamonica_9410840_15min.json").read_text())["predictions"]:
        t = local(p["t"])
        minutes = (t - start).total_seconds() / 60
        if 0 <= minutes <= 1440:
            curve.append([minutes, round(float(p["v"]) * FEET, 3)])
    events = []
    for p in json.loads((FIXTURES / "santamonica_9410840_hilo.json").read_text())["predictions"]:
        t = local(p["t"])
        minutes = (t - start).total_seconds() / 60
        if 0 <= minutes < 1440:
            events.append({"minutes": minutes, "type": p["type"], "feet": round(float(p["v"]) * FEET, 1),
                           "label": t.strftime("%-I:%M %p")})
    assert len(curve) == 97 and len(events) == 4, (len(curve), len(events))
    return {"curve": curve, "events": events}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--home-screen", help="PNG of a Home Screen with Little Tide widgets")
    args = ap.parse_args()
    (HERE / "build").mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory() as t:
        tmp = pathlib.Path(t)
        images = {
            "homeCurve": jpeg(SHOTS / "01-10-home-curve.jpg", 600, tmp, "a"),
            "scrubbed": jpeg(SHOTS / "02-11-home-scrubbed.jpg", 600, tmp, "b"),
            "search": jpeg(SHOTS / "03-05-search-your-coasts.jpg", 600, tmp, "c"),
            "hilo": jpeg(SHOTS / "05-21-highlow-snapped.jpg", 600, tmp, "d"),
            "onboarding": jpeg(SHOTS / "06-01-onboarding.jpg", 600, tmp, "e"),
            # The painted coast from onboarding, below the status bar and above the card.
            "heroArt": jpeg(SHOTS / "06-01-onboarding.jpg", 900, tmp, "f", crop=(1200, 1320, 300, 0)),
            # "Add a widget": both Home Screen widgets and the Lock Screen widget.
            "widgetGuide": jpeg(SHOTS / "04-42-widget-guide.jpg", 600, tmp, "g", crop=(1900, 1320, 340, 0)),
            "icon": png(ROOT / "LittleTide/Resources/Assets.xcassets/AppIcon.appiconset/icon-light.png", 240, tmp, "i"),
        }
        images["chartFill"] = jpeg(SCENES / "soCal" / "chart-fill.jpg", 1000, tmp, "cf")
        for scene in ["eastCoast", "norCal", "soCal", "hawaii", "gulf", "alaska"]:
            images[f"scene_{scene}"] = jpeg(SCENES / scene / "widget-medium-2.jpg", 660, tmp, scene)
        case, media = case_study.read(CASE_PAGE)
        for name in media:
            width = 680 if name.startswith("coast-") else 600
            images[f"cs_{name}"] = jpeg(CASE_MEDIA / f"{name}.jpg", width, tmp, f"cs-{name}")
        if args.home_screen:
            images["homeScreen"] = jpeg(pathlib.Path(args.home_screen), 460, tmp, "h")
    data = {"images": images, "tide": tide_day(), "caseStudy": case}
    # The case study goes first so its constants exist before board.js starts main().
    src = (HERE / "src/caseStudy.js").read_text() + "\n" + (HERE / "src/board.js").read_text()
    code = src.replace("/*__DATA__*/null", json.dumps(data))
    (HERE / "build/code.js").write_text(code)
    print(f"build/code.js {len(code) / 1e6:.2f} MB, {len(images)} images")


if __name__ == "__main__":
    main()
