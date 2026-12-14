// Little Tide — the case study as a Figma page.
//
// Lays out DATA.caseStudy, which build.py reads from the web case study
// (CaseStudy/site/work/littletide/index.html), so both versions share one copy. The type
// matches the site's case studies: Fraunces for headings, IBM Plex Sans for text and
// IBM Plex Mono for labels, with Little Tide's ocean only around the app's own screens.

const CASE_PAGE = "Little Tide — Case study";
const CS = {
  width: 1440,
  column: 1040,
  indent: 144,
  measure: 680,
  blue: "0044FF",
  ink: "222222",
  black: "0A0A0A",
  muted: "6F6F6F",
  rule: "E6E6E6",
  offwhite: "F8F6F3",
  ocean: "0C3E4C",
  oceanMid: "135A68",
  foam: "ECEBE4",
  seafoam: "99E0D6",
};
const CS_FONTS = {
  serif: { family: "Fraunces", styles: { 400: "Regular", 600: "SemiBold", italic: "Italic" } },
  sans: { family: "IBM Plex Sans", styles: { 400: "Regular", 500: "Medium" } },
  mono: { family: "IBM Plex Mono", styles: { 400: "Regular", 500: "Medium" } },
};

async function loadCaseFonts() {
  for (const kind of Object.keys(CS_FONTS)) {
    const f = CS_FONTS[kind];
    try {
      for (const style of Object.values(f.styles)) await figma.loadFontAsync({ family: f.family, style });
    } catch (error) {
      // Fall back to the board's family so the page still builds.
      f.family = null;
    }
  }
}

function caseFont(kind, weight) {
  const f = CS_FONTS[kind];
  if (!f.family) return fontName(weight === "italic" ? 400 : weight >= 500 ? 500 : 400);
  return { family: f.family, style: f.styles[weight] || f.styles[400] };
}

/** Text in the case study's type. opts: kind, weight, size, line, color, width, tracking, upper. */
function csText(parent, characters, opts) {
  const o = opts || {};
  const t = figma.createText();
  t.fontName = caseFont(o.kind || "sans", o.weight || 400);
  t.fontSize = o.size || 16;
  t.characters = o.upper ? characters.toUpperCase() : characters;
  if (o.line) t.lineHeight = { value: o.line, unit: "PIXELS" };
  if (o.tracking) t.letterSpacing = { value: o.tracking, unit: "PERCENT" };
  t.fills = [solid(o.color || CS.black)];
  if (o.name) t.name = o.name;
  parent.appendChild(t);
  if (o.width) {
    t.textAutoResize = "HEIGHT";
    t.resize(o.width, t.height);
  } else {
    t.textAutoResize = "WIDTH_AND_HEIGHT";
  }
  return t;
}

/** An empty auto-layout frame. dir: "VERTICAL" | "HORIZONTAL". */
function stack(parent, name, dir, opts) {
  const o = opts || {};
  const f = frame(parent, name, 0, 0, o.width || 10, 10, { fills: o.fills || [], radius: o.radius, clip: o.clip });
  autoLayout(f, dir, { gap: o.gap, p: o.p, px: o.px, py: o.py, fixedCross: dir === "VERTICAL" && !!o.width, fixedMain: dir === "HORIZONTAL" && !!o.width, crossAlign: o.align || "MIN" });
  if (o.paddingTop !== undefined) f.paddingTop = o.paddingTop;
  if (o.paddingLeft !== undefined) f.paddingLeft = o.paddingLeft;
  if (o.strokes) {
    f.strokes = o.strokes;
    f.strokeWeight = 1;
    f.strokeAlign = "INSIDE";
  }
  return f;
}

function indented(ctx, name, gap) {
  return stack(ctx.parent, name, "VERTICAL", { width: CS.column, paddingLeft: CS.indent, gap: gap || 0 });
}

// ── Blocks ───────────────────────────────────────────────────────────────────────────

function heroBlocks(ctx, b) {
  const hero = ctx.hero || (ctx.hero = stack(ctx.parent, "Hero", "VERTICAL", { width: CS.column, gap: 22 }));
  if (b.t === "eyebrow") csText(hero, b.text, { kind: "mono", size: 11, color: CS.blue, tracking: 20, upper: true });
  if (b.t === "lede") csText(hero, b.text, { kind: "serif", size: 22, line: 34, color: CS.ink, width: 720 });
  if (b.t === "title") {
    const t = csText(hero, b.text, { kind: "serif", weight: 600, size: 80, line: 76, width: 760, tracking: -3 });
    const at = b.em ? b.text.indexOf(b.em) : -1;
    if (at >= 0) {
      t.setRangeFontName(at, at + b.em.length, caseFont("serif", "italic"));
      t.setRangeFills(at, at + b.em.length, [solid(CS.blue)]);
    }
  }
  if (b.t === "facts") {
    const row = stack(hero, "Facts", "HORIZONTAL", { width: CS.column, gap: 24, paddingTop: 22 });
    row.strokes = [solid(CS.rule)];
    row.strokeTopWeight = 1;
    row.strokeBottomWeight = 0;
    row.strokeLeftWeight = 0;
    row.strokeRightWeight = 0;
    const w = Math.floor((CS.column - 24 * (b.rows.length - 1)) / b.rows.length);
    for (const [label, value] of b.rows) {
      const cell = stack(row, label, "VERTICAL", { width: w, gap: 6 });
      csText(cell, label, { kind: "mono", size: 9, color: CS.muted, tracking: 18, upper: true });
      csText(cell, value, { size: 14, line: 21, width: w });
    }
  }
}

function sectionHeading(ctx, b) {
  const row = stack(ctx.parent, b.text, "HORIZONTAL", { width: CS.column, gap: 24, paddingTop: 88, align: "BASELINE" });
  csText(row, b.num, { kind: "mono", size: 10, color: ctx.dark ? CS.seafoam : CS.blue, tracking: 20, upper: true, width: 120 });
  csText(row, b.text, { kind: "serif", weight: 600, size: 38, line: 40, tracking: -2, color: ctx.dark ? "FFFFFF" : CS.black, width: CS.column - 144 });
  ctx.parent.appendChild(spacer(28));
}

function spacer(h) {
  const s = figma.createFrame();
  s.name = "space";
  s.resize(1, h);
  s.fills = [];
  return s;
}

function paragraph(ctx, b) {
  const box = indented(ctx, "Text");
  csText(box, b.text, { size: 17, line: 30, color: ctx.dark ? CS.foam : CS.ink, width: CS.measure });
  ctx.parent.appendChild(spacer(18));
}

function pull(ctx, b) {
  ctx.parent.appendChild(spacer(20));
  const box = indented(ctx, "Pull quote");
  csText(box, b.text, { kind: "serif", weight: "italic", size: 34, line: 41, color: CS.blue, width: 560 });
}

function note(ctx, b) {
  const box = indented(ctx, "Note");
  const card = stack(box, "Note card", "VERTICAL", { width: CS.measure, p: 18, fills: [solid(CS.offwhite)] });
  card.strokes = [solid(CS.blue)];
  card.strokeLeftWeight = 3;
  card.strokeTopWeight = 0;
  card.strokeRightWeight = 0;
  card.strokeBottomWeight = 0;
  csText(card, b.text, { size: 14, line: 24, color: CS.ink, width: CS.measure - 36 });
  const link = csText(card, `Films play on the web version: ${ctx.site}`, { kind: "mono", size: 11, color: CS.blue, width: CS.measure - 36 });
  link.setRangeHyperlink(0, link.characters.length, { type: "URL", value: ctx.site });
}

function gridOf(ctx, name, items, columns, cellWidth, gap) {
  const box = indented(ctx, name, gap);
  for (let i = 0; i < items.length; i += columns) {
    const row = stack(box, "Row", "HORIZONTAL", { gap });
    items.slice(i, i + columns).forEach((item) => item(row, cellWidth));
  }
  return box;
}

function rules(ctx, list) {
  const cells = list.map((r) => (row, w) => {
    const cell = stack(row, r.title, "VERTICAL", { width: w, p: 22, gap: 8, fills: [solid("FFFFFF")], strokes: [solid(CS.rule)] });
    csText(cell, r.title, { kind: "serif", weight: 600, size: 20 });
    csText(cell, r.text, { size: 14, line: 23, color: CS.ink, width: w - 44 });
    if (r.tag) csText(cell, r.tag, { kind: "mono", size: 10, color: CS.muted, width: w - 44 });
  });
  gridOf(ctx, "Rules", cells, 2, (CS.column - CS.indent) / 2, 0);
}

function decision(ctx, b) {
  const row = stack(ctx.parent, "Decisions", "HORIZONTAL", { width: CS.column, gap: 32, paddingTop: 24 });
  const w = (CS.column - 32) / 2;
  for (const c of b.columns) {
    const col = stack(row, c.title, "VERTICAL", { width: w, gap: 12 });
    csText(col, c.title, { kind: "serif", weight: 600, size: 22 });
    for (const p of c.paras) csText(col, p, { size: 15, line: 26, color: CS.ink, width: w });
  }
  ctx.parent.appendChild(spacer(28));
}

function nextRows(ctx, list) {
  const box = indented(ctx, "What comes next");
  for (const n of list) {
    const row = stack(box, n.when, "HORIZONTAL", { width: CS.measure, p: 16, gap: 16, fills: [solid("FFFFFF")], strokes: [solid(CS.rule)] });
    csText(row, n.when, { kind: "mono", size: 10, color: CS.blue, tracking: 12, upper: true, width: 100 });
    csText(row, n.text, { size: 15, line: 24, color: CS.ink, width: CS.measure - 148 });
  }
}

function picture(parent, f, w, h, radius) {
  const shot = frame(parent, f.title || f.image, 0, 0, w, h, { radius, fills: [imagePaint(`cs_${f.image}`) || solid(CS.ocean)] });
  shot.effects = [{ type: "DROP_SHADOW", color: rgba("000000", 0.28), offset: { x: 0, y: 24 }, radius: 48, spread: -24, visible: true, blendMode: "NORMAL" }];
  return shot;
}

function caption(parent, f, w, dark) {
  if (!f.title && !f.text) return;
  const box = stack(parent, "Caption", "VERTICAL", { width: w, gap: 4 });
  if (f.title) csText(box, f.title, { kind: "serif", weight: 600, size: 17, color: dark ? "FFFFFF" : CS.black, width: w });
  if (f.text) csText(box, f.text, { kind: "mono", size: 11, line: 18, color: dark ? CS.foam : CS.muted, width: w });
}

function figures(ctx, b) {
  const shape = {
    phones: { w: 300, h: 652, r: 36, columns: 3, gap: 36 },
    coasts: { w: 336, h: 157, r: 10, columns: 3, gap: 16 },
    history: { w: 236, h: 513, r: 14, columns: 4, gap: 16 },
  }[b.t];
  const total = shape.columns * shape.w + (shape.columns - 1) * shape.gap;
  const box = stack(ctx.parent, b.t, "VERTICAL", { width: total, gap: 28, paddingTop: b.t === "phones" ? 12 : 0 });
  for (let i = 0; i < b.items.length; i += shape.columns) {
    const row = stack(box, "Row", "HORIZONTAL", { gap: shape.gap });
    for (const f of b.items.slice(i, i + shape.columns)) {
      const fig = stack(row, f.title || f.image, "VERTICAL", { width: shape.w, gap: 14 });
      const shot = picture(fig, f, shape.w, shape.h, shape.r);
      if (f.film) filmPill(shot, shape.w, shape.h);
      caption(fig, f, shape.w, ctx.dark);
    }
  }
  ctx.parent.appendChild(spacer(36));
}

function filmPill(shot, w, h) {
  const pill = frame(shot, "Film badge", 0, 0, 10, 10, { radius: 999, fills: [solid(CS.ocean, 0.78)] });
  autoLayout(pill, "HORIZONTAL", { px: 10, py: 6 });
  csText(pill, "Film · plays on the web", { kind: "mono", size: 10, color: "FFFFFF", tracking: 8, upper: true });
  pill.x = w - pill.width - 12;
  pill.y = h - pill.height - 12;
}

/** The sandbox has no URL class: resolve the page's few relative links by hand. */
function absolute(href, site) {
  if (/^https?:/.test(href)) return href;
  let base = site.replace(/[^/]*$/, "");
  let rest = href;
  while (rest.indexOf("../") === 0) {
    base = base.replace(/[^/]+\/$/, "");
    rest = rest.slice(3);
  }
  return base + rest.replace(/index\.html$/, "");
}

function footer(ctx, b) {
  const row = stack(ctx.parent, "Footer", "HORIZONTAL", { width: CS.column, gap: 28, paddingTop: 120 });
  const links = b.links.concat([{ text: "This page on the web →", href: ctx.site }]);
  for (const l of links) {
    const url = absolute(l.href, ctx.site);
    const t = csText(row, l.text, { kind: "mono", size: 10, color: CS.blue, tracking: 16, upper: true });
    t.setRangeHyperlink(0, t.characters.length, { type: "URL", value: url });
  }
}

function openRoom(ctx) {
  ctx.outer = ctx.parent;
  const room = stack(ctx.parent, "Ocean room", "VERTICAL", { width: CS.width, py: 24, gap: 0, align: "CENTER", fills: [gradient([[0, CS.oceanMid, 1], [0.6, CS.ocean, 1], [1, "082D38", 1]])] });
  room.paddingBottom = 64;
  ctx.parent = room;
  ctx.dark = true;
}

function closeRoom(ctx) {
  ctx.parent = ctx.outer;
  ctx.dark = false;
  ctx.parent.appendChild(spacer(24));
}

// ── Page ─────────────────────────────────────────────────────────────────────────────

function layoutCaseStudy(root, data) {
  const ctx = { parent: root, dark: false, site: data.site, hero: null };
  const blocks = data.blocks;
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    if (["eyebrow", "title", "lede", "facts"].indexOf(b.t) >= 0) heroBlocks(ctx, b);
    else if (b.t === "phones" || b.t === "coasts" || b.t === "history") {
      if (ctx.hero && !ctx.heroDone) { ctx.parent.appendChild(spacer(24)); ctx.heroDone = true; }
      figures(ctx, b);
    } else if (b.t === "note") note(ctx, b);
    else if (b.t === "h2") sectionHeading(ctx, b);
    else if (b.t === "p") paragraph(ctx, b);
    else if (b.t === "pull") pull(ctx, b);
    else if (b.t === "decision") decision(ctx, b);
    else if (b.t === "roomStart") openRoom(ctx);
    else if (b.t === "roomEnd") closeRoom(ctx);
    else if (b.t === "footer") footer(ctx, b);
    else if (b.t === "rule" || b.t === "next") {
      const run = [];
      while (i < blocks.length && blocks[i].t === b.t) run.push(blocks[i++]);
      i--;
      (b.t === "rule" ? rules : nextRows)(ctx, run);
      ctx.parent.appendChild(spacer(18));
    }
  }
}

async function buildCaseStudy(page) {
  if (!DATA.caseStudy) return null;
  await loadCaseFonts();
  const root = frame(page, "Little Tide — case study (web: " + DATA.caseStudy.site + ")", 0, 0, CS.width, 100, { fills: [solid("FFFFFF")] });
  autoLayout(root, "VERTICAL", { py: 96, gap: 0, fixedCross: true, crossAlign: "CENTER" });
  layoutCaseStudy(root, DATA.caseStudy);
  return root;
}
