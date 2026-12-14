"""Read the web case study (CaseStudy/site/work/littletide/index.html) into a flat list of
blocks for the Figma plugin, so the web page and the Figma page share one source of copy.

Each block is a dict with a "t" (type). The order is reading order. Pictures are referred to
by their file name in CaseStudy/site/work/media/littletide/ (a film by its poster).
"""
from html.parser import HTMLParser
import pathlib
import re

SITE = "https://mariashowalter.com/work/littletide/"


def _norm(text):
    return re.sub(r"\s+", " ", text.replace(" ", " ")).strip()


def _media(src):
    return pathlib.PurePosixPath(src).stem if src else None


class _Reader(HTMLParser):
    # (tag, class) pairs whose text becomes one block field.
    TEXT = {"eyebrow", "cs-lede", "note", "num", "pull", "when", "tag"}

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.blocks = []
        self.stack = []          # [(tag, classes)]
        self.buf = None          # text being captured
        self.em = None           # [start, end] of <em> inside the title
        self.group = None        # phones / coasts / history being collected
        self.figure = None
        self.item = None         # rule, next row, decision column, fact
        self.footer = None
        self.href = None
        self.strong = None       # <strong> title inside a figure caption

    # ── helpers
    def inside(self, cls):
        return any(cls in classes for _, classes in self.stack)

    def start_capture(self):
        self.buf = []

    def end_capture(self):
        text = _norm("".join(self.buf or []))
        self.buf = None
        return text

    # ── parser callbacks
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        classes = set((a.get("class") or "").split())
        self.stack.append((tag, classes))
        if tag in ("script", "style"):
            return
        if classes & {"phones", "coasts", "history"}:
            self.group = {"t": (classes & {"phones", "coasts", "history"}).pop(), "items": []}
        elif "room" in classes:
            self.blocks.append({"t": "roomStart"})
        elif tag == "figure" and self.group is not None:
            self.figure = {"image": None, "film": False, "alt": "", "title": "", "text": ""}
        elif tag in ("img", "video") and self.figure is not None:
            self.figure["image"] = _media(a.get("poster") if tag == "video" else a.get("src"))
            self.figure["film"] = tag == "video"
            self.figure["alt"] = a.get("alt") or a.get("aria-label") or ""
        elif tag == "footer":
            self.footer = []
        elif tag == "a" and self.footer is not None:
            self.href = a.get("href")
            self.start_capture()
        elif tag == "h1":
            self.start_capture()
            self.em = False  # set to a list when an <em> opens
        elif tag == "em" and self.em is not None:
            self.em = []
        elif tag == "li" and ("rules" in self._parent_classes() or "next" in self._parent_classes()):
            self.item = {"t": "rule" if "rules" in self._parent_classes() else "next"}
        elif tag == "article" and "decision" in classes:
            self.item = {"t": "decision", "columns": []}
        elif tag == "div" and self.item and self.item["t"] == "decision":
            self.item["columns"].append({"title": "", "paras": []})
        elif tag == "dl" and "facts" in classes:
            self.item = {"t": "facts", "rows": []}
        elif tag == "strong" and self.figure is not None:
            self.strong = []
        elif tag in ("h2", "h3", "dt", "dd", "strong", "figcaption", "p") or (tag == "span" and (classes & self.TEXT or self.inside("next"))):
            if self.buf is None:
                self.start_capture()
                self.stack[-1] = (tag, classes | {"_capture"})

    def handle_endtag(self, tag):
        while self.stack and self.stack[-1][0] != tag:
            self.stack.pop()
        if not self.stack:
            return
        _, classes = self.stack.pop()
        if tag == "h1":
            title = self.end_capture()
            em = _norm("".join(self.em or []))
            self.blocks.append({"t": "title", "text": title, "em": em})
            self.em = None
        elif tag == "a" and self.footer is not None and self.buf is not None:
            self.footer.append({"text": self.end_capture(), "href": self.href})
        elif tag == "footer":
            self.blocks.append({"t": "footer", "links": self.footer})
            self.footer = None
        elif tag == "strong" and self.strong is not None:
            self.figure["title"] = _norm("".join(self.strong))
            self.strong = None
        elif "_capture" in classes:
            self._captured(tag, classes, self.end_capture())
        elif tag == "figure" and self.figure is not None:
            self.group["items"].append(self.figure)
            self.figure = None
        elif classes & {"phones", "coasts", "history"} and self.group is not None:
            self.blocks.append(self.group)
            self.group = None
        elif "room" in classes:
            self.blocks.append({"t": "roomEnd"})
        elif tag in ("li", "article", "dl") and self.item and self.item["t"] in ("rule", "next", "decision", "facts"):
            self.blocks.append(self.item)
            self.item = None

    def handle_data(self, data):
        if self.buf is not None:
            self.buf.append(data)
        if isinstance(self.em, list) and self.stack and self.stack[-1][0] == "em":
            self.em.append(data)
        if self.strong is not None:
            self.strong.append(data)

    def _parent_classes(self):
        return self.stack[-2][1] if len(self.stack) > 1 else set()

    def _captured(self, tag, classes, text):
        if not text:
            return
        item, fig = self.item, self.figure
        if tag == "strong" and fig is not None:
            fig["title"] = text
        elif tag == "figcaption" and fig is not None:
            rest = text[len(fig["title"]):] if fig["title"] and text.startswith(fig["title"]) else text
            fig["text"] = _norm(rest).lstrip("· ").strip()
        elif item and item["t"] == "facts":
            if tag == "dt":
                item["rows"].append([text, ""])
            elif tag == "dd" and item["rows"]:
                item["rows"][-1][1] = text
        elif item and item["t"] == "rule":
            item["title" if tag == "h3" else "tag" if "tag" in classes else "text"] = text
        elif item and item["t"] == "next":
            item["when" if "when" in classes else "text"] = text
        elif item and item["t"] == "decision" and item["columns"]:
            column = item["columns"][-1]
            if tag == "h3":
                column["title"] = text
            else:
                column["paras"].append(text)
        elif "eyebrow" in classes:
            self.blocks.append({"t": "eyebrow", "text": text})
        elif "cs-lede" in classes:
            self.blocks.append({"t": "lede", "text": text})
        elif "note" in classes:
            self.blocks.append({"t": "note", "text": text})
        elif "pull" in classes:
            self.blocks.append({"t": "pull", "text": text})
        elif "num" in classes:
            self.blocks.append({"t": "num", "text": text})
        elif tag == "h2":
            num = self.blocks.pop()["text"] if self.blocks and self.blocks[-1]["t"] == "num" else ""
            self.blocks.append({"t": "h2", "num": num, "text": text})
        elif tag == "p" and self.inside("prose"):
            self.blocks.append({"t": "p", "text": text})


def read(html_path):
    """Blocks in reading order, and the media file names they use."""
    reader = _Reader()
    reader.feed(pathlib.Path(html_path).read_text())
    blocks = reader.blocks
    media = sorted({f["image"] for b in blocks if "items" in b for f in b["items"] if f["image"]})
    assert any(b["t"] == "title" for b in blocks) and media, "the case study page didn't parse"
    return {"site": SITE, "blocks": blocks}, media
