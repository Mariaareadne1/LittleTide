"""Read the LittleTide case study page on mariashowalter.com into a flat list of blocks for the
Figma plugin, so the web page and the Figma page share one source of copy.

The page lives in the site's repository (work/littletide/index.html, built from the /system/
case study's parts). Each block is a dict with a "t" (type), in reading order. Pictures are
referred to by file stem; a clip by its poster's stem, without "-poster".
"""
from html.parser import HTMLParser
import pathlib
import re

SITE = "https://mariashowalter.com/work/littletide/"
GROUPS = {"lt-shots": "shots", "lt-films": "films", "lt-coasts": "coasts", "lt-captioned": "phones"}
CAPTURED = ("h1", "h2", "h3", "p", "dt", "dd", "th", "td", "figcaption", "strong")
NOT_TEXT = {"chapter-no", "links"}


def _norm(text):
    return re.sub(r"\s+", " ", text.replace("\u00a0", " ")).strip()


def _media(src):
    return pathlib.PurePosixPath(src).stem.removesuffix("-poster") if src else None


class _Reader(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.blocks = []
        self.stack = []       # [(tag, classes)]
        self.buf = None       # text being captured, or None
        self.group = None     # a row of pictures being collected
        self.figure = None    # one picture in it
        self.item = None      # a facts list, a set of rules, a table
        self.links = None     # the footer's links
        self.href = None
        self.strong = None    # a picture's name, inside its caption

    def inside(self, cls):
        return any(cls in classes for _, classes in self.stack)

    def within(self, tag):
        return any(t == tag for t, _ in self.stack)

    def capture(self):
        self.buf = []
        tag, classes = self.stack[-1]
        self.stack[-1] = (tag, classes | {"_capture"})

    # ── opening tags
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        classes = set((a.get("class") or "").split())
        self.stack.append((tag, classes))
        kind = next((GROUPS[c] for c in classes if c in GROUPS), None)
        if kind and self.group is None:
            columns = re.search(r"--n:\s*(\d+)", a.get("style") or "")
            self.group = {"t": kind, "columns": int(columns.group(1)) if columns else 3, "items": []}
            self.stack[-1] = (tag, classes | {"_group"})
        elif tag == "img" and self.group is not None and self.group["t"] == "shots":
            self.group["items"].append({"image": _media(a.get("src")), "alt": a.get("alt", ""), "title": "", "text": "", "film": False})
        elif tag == "figure" and self.group is not None and self.group["t"] != "shots":
            self.figure = {"image": None, "alt": "", "title": "", "text": "", "film": False}
        elif tag in ("img", "video") and self.figure is not None:
            self.figure.update(image=_media(a.get("poster") if tag == "video" else a.get("src")),
                               film=tag == "video", alt=a.get("alt") or a.get("aria-label") or "")
        elif tag == "dl" and "sys-facts" in classes:
            self.item = {"t": "facts", "rows": []}
        elif tag in ("ol", "ul") and "sys-rules" in classes:
            self.item = {"t": "rules", "columns": 2 if "lt-two" in classes else 4, "items": []}
            self.stack[-1] = (tag, classes | {"_item"})
        elif tag == "li" and self.item and self.item["t"] == "rules":
            self.item["items"].append({"title": "", "paras": []})
        elif tag == "table":
            self.item = {"t": "table", "head": [], "rows": []}
        elif tag == "tr" and self.item and self.item["t"] == "table" and not self.within("thead"):
            self.item["rows"].append([])
        elif tag == "footer" and "site-foot" in classes:
            self.links = []
        elif tag == "a" and (self.links is not None or self.inside("links")):
            self.href = a.get("href")
            self.capture()
        elif tag == "strong" and self.figure is not None:
            self.strong = []
        elif tag == "button":
            self.stack[-1] = (tag, classes | {"_skip"})
        elif tag in CAPTURED and self.buf is None and not classes & NOT_TEXT:
            self.capture()

    # ── closing tags
    def handle_endtag(self, tag):
        while self.stack and self.stack[-1][0] != tag:
            self.stack.pop()
        if not self.stack:
            return
        _, classes = self.stack.pop()
        if tag == "strong" and self.strong is not None:
            self.figure["title"] = _norm("".join(self.strong))
            self.strong = None
        if "_capture" in classes:
            text, self.buf = _norm("".join(self.buf or [])), None
            self._captured(tag, classes, text)
        elif tag == "figure" and self.figure is not None:
            self.group["items"].append(self.figure)
            self.figure = None
        elif "_group" in classes:
            self.blocks.append(self.group)
            self.group = None
        elif tag in ("dl", "table") or "_item" in classes:
            if self.item:
                self.blocks.append(self.item)
            self.item = None
        elif tag == "footer" and self.links is not None:
            self.blocks.append({"t": "footer", "links": self.links})
            self.links = None

    def handle_data(self, data):
        if self.buf is not None and not self.inside("_skip"):
            self.buf.append(data)
        if self.strong is not None:
            self.strong.append(data)

    def _captured(self, tag, classes, text):
        if not text:
            return
        item, fig = self.item, self.figure
        if tag == "a":
            link = {"text": text.rstrip(" ↗→").strip(), "href": self.href}
            if self.links is not None:
                self.links.append(link)
            else:
                self.blocks.append({"t": "link", **link})
        elif fig is not None and tag == "strong":
            fig["title"] = text
        elif fig is not None and tag == "figcaption":
            rest = text[len(fig["title"]):] if fig["title"] and text.startswith(fig["title"]) else text
            fig["text"] = _norm(rest)
        elif tag == "figcaption" and self.group is not None:
            self.group["note"] = text
        elif item and item["t"] == "facts":
            if tag == "dt":
                item["rows"].append([text, ""])
            elif tag == "dd" and item["rows"]:
                item["rows"][-1][1] = text
        elif item and item["t"] == "rules" and item["items"]:
            rule = item["items"][-1]
            if tag == "h3":
                rule["title"] = text
            else:
                rule["paras"].append(text)
        elif item and item["t"] == "table":
            if self.within("thead"):
                item["head"].append(text)
            elif item["rows"]:
                item["rows"][-1].append(text)
        elif "kicker" in classes:
            self.blocks.append({"t": "eyebrow", "text": text})
        elif tag == "h1":
            self.blocks.append({"t": "title", "text": text})
        elif "sub-lede" in classes:
            self.blocks.append({"t": "lede", "text": text})
        elif "blurb" in classes:
            self.blocks.append({"t": "pull", "text": text})
        elif tag == "h2":
            self.blocks.append({"t": "h2", "text": text})
        elif tag == "p" and self.inside("sys-prose"):
            self.blocks.append({"t": "p", "text": text})


def read(html_path):
    """Blocks in reading order, and the media stems they use."""
    reader = _Reader()
    reader.feed(pathlib.Path(html_path).read_text())
    blocks = reader.blocks
    media = sorted({f["image"] for b in blocks if b["t"] in GROUPS.values() for f in b["items"] if f["image"]})
    assert any(b["t"] == "title" for b in blocks) and media, f"the case study page didn't parse: {html_path}"
    return {"site": SITE, "blocks": blocks}, media
