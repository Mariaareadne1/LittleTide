// LittleTide — the case study as a Figma page.
//
// Lays out DATA.caseStudy, which build.py reads from the case study on mariashowalter.com
// (work/littletide/index.html in the site's repository), so both versions share one copy. It
// follows the site's design system: a white room ruled like a drafting sheet, one face (Mona
// Sans, set wide and light for display), ink on paper with no accent colour, square shapes,
// and pictures with 4px corners and a hairline edge. Colour comes only from the work.

const CASE_PAGE = "Little Tide — Case study";
const CS = {
  width: 1440,
  margin: 120,          // one major cell of the graph paper
  content: 1200,
  measure: 640,         // reading text, about 65 characters
  gap: 32,              // --column-gap
  section: 120,         // --s-section, landed on the grid
  paper: "FFFFFF",
  ink: "0C0C0C",
  ink2: "3D3D3B",
  ink3: "72726B",
  rule: "D8D8D8",       // ink at 16% on paper
};
const CS_FACE = { display: null, regular: null, medium: null, semibold: null };

/** Find Mona Sans and its wide, light display cut; fall back to the board's face. */
async function loadCaseFonts() {
  const fonts = (await figma.listAvailableFontsAsync()).map((f) => f.fontName).filter((f) => /^Mona Sans/.test(f.family));
  const find = (tests) => {
    for (const test of tests) {
      const hit = fonts.find((f) => test(f.family + " " + f.style));
      if (hit) return hit;
    }
    return null;
  };
  CS_FACE.display = find([(s) => /SemiExpanded.*Light/.test(s), (s) => /Expanded.*Light/.test(s), (s) => /^Mona Sans Light$/.test(s), (s) => / Light$/.test(s)]);
  CS_FACE.regular = find([(s) => s === "Mona Sans Regular"]);
  CS_FACE.medium = find([(s) => s === "Mona Sans Medium"]) || CS_FACE.regular;
  CS_FACE.semibold = find([(s) => s === "Mona Sans SemiBold", (s) => s === "Mona Sans Semi Bold", (s) => s === "Mona Sans Bold"]) || CS_FACE.medium;
  for (const key of Object.keys(CS_FACE)) {
    try {
      if (CS_FACE[key]) await figma.loadFontAsync(CS_FACE[key]);
    } catch (error) {
      CS_FACE[key] = null;
    }
  }
}

function caseFont(kind) {
  if (CS_FACE[kind]) return CS_FACE[kind];
  return fontName({ display: 300, regular: 400, medium: 500, semibold: 600 }[kind]);
}

/** Text in the site's type. opts: face, size, line (px), color, width, tracking (%), name. */
function csText(parent, characters, opts) {
  const o = opts || {};
  const t = figma.createText();
  t.fontName = caseFont(o.face || "regular");
  t.fontSize = o.size || 17;
  t.characters = characters;
  if (o.line) t.lineHeight = { value: o.line, unit: "PIXELS" };
  if (o.tracking) t.letterSpacing = { value: o.tracking, unit: "PERCENT" };
  t.fills = [solid(o.color || CS.ink)];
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

/** The site's one link: ink, a 1px underline. */
function csLink(parent, label, url, opts) {
  const t = csText(parent, label, Object.assign({ face: "medium", size: 15 }, opts || {}));
  t.textDecoration = "UNDERLINE";
  t.setRangeHyperlink(0, t.characters.length, { type: "URL", value: url });
  return t;
}

/** An empty auto-layout frame. dir: "VERTICAL" | "HORIZONTAL". */
function stack(parent, name, dir, opts) {
  const o = opts || {};
  const f = frame(parent, name, 0, 0, o.width || 10, 10, { fills: o.fills || [] });
  autoLayout(f, dir, { gap: o.gap, p: o.p, px: o.px, py: o.py, fixedCross: dir === "VERTICAL" && !!o.width, fixedMain: dir === "HORIZONTAL" && !!o.width, crossAlign: o.align || "MIN" });
  if (o.paddingTop !== undefined) f.paddingTop = o.paddingTop;
  if (o.paddingBottom !== undefined) f.paddingBottom = o.paddingBottom;
  return f;
}

/** A hairline on one side of an auto-layout frame. */
function hairline(node, side) {
  node.strokes = [solid(CS.rule)];
  node.strokeAlign = "INSIDE";
  node.strokeTopWeight = side === "top" ? 1 : 0;
  node.strokeBottomWeight = side === "bottom" ? 1 : 0;
  node.strokeLeftWeight = 0;
  node.strokeRightWeight = 0;
}

function spacer(parent, h) {
  const s = figma.createFrame();
  s.name = "space";
  s.resize(1, h);
  s.fills = [];
  parent.appendChild(s);
  return s;
}

// ── The bar and the hero, on the graph paper ─────────────────────────────────────────

function bar(root) {
  const row = stack(root, "Bar", "HORIZONTAL", { width: CS.width, px: CS.margin, py: 28, align: "CENTER", fills: [solid(CS.paper)] });
  row.primaryAxisAlignItems = "SPACE_BETWEEN";
  hairline(row, "bottom");
  csText(row, "Maria Showalter", { face: "semibold", size: 15 });
  const nav = stack(row, "Nav", "HORIZONTAL", { gap: 32 });
  for (const label of ["Work", "Playground", "Making", "About"]) csText(nav, label, { face: "medium", size: 15, color: CS.ink2 });
  csText(row, "◐ Dark", { face: "medium", size: 15, color: CS.ink2 });
}

function heroBlock(ctx, b) {
  const hero = ctx.hero;
  if (b.t === "eyebrow") csText(hero, b.text, { size: 13.5, color: CS.ink3 });
  if (b.t === "title") csText(hero, b.text, { face: "display", size: 72, line: 72, tracking: -1, width: 820 });
  if (b.t === "lede") csText(hero, b.text, { size: 18, line: 28, color: CS.ink2, width: 620 });
  if (b.t === "facts") facts(ctx, b);
}

function facts(ctx, b) {
  const row = stack(ctx.parent, "Facts", "HORIZONTAL", { width: CS.content, gap: CS.gap, paddingTop: 24 });
  hairline(row, "top");
  const w = Math.floor((CS.content - CS.gap * (b.rows.length - 1)) / b.rows.length);
  for (const [label, value] of b.rows) {
    const cell = stack(row, label, "VERTICAL", { width: w, gap: 4 });
    csText(cell, label, { size: 13.5, color: CS.ink3 });
    csText(cell, value, { size: 16, line: 23, width: w });
  }
}

// ── Reading blocks ───────────────────────────────────────────────────────────────────

function sectionHeading(ctx, b) {
  spacer(ctx.parent, CS.section);
  csText(ctx.parent, b.text, { face: "display", size: 50, line: 52, tracking: -1, width: CS.content, name: b.text });
  spacer(ctx.parent, CS.gap + 8);
}

function paragraph(ctx, b) {
  csText(ctx.parent, b.text, { size: 17, line: 26, color: CS.ink2, width: CS.measure });
  spacer(ctx.parent, 16);
}

function pull(ctx, b) {
  spacer(ctx.parent, 32);
  csText(ctx.parent, b.text, { face: "display", size: 34, line: 44, tracking: -0.5, width: 560, name: "Statement" });
}

function rules(ctx, b) {
  spacer(ctx.parent, 16);
  const row = stack(ctx.parent, "Rules", "HORIZONTAL", { width: CS.content, gap: CS.gap });
  const w = Math.floor((CS.content - CS.gap * (b.columns - 1)) / b.columns);
  for (const r of b.items) {
    const cell = stack(row, r.title, "VERTICAL", { width: w, gap: 8, paddingTop: 16 });
    hairline(cell, "top");
    csText(cell, r.title, { face: "semibold", size: 18, line: 23, width: w });
    for (const p of r.paras) csText(cell, p, { size: 16, line: 25, color: CS.ink2, width: Math.min(w, 520) });
  }
}

function table(ctx, b) {
  spacer(ctx.parent, CS.gap);
  const box = stack(ctx.parent, "Table", "VERTICAL", { width: 880 });
  const key = 200;
  const row = (cells, head) => {
    const r = stack(box, cells[0], "HORIZONTAL", { width: 880, gap: 16, py: 12 });
    hairline(r, "bottom");
    csText(r, cells[0], head ? { size: 13.5, color: CS.ink3, width: key } : { face: "semibold", size: 16, line: 22, width: key });
    csText(r, cells.slice(1).join(" "), head ? { size: 13.5, color: CS.ink3, width: 880 - key - 16 } : { size: 16, line: 23, color: CS.ink2, width: 880 - key - 16 });
  };
  if (b.head.length) row(b.head, true);
  for (const cells of b.rows) row(cells, false);
}

function link(ctx, b) {
  spacer(ctx.parent, b.first ? 24 : 48);
  csLink(ctx.parent, b.text, b.href);
}

// ── Pictures: 4px corners and a hairline edge; no tiles, no shadows ──────────────────

function picture(parent, f, w, h) {
  const shot = frame(parent, f.title || f.image, 0, 0, w, h, { radius: 4, fills: [imagePaint(`cs_${f.image}`) || solid("F8F8F6")] });
  shot.strokes = [solid(CS.rule)];
  shot.strokeWeight = 1;
  shot.strokeAlign = "INSIDE";
  return shot;
}

function figures(ctx, b) {
  const shape = b.t === "coasts"
    ? { columns: 3, w: Math.floor((CS.content - 2 * CS.gap) / 3), ratio: 510 / 1092 }
    : b.columns === 4
      ? { columns: 4, w: Math.floor((CS.content - 3 * CS.gap) / 4), ratio: 1304 / 600 }
      : { columns: 3, w: 300, ratio: 1304 / 600 };
  shape.h = Math.round(shape.w * shape.ratio);
  spacer(ctx.parent, b.t === "shots" ? 64 : CS.gap);
  const box = stack(ctx.parent, b.t === "shots" ? "Screens" : b.t, "VERTICAL", { gap: 48 });
  for (let i = 0; i < b.items.length; i += shape.columns) {
    const row = stack(box, "Row", "HORIZONTAL", { gap: CS.gap });
    for (const f of b.items.slice(i, i + shape.columns)) {
      const fig = stack(row, f.title || f.image, "VERTICAL", { width: shape.w, gap: 12 });
      picture(fig, f, shape.w, shape.h);
      if (f.film) csLink(fig, "Play on the web", ctx.site + "#s-motion");
      if (f.title || f.text) {
        const cap = stack(fig, "Caption", "VERTICAL", { width: shape.w, gap: 4 });
        if (f.title) csText(cap, f.title, { face: "semibold", size: 18, line: 23, width: shape.w });
        if (f.text) csText(cap, f.text, { size: 16, line: 24, color: CS.ink2, width: Math.min(shape.w, 400) });
      }
    }
  }
  if (b.note) {
    spacer(ctx.parent, 16);
    csText(ctx.parent, b.note, { size: 16, line: 24, color: CS.ink3, width: 620, name: "Note" });
  }
}

/** The sandbox has no URL class: resolve the page's few relative links by hand. */
function absolute(href, site) {
  if (/^(https?|mailto):/.test(href)) return href;
  let base = site.replace(/[^/]*$/, "");
  let rest = href;
  while (rest.indexOf("../") === 0) {
    base = base.replace(/[^/]+\/$/, "");
    rest = rest.slice(3);
  }
  return base + rest.replace(/index\.html$/, "");
}

function footer(ctx, b) {
  spacer(ctx.parent, CS.section);
  const row = stack(ctx.parent, "Footer", "HORIZONTAL", { width: CS.content, gap: 24, paddingTop: 24, align: "CENTER" });
  row.primaryAxisAlignItems = "SPACE_BETWEEN";
  hairline(row, "top");
  const [sign, ...rest] = b.links;
  const t = csText(row, sign.text, { face: "semibold", size: 15 });
  t.setRangeHyperlink(0, t.characters.length, { type: "URL", value: absolute(sign.href, ctx.site) });
  const links = stack(row, "Links", "HORIZONTAL", { gap: 24 });
  // Figma links only to web pages, so the footer leaves out Email.
  for (const l of rest.filter((x) => !/^mailto:/.test(x.href)).concat([{ text: "This page on the web", href: ctx.site }])) {
    const u = csText(links, l.text, { face: "medium", size: 15, color: CS.ink2 });
    u.setRangeHyperlink(0, u.characters.length, { type: "URL", value: absolute(l.href, ctx.site) });
  }
}

// ── Page ─────────────────────────────────────────────────────────────────────────────

function layoutCaseStudy(root, data) {
  bar(root);
  // The hero sits on the graph paper; the reading column below it is plain paper.
  const top = stack(root, "Hero on the graph paper", "VERTICAL", { width: CS.width, px: CS.margin, paddingTop: 120, paddingBottom: 72, gap: 20, fills: [solid(CS.paper)].concat(imagePaint("cs_grid", "TILE") ? [imagePaint("cs_grid", "TILE")] : []) });
  const body = stack(root, "Case study", "VERTICAL", { width: CS.width, px: CS.margin, paddingBottom: 96 });
  const ctx = { parent: body, hero: top, site: data.site };
  let firstLink = true;
  for (const b of data.blocks) {
    if (["eyebrow", "title", "lede"].indexOf(b.t) >= 0) heroBlock(ctx, b);
    else if (b.t === "facts") facts(ctx, b);
    else if (b.t === "link") { link(ctx, Object.assign({ first: firstLink }, b)); firstLink = false; }
    else if (["shots", "films", "coasts", "phones"].indexOf(b.t) >= 0) figures(ctx, b);
    else if (b.t === "h2") sectionHeading(ctx, b);
    else if (b.t === "p") paragraph(ctx, b);
    else if (b.t === "pull") pull(ctx, b);
    else if (b.t === "rules") rules(ctx, b);
    else if (b.t === "table") table(ctx, b);
    else if (b.t === "footer") footer(ctx, b);
  }
}

async function buildCaseStudy(page) {
  if (!DATA.caseStudy) return null;
  await loadCaseFonts();
  const root = frame(page, "LittleTide — case study (web: " + DATA.caseStudy.site + ")", 0, 0, CS.width, 100, { fills: [solid(CS.paper)] });
  autoLayout(root, "VERTICAL", { gap: 0, fixedCross: true, crossAlign: "MIN" });
  layoutCaseStudy(root, DATA.caseStudy);
  return root;
}
