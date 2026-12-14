// Little Tide — Figma board and design system.
//
// Builds two pages of editable layers: "Little Tide — System" (variables with iOS code
// syntax, text styles mirroring TypeStyle, and components mirroring the SwiftUI views)
// and "Little Tide — Board" (a bento overview built from those components). Every number
// shown is real: tokens come from Palette/Typography/FrostedGlass, and the tide study is
// NOAA's recorded 15-minute prediction for Santa Monica on Mon Nov 16 2026.
//
// Re-running replaces only what this plugin made (its three pages, with src/caseStudy.js, the "Little Tide"
// variable collection and "Little Tide/…" text styles). build.py inlines DATA.

const DATA = /*__DATA__*/null;

const BOARD_PAGE = "Little Tide — Board";
const SYSTEM_PAGE = "Little Tide — System";
const COLLECTION = "Little Tide";
const STYLE_PREFIX = "Little Tide/";

// ── Tokens (TideUI/Palette.swift, FrostedGlass.swift, Typography.swift) ─────────────

const HEX = {
  oceanDeep: "0C3E4C",
  oceanMid: "135A68",
  frostTint: "297880",
  coral: "FAB087",
  seafoam: "99E0D6",
  white: "FFFFFF",
  ink: "24383C",
  inkSoft: "405255",
  paper: "F4F1E9",
  boardGround: "E9E4D8",
  sand: "CEBEA8",
};

const COLOR_TOKENS = [
  { key: "oceanDeep", name: "color/ocean-deep", hex: HEX.oceanDeep, alpha: 1, code: "Palette.oceanDeep", role: "Ground under the art; scrims" },
  { key: "oceanMid", name: "color/ocean-mid", hex: HEX.oceanMid, alpha: 1, code: "Palette.oceanMid", role: "Gradients, mid water" },
  { key: "frostTint", name: "color/frost-tint", hex: HEX.frostTint, alpha: 1, code: "Palette.frostTint", role: "The veil inside frosted glass" },
  { key: "coral", name: "color/coral", hex: HEX.coral, alpha: 1, code: "Palette.coral", role: "Only the moment you're looking at" },
  { key: "seafoam", name: "color/seafoam", hex: HEX.seafoam, alpha: 1, code: "Palette.seafoam", role: "Links and toggles inside sheets" },
  { key: "onArt", name: "color/on-art", hex: HEX.white, alpha: 1, code: "Palette.onArt", role: "All type on art and glass" },
  { key: "onArtSoft", name: "color/on-art-soft", hex: HEX.white, alpha: 0.82, code: "Palette.onArtSoft", role: "Secondary type, ≥ 4.5:1 on ocean" },
  { key: "sheetRow", name: "color/sheet-row", hex: HEX.white, alpha: 0.07, code: "Palette.sheetRow", role: "A faint lift inside sheets" },
];

const NUMBER_TOKENS = [
  { name: "radius/hero-card", value: 30, code: "frostedGlass(cornerRadius: 30)" },
  { name: "radius/onboarding", value: 32, code: "frostedGlass(cornerRadius: 32)" },
  { name: "radius/coast-window", value: 22, code: "rect(cornerRadius: 22)" },
  { name: "radius/pill", value: 999, code: "Capsule()" },
  { name: "frost/veil-hero", value: 0.38, code: "Frost.hero" },
  { name: "frost/veil-control", value: 0.36, code: "Frost.control" },
  { name: "frost/veil-sheet", value: 0.92, code: "Frost.sheet" },
  { name: "frost/veil-caption", value: 0.72, code: "Frost.caption" },
  { name: "motion/arrival-s", value: 1.6, code: "CoastHero.arrivalDuration" },
  { name: "motion/glide-s", value: 0.45, code: ".smooth(duration: 0.45)" },
  { name: "motion/now-s", value: 0.55, code: ".spring(duration: 0.55, bounce: 0.12)" },
  { name: "motion/day-s", value: 0.4, code: ".smooth(duration: 0.4)" },
  { name: "chart/snap-radius", value: 10, code: "TideStudyView.snapRadius" },
];

// Outfit's weight axis in the app (350/450 sit between static instances); Figma uses
// the nearest static style.
const TYPE_STYLES = [
  { name: "brand", size: 24, weight: 450, tracking: -0.2, sample: "Little Tide" },
  { name: "heroLocation", size: 40, weight: 350, tracking: -0.8, sample: "Santa Monica" },
  { name: "heroTideTime", size: 34, weight: 400, tracking: -0.6, sample: "High at 1:04 PM" },
  { name: "sectionHeading", size: 22, weight: 450, tracking: -0.2, sample: "The tide today" },
  { name: "eventTitle", size: 18, weight: 400, tracking: 0, sample: "Low tide" },
  { name: "placeTitleCompact", size: 18, weight: 450, tracking: 0, sample: "Monterey" },
  { name: "body", size: 15, weight: 350, tracking: 0, line: 22, sample: "Next high in 2 hr 44 min · 4.1 ft · PST" },
  { name: "bodyEmphasis", size: 15, weight: 500, tracking: 0, sample: "Your coasts" },
  { name: "data", size: 16, weight: 450, tracking: 0, sample: "9:13 PM   0.8 ft" },
  { name: "label", size: 14, weight: 450, tracking: 0, sample: "Rising tide" },
  { name: "regionLabel", size: 14, weight: 450, tracking: 0, sample: "Municipal Pier, CA" },
  { name: "metadata", size: 13, weight: 450, tracking: 0, sample: "Predicted · NOAA" },
  { name: "chartLabel", size: 11, weight: 500, tracking: 0, sample: "12 AM   6 AM   12 PM   6 PM" },
  { name: "widgetHeroSmall", size: 27, weight: 450, tracking: -0.4, sample: "1:04 PM" },
  { name: "widgetHeroMedium", size: 28, weight: 450, tracking: -0.4, sample: "1:04 PM" },
  { name: "widgetPlace", size: 15, weight: 500, tracking: 0, sample: "Santa Monica" },
  { name: "widgetSecondary", size: 12, weight: 500, tracking: 0, sample: "4.1 ft · then Low 9:13 PM" },
  { name: "widgetMicro", size: 11, weight: 500, tracking: 0, sample: "High tide" },
];

// ── Primitives ──────────────────────────────────────────────────────────────────────

let FAMILY = "Outfit";
const OUTFIT_STYLES = { 300: "Light", 350: "Light", 400: "Regular", 450: "Regular", 500: "Medium", 600: "SemiBold" };
const INTER_STYLES = { 300: "Light", 350: "Light", 400: "Regular", 450: "Regular", 500: "Medium", 600: "Semi Bold" };

function fontName(weight) {
  const table = FAMILY === "Outfit" ? OUTFIT_STYLES : INTER_STYLES;
  return { family: FAMILY, style: table[weight] || "Regular" };
}

async function loadFonts() {
  const styles = ["Light", "Regular", "Medium", "SemiBold"];
  try {
    for (const style of styles) await figma.loadFontAsync({ family: "Outfit", style });
  } catch (error) {
    FAMILY = "Inter";
    for (const style of ["Light", "Regular", "Medium", "Semi Bold"]) await figma.loadFontAsync({ family: "Inter", style });
    figma.notify("Outfit isn't available here, so the board uses Inter.");
  }
}

function rgb(hex) {
  const n = parseInt(hex, 16);
  return { r: ((n >> 16) & 255) / 255, g: ((n >> 8) & 255) / 255, b: (n & 255) / 255 };
}

function solid(hex, opacity) {
  return { type: "SOLID", color: rgb(hex), opacity: opacity === undefined ? 1 : opacity };
}

function rgba(hex, a) {
  const c = rgb(hex);
  return { r: c.r, g: c.g, b: c.b, a };
}

/** Linear gradient, top to bottom unless `horizontal`. Stops: [[position, hex, alpha]]. */
function gradient(stops, horizontal) {
  return {
    type: "GRADIENT_LINEAR",
    gradientTransform: horizontal ? [[1, 0, 0], [0, 1, 0]] : [[0, 1, 0], [-1, 0, 1]],
    gradientStops: stops.map(([position, hex, a]) => ({ position, color: rgba(hex, a) })),
  };
}

const imageCache = {};
function imagePaint(key, scaleMode) {
  if (!DATA.images[key]) return null;
  if (!imageCache[key]) imageCache[key] = figma.createImage(figma.base64Decode(DATA.images[key])).hash;
  return { type: "IMAGE", scaleMode: scaleMode || "FILL", imageHash: imageCache[key] };
}

function frame(parent, name, x, y, w, h, opts) {
  const o = opts || {};
  const f = figma.createFrame();
  f.name = name;
  if (parent) parent.appendChild(f);
  f.resize(w, h);
  f.x = x;
  f.y = y;
  f.fills = o.fills || [];
  f.cornerRadius = o.radius || 0;
  f.clipsContent = o.clip !== false;
  if (o.strokes) {
    f.strokes = o.strokes;
    f.strokeWeight = o.strokeWeight || 1;
    f.strokeAlign = "INSIDE";
  }
  return f;
}

function rect(parent, name, x, y, w, h, fills, radius) {
  const r = figma.createRectangle();
  r.name = name;
  parent.appendChild(r);
  r.resize(w, h);
  r.x = x;
  r.y = y;
  r.fills = fills;
  r.cornerRadius = radius || 0;
  return r;
}

function ellipse(parent, name, cx, cy, d, fills, stroke, strokeWeight) {
  const e = figma.createEllipse();
  e.name = name;
  parent.appendChild(e);
  e.resize(d, d);
  e.x = cx - d / 2;
  e.y = cy - d / 2;
  e.fills = fills || [];
  if (stroke) {
    e.strokes = [stroke];
    e.strokeWeight = strokeWeight || 1;
    e.strokeAlign = "INSIDE";
  }
  return e;
}

function text(parent, characters, opts) {
  const o = opts || {};
  const t = figma.createText();
  t.fontName = fontName(o.weight || 400);
  t.fontSize = o.size || 15;
  t.characters = characters;
  if (o.tracking) t.letterSpacing = { value: o.tracking, unit: "PIXELS" };
  if (o.line) t.lineHeight = { value: o.line, unit: "PIXELS" };
  t.fills = [solid(o.color || HEX.white, o.opacity === undefined ? 1 : o.opacity)];
  if (o.name) t.name = o.name;
  if (parent) parent.appendChild(t);
  if (o.width) {
    t.textAutoResize = "HEIGHT";
    t.resize(o.width, t.height);
  } else {
    t.textAutoResize = "WIDTH_AND_HEIGHT";
  }
  if (o.align) t.textAlignHorizontal = o.align;
  t.x = o.x || 0;
  t.y = o.y || 0;
  return t;
}

/** A vector whose path is drawn in the parent's coordinates. */
function vector(parent, name, data, opts) {
  const o = opts || {};
  const v = figma.createVector();
  v.name = name;
  parent.appendChild(v);
  v.x = 0;
  v.y = 0;
  v.vectorPaths = [{ windingRule: o.closed ? "NONZERO" : "NONE", data }];
  v.strokes = o.stroke ? [o.stroke] : [];
  v.strokeWeight = o.weight || 2;
  v.strokeCap = o.cap || "ROUND";
  v.strokeJoin = "ROUND";
  v.fills = o.fill ? [o.fill] : [];
  if (o.dash) v.dashPattern = o.dash;
  return v;
}

const ICON_PATHS = {
  arrowUpRight: [12, 12, "M 2 10 L 10 2 M 4 2 L 10 2 L 10 8"],
  arrowDownRight: [12, 12, "M 2 2 L 10 10 M 10 4 L 10 10 L 4 10"],
  arrowUp: [12, 12, "M 6 11 L 6 1 M 2 5 L 6 1 L 10 5"],
  arrowDown: [12, 12, "M 6 1 L 6 11 M 2 7 L 6 11 L 10 7"],
  chevronDown: [12, 8, "M 1 1.5 L 6 6.5 L 11 1.5"],
  chevronLeft: [8, 12, "M 6.5 1 L 1.5 6 L 6.5 11"],
  chevronRight: [8, 12, "M 1.5 1 L 6.5 6 L 1.5 11"],
  close: [12, 12, "M 1 1 L 11 11 M 11 1 L 1 11"],
};

function icon(parent, kind, hex, weight, opacity) {
  const spec = ICON_PATHS[kind];
  const f = frame(parent, `icon/${kind}`, 0, 0, spec[0], spec[1], { clip: false });
  vector(f, kind, spec[2], { stroke: solid(hex || HEX.white, opacity === undefined ? 1 : opacity), weight: weight || 1.6 });
  return f;
}

function autoLayout(node, direction, opts) {
  const o = opts || {};
  node.layoutMode = direction;
  node.itemSpacing = o.gap || 0;
  node.paddingLeft = o.px !== undefined ? o.px : o.p || 0;
  node.paddingRight = o.px !== undefined ? o.px : o.p || 0;
  node.paddingTop = o.py !== undefined ? o.py : o.p || 0;
  node.paddingBottom = o.py !== undefined ? o.py : o.p || 0;
  node.primaryAxisSizingMode = o.fixedMain ? "FIXED" : "AUTO";
  node.counterAxisSizingMode = o.fixedCross ? "FIXED" : "AUTO";
  node.counterAxisAlignItems = o.crossAlign || "CENTER";
  if (o.mainAlign) node.primaryAxisAlignItems = o.mainAlign;
  return node;
}

function blur(radius) {
  return { type: "BACKGROUND_BLUR", radius, visible: true };
}

function setEffects(node, effects) {
  try {
    node.effects = effects;
  } catch (error) {
    // Newer API versions want a blur type on background blurs.
    node.effects = effects.map((e) => (e.type === "BACKGROUND_BLUR" ? Object.assign({ blurType: "NORMAL" }, e) : e));
  }
}

/** FrostedGlass: veil over a background blur, a light top wash and a hairline. */
function frost(node, kind) {
  const veil = { hero: [HEX.frostTint, 0.38, 0.13], control: [HEX.frostTint, 0.36, 0.12], caption: [HEX.oceanDeep, 0.72, 0.06], sheet: [HEX.oceanDeep, 0.92, 0.07] }[kind];
  node.fills = [solid(veil[0], veil[1]), gradient([[0, HEX.white, veil[2]], [0.6, HEX.white, 0]])];
  node.strokes = [gradient([[0, HEX.white, kind === "hero" ? 0.34 : 0.22], [1, HEX.white, 0.06]])];
  node.strokeWeight = 1;
  node.strokeAlign = "INSIDE";
  const effects = [blur(kind === "control" ? 20 : 30)];
  if (kind === "hero") {
    effects.push({ type: "DROP_SHADOW", color: rgba(HEX.oceanDeep, 0.4), offset: { x: 0, y: 14 }, radius: 28, spread: 0, visible: true, blendMode: "NORMAL" });
  }
  setEffects(node, effects);
}

// ── Clean-up: replace only what this plugin made ─────────────────────────────────────

async function cleanUp() {
  const collections = await figma.variables.getLocalVariableCollectionsAsync();
  for (const c of collections) if (c.name === COLLECTION) c.remove();
  const styles = await figma.getLocalTextStylesAsync();
  for (const s of styles) if (s.name.indexOf(STYLE_PREFIX) === 0) s.remove();

  // Empty our pages rather than removing them: a Starter file allows only three pages, so
  // removing and re-creating would fail once all three exist. makePage reuses them by name.
  const ours = figma.root.children.filter((p) => [BOARD_PAGE, SYSTEM_PAGE, CASE_PAGE].indexOf(p.name) >= 0);
  for (const page of ours) for (const node of page.children.slice()) node.remove();
}

async function makePage(name) {
  // Reuse our own page from an earlier run, or an untouched starter page in a fresh file.
  const own = figma.root.children.find((p) => p.name === name);
  const blank = figma.root.children.find((p) => p.children.length === 0 && /^Page \d+$/.test(p.name));
  const page = own || blank || figma.createPage();
  page.name = name;
  await figma.setCurrentPageAsync(page);
  return page;
}

// ── Variables and text styles ────────────────────────────────────────────────────────

function makeVariables() {
  const collection = figma.variables.createVariableCollection(COLLECTION);
  const mode = collection.modes[0].modeId;
  collection.renameMode(mode, "Ocean");
  const colors = {};
  for (const t of COLOR_TOKENS) {
    const v = figma.variables.createVariable(t.name, collection, "COLOR");
    v.setValueForMode(mode, rgba(t.hex, t.alpha));
    v.description = t.role;
    try { v.setVariableCodeSyntax("iOS", t.code); } catch (error) { /* older API */ }
    colors[t.key] = v;
  }
  for (const t of NUMBER_TOKENS) {
    const v = figma.variables.createVariable(t.name, collection, "FLOAT");
    v.setValueForMode(mode, t.value);
    try { v.setVariableCodeSyntax("iOS", t.code); } catch (error) { /* older API */ }
  }
  return colors;
}

function boundFill(variable, hex, alpha) {
  const paint = { type: "SOLID", color: rgb(hex), opacity: 1 };
  const bound = figma.variables.setBoundVariableForPaint(paint, "color", variable);
  return alpha === 1 ? bound : bound; // alpha lives in the variable value
}

function makeTextStyles() {
  const styles = {};
  for (const s of TYPE_STYLES) {
    const style = figma.createTextStyle();
    style.name = STYLE_PREFIX + s.name;
    style.fontName = fontName(s.weight);
    style.fontSize = s.size;
    if (s.tracking) style.letterSpacing = { value: s.tracking, unit: "PIXELS" };
    if (s.line) style.lineHeight = { value: s.line, unit: "PIXELS" };
    style.description = `TypeStyle.${s.name}: ${s.size} pt, Outfit weight ${s.weight}`;
    styles[s.name] = style;
  }
  return styles;
}

async function styled(parent, characters, style, opts) {
  const t = text(parent, characters, opts);
  await t.setTextStyleIdAsync(style.id);
  return t;
}

// ── Components (mirror the SwiftUI views) ───────────────────────────────────────────

function provenanceVariant(ground, label) {
  const c = figma.createComponent();
  c.name = `Ground=${ground}`;
  autoLayout(c, "HORIZONTAL", { gap: 6, px: ground === "art" ? 10 : 0, py: ground === "art" ? 5 : 0 });
  c.fills = [];
  c.cornerRadius = 999;
  if (ground === "art") frost(c, "caption");
  const ring = figma.createEllipse();
  ring.name = "ring";
  ring.resize(7, 7);
  ring.fills = [];
  ring.strokes = [solid(HEX.white)];
  ring.strokeWeight = 1.25;
  ring.strokeAlign = "INSIDE";
  c.appendChild(ring);
  text(c, label, { size: 13, weight: 450, name: "label" });
  return c;
}

function makeProvenanceTag(parent, x, y) {
  const plain = provenanceVariant("plain", "Predicted · NOAA");
  const art = provenanceVariant("art", "Illustrative waterline");
  parent.appendChild(plain);
  parent.appendChild(art);
  const set = figma.combineAsVariants([plain, art], parent);
  set.name = "ProvenanceTag";
  set.description = "One quiet voice for every claim that isn't a NOAA number. TideUI/ProvenanceTag.swift";
  autoLayout(set, "HORIZONTAL", { gap: 24, p: 16 });
  set.fills = [];
  set.x = x;
  set.y = y;
  let key = null;
  try {
    key = set.addComponentProperty("Label", "TEXT", "Predicted · NOAA");
    for (const variant of set.children) variant.findOne((n) => n.type === "TEXT").componentPropertyReferences = { characters: key };
  } catch (error) {
    key = null;
  }
  return { set, plain, art, key };
}

function tagInstance(tags, ground, label) {
  const instance = (ground === "art" ? tags.art : tags.plain).createInstance();
  if (tags.key) instance.setProperties({ [tags.key]: label });
  else instance.findOne((n) => n.type === "TEXT").characters = label;
  return instance;
}

function makeMoreButton(parent, x, y) {
  const c = figma.createComponent();
  c.name = "Control/More";
  c.description = "Header settings button: control frost, 44 pt target. FrostedButtonStyle.";
  parent.appendChild(c);
  c.resize(44, 44);
  c.x = x;
  c.y = y;
  c.cornerRadius = 22;
  frost(c, "control");
  for (let i = 0; i < 3; i++) ellipse(c, "dot", 15 + i * 7, 22, 3.6, [solid(HEX.white)]);
  return c;
}

function makeNowButton(parent, x, y) {
  const c = figma.createComponent();
  c.name = "Control/Now";
  c.description = "Returns the study to now with a spring (0.55 s, bounce 0.12).";
  parent.appendChild(c);
  autoLayout(c, "HORIZONTAL", { px: 16, py: 10 });
  c.cornerRadius = 999;
  frost(c, "control");
  text(c, "Now", { size: 15, weight: 500 });
  c.x = x;
  c.y = y;
  return c;
}

function makeDayPager(parent, x, y) {
  const c = figma.createComponent();
  c.name = "Control/DayPager";
  c.description = "Pages days; the chart and list push in from the side the day lives on.";
  parent.appendChild(c);
  autoLayout(c, "HORIZONTAL", { gap: 14, px: 16, py: 10 });
  c.cornerRadius = 999;
  frost(c, "control");
  icon(c, "chevronLeft");
  text(c, "Mon, Nov 16", { size: 14, weight: 450 });
  icon(c, "chevronRight");
  c.x = x;
  c.y = y;
  return c;
}

function makeTideCard(parent, x, y, tags) {
  const c = figma.createComponent();
  c.name = "TideCard";
  c.description = "The one lit surface: hero frost with a lift. Answers 'what's next' first.";
  parent.appendChild(c);
  autoLayout(c, "VERTICAL", { gap: 6, px: 22, py: 20, crossAlign: "MIN", fixedCross: true });
  c.resize(362, 100);
  c.counterAxisSizingMode = "FIXED";
  c.primaryAxisSizingMode = "AUTO";
  c.cornerRadius = 30;
  frost(c, "hero");

  const top = frame(c, "top", 0, 0, 10, 10, { clip: false });
  autoLayout(top, "HORIZONTAL", { mainAlign: "SPACE_BETWEEN" });
  top.layoutSizingHorizontal = "FILL";
  const trend = frame(top, "trend", 0, 0, 10, 10, { clip: false });
  autoLayout(trend, "HORIZONTAL", { gap: 6 });
  icon(trend, "arrowUpRight", HEX.white, 1.5);
  text(trend, "Rising tide", { size: 14, weight: 450 });
  top.appendChild(tagInstance(tags, "plain", "Predicted · NOAA"));

  text(c, "High at 1:04 PM", { size: 34, weight: 400, tracking: -0.6, name: "headline" });
  text(c, "Next high in 2 hr 44 min · 4.1 ft · PST", { size: 15, weight: 350, opacity: 0.82, name: "detail" });
  c.x = x;
  c.y = y;
  return c;
}

function eventRowVariant(selected) {
  const c = figma.createComponent();
  c.name = `State=${selected ? "selected" : "default"}`;
  autoLayout(c, "HORIZONTAL", { gap: 12, py: 12, fixedMain: true });
  c.resize(362, 48);
  c.primaryAxisSizingMode = "FIXED";
  c.fills = [];
  c.clipsContent = false;
  c.strokes = [solid(HEX.white, 0.14)];
  c.strokeTopWeight = 0;
  c.strokeLeftWeight = 0;
  c.strokeRightWeight = 0;
  c.strokeBottomWeight = 1;
  icon(c, "arrowUp", HEX.white, 1.5, 0.82);
  const title = text(c, "High tide", { size: 18, weight: 400 });
  title.layoutGrow = 1;
  text(c, "1:04 PM", { size: 16, weight: 450 });
  const height = text(c, "4.1 ft", { size: 16, weight: 450, width: 52, align: "RIGHT" });
  height.textAutoResize = "HEIGHT";
  if (selected) {
    const bar = rect(c, "selection", 0, 0, 3, 26, [solid(HEX.coral)], 2);
    bar.layoutPositioning = "ABSOLUTE";
    bar.x = -12;
    bar.y = 11;
  }
  return c;
}

function makeEventRow(parent, x, y) {
  const normal = eventRowVariant(false);
  const selected = eventRowVariant(true);
  parent.appendChild(normal);
  parent.appendChild(selected);
  const set = figma.combineAsVariants([normal, selected], parent);
  set.name = "EventRow";
  set.description = "A row in Highs and lows. Selected rows carry the coral bar; the list is the chart's legend.";
  autoLayout(set, "VERTICAL", { gap: 16, p: 20, crossAlign: "MIN" });
  set.fills = [];
  set.x = x;
  set.y = y;
  return { set, normal, selected };
}

// ── System page ──────────────────────────────────────────────────────────────────────

function sectionTitle(parent, title, note, y) {
  text(parent, title, { size: 28, weight: 400, x: 80, y, tracking: -0.3 });
  if (note) text(parent, note, { size: 15, weight: 350, opacity: 0.82, x: 80, y: y + 42, width: 1200, line: 22 });
}

async function buildSystem(page) {
  const colors = makeVariables();
  const styles = makeTextStyles();
  const root = frame(page, "Little Tide — Design system", 0, 0, 2400, 3000, { fills: [solid(HEX.oceanDeep)] });

  text(root, "Little Tide design system", { size: 56, weight: 300, tracking: -1.2, x: 80, y: 80 });
  text(root, "Tokens are Figma variables with iOS code syntax (Palette.*). Text styles mirror TypeStyle. Components mirror the SwiftUI views, with the same frost, radii and motion values the app ships.", { size: 18, weight: 350, opacity: 0.82, x: 80, y: 160, width: 1100, line: 27 });

  // Colour
  let y = 280;
  sectionTitle(root, "Colour", "Bound to the “Little Tide” variable collection. Coral is the only accent: it marks the moment being looked at.", y);
  y += 110;
  COLOR_TOKENS.forEach((t, i) => {
    const x = 80 + i * 280;
    const chip = rect(root, t.name, x, y, 256, 120, [boundFill(colors[t.key], t.hex, t.alpha)], 18);
    chip.strokes = [solid(HEX.white, 0.16)];
    chip.strokeWeight = 1;
    chip.strokeAlign = "INSIDE";
    text(root, t.code, { size: 16, weight: 500, x, y: y + 136 });
    text(root, t.alpha < 1 ? `#${t.hex} · ${Math.round(t.alpha * 100)} %` : `#${t.hex}`, { size: 14, weight: 450, opacity: 0.82, x, y: y + 160 });
    text(root, t.role, { size: 14, weight: 350, opacity: 0.82, x, y: y + 182, width: 240, line: 20 });
  });

  // Type
  y += 280;
  sectionTitle(root, "Type · Outfit", "One family. Hierarchy comes from size and colour, not weight. The app sets 350 and 450 on Outfit's weight axis; Figma shows the nearest static style.", y);
  y += 110;
  const typeTop = y;
  for (let i = 0; i < TYPE_STYLES.length; i++) {
    const s = TYPE_STYLES[i];
    const column = i < 9 ? 0 : 1;
    if (i === 9) y = typeTop;
    const x = 80 + column * 1140;
    text(root, s.name, { size: 13, weight: 450, opacity: 0.82, x, y: y + 6 });
    text(root, `${s.size} · ${s.weight}${s.tracking ? ` · ${s.tracking}` : ""}`, { size: 13, weight: 450, opacity: 0.6, x: x + 170, y: y + 6 });
    const sample = await styled(root, s.sample, styles[s.name], { x: x + 300, y });
    sample.fills = [boundFill(colors.onArt, HEX.white, 1)];
    y += Math.max(sample.height, 24) + 26;
  }
  y = Math.max(y, typeTop) + 60;

  // Components, over the painted coast so the frost has something to blur
  sectionTitle(root, "Components", "Three surface tiers: one lit hero panel per screen, small controls, and everything else straight on the water.", y);
  y += 110;
  const stage = frame(root, "Component stage", 80, y, 2240, 640, { radius: 32, fills: [gradient([[0, HEX.oceanMid, 1], [1, HEX.oceanDeep, 1]])] });
  // The painted coast at its own resolution behind the glass, so the frost has something to blur.
  rect(stage, "Painted coast", 36, 60, 470, 544, [imagePaint("heroArt") || solid(HEX.oceanMid)], 24);
  const tags = makeProvenanceTag(stage, 60, 92);
  const more = makeMoreButton(stage, 76, 236);
  const now = makeNowButton(stage, 140, 238);
  const pager = makeDayPager(stage, 236, 238);
  const card = makeTideCard(stage, 76, 340, tags);
  const rows = makeEventRow(stage, 600, 60);
  text(stage, "On the painted coast · ProvenanceTag, Control (More, Now, DayPager), TideCard", { size: 13, weight: 450, x: 36, y: 30, opacity: 0.9 });
  text(stage, "EventRow · default / selected", { size: 13, weight: 450, x: 600, y: 30, opacity: 0.9 });

  // Number tokens
  const tx = 1160;
  text(stage, "Numbers (variables)", { size: 13, weight: 450, x: tx, y: 30, opacity: 0.9 });
  const table = frame(stage, "Number tokens", tx, 60, 1020, 540, { radius: 22 });
  frost(table, "sheet");
  setEffects(table, [blur(30)]);
  NUMBER_TOKENS.forEach((t, i) => {
    const ry = 22 + i * 38;
    text(table, t.name, { size: 15, weight: 450, x: 28, y: ry });
    text(table, String(t.value), { size: 15, weight: 450, x: 330, y: ry });
    text(table, t.code, { size: 15, weight: 350, x: 460, y: ry, opacity: 0.82 });
  });

  root.resize(2400, y + 640 + 100);
  return { colors, styles, tags, more, now, pager, card, rows };
}

// ── Board page ───────────────────────────────────────────────────────────────────────

const PAD = 64;

function tile(board, name, x, y, w, h, fills) {
  return frame(board, name, x, y, w, h, { radius: 28, fills });
}

function tileLabel(t, label, dark) {
  return text(t, label, { size: 16, weight: 450, x: 32, y: 28, color: dark ? HEX.inkSoft : HEX.white, opacity: dark ? 1 : 0.82 });
}

function introTile(board) {
  const t = tile(board, "Intro", PAD, PAD, 740, 760, [imagePaint("heroArt") || solid(HEX.oceanMid)]);
  rect(t, "scrim", 0, 0, 740, 760, [gradient([[0.25, HEX.oceanDeep, 0], [0.62, HEX.oceanDeep, 0.78], [1, HEX.oceanDeep, 0.96]])]);
  const iconPaint = imagePaint("icon");
  if (iconPaint) {
    const app = rect(t, "App icon", 40, 40, 76, 76, [iconPaint], 18);
    app.strokes = [solid(HEX.white, 0.3)];
    app.strokeWeight = 1;
  }
  text(t, "Little Tide", { size: 76, weight: 300, tracking: -2.2, x: 40, y: 470 });
  text(t, "A painted window into the tide at your coast.", { size: 26, weight: 350, x: 40, y: 566, width: 640, line: 34 });
  text(t, "Predicted highs and lows from NOAA for 3,228 US stations, drawn as an aerial coast that fills and drains with the forecast. On the Home Screen, the Lock Screen, and in a day you can scrub with a finger.", { size: 16, weight: 350, opacity: 0.82, x: 40, y: 616, width: 620, line: 24 });
  text(t, "iOS 17+ · SwiftUI · Metal · WidgetKit · NOAA CO-OPS", { size: 14, weight: 450, opacity: 0.82, x: 40, y: 708 });
}

function phone(parent, key, x, y, h) {
  const w = Math.round(h * 1320 / 2868);
  const p = rect(parent, key, x, y, w, h, [imagePaint(key) || solid(HEX.oceanMid)], Math.round(h * 0.075));
  p.strokes = [solid(HEX.white, 0.16)];
  p.strokeWeight = 1;
  p.strokeAlign = "OUTSIDE";
  return w;
}

function screensTile(board) {
  const x0 = PAD + 740 + 24;
  const t = tile(board, "Screens", x0, PAD, 2400 - PAD - x0, 760, [gradient([[0, HEX.oceanMid, 1], [1, HEX.oceanDeep, 1]])]);
  tileLabel(t, "Screens");
  const shots = [
    ["homeCurve", "The next tide, first", "One lit card answers the question you opened the app for."],
    ["scrubbed", "Scrub, then snap", "Within 10 pt of a high or low, the marker lands on NOAA's exact event."],
    ["hilo", "Only what NOAA publishes", "Where NOAA gives only highs and lows, the chart draws stems, not an invented curve."],
    ["search", "Places, not station IDs", "A drawn wave or two stems says what each coast offers."],
  ];
  const h = 560;
  const w = Math.round(h * 1320 / 2868);
  const gap = (t.width - 64 - shots.length * w) / (shots.length - 1);
  shots.forEach(([key, title, body], i) => {
    const x = 32 + i * (w + gap);
    phone(t, key, x, 72, h);
    text(t, title, { size: 17, weight: 500, x, y: 652 });
    text(t, body, { size: 14, weight: 350, opacity: 0.82, x, y: 678, width: w + 30, line: 20 });
  });
}

function catmullRom(points) {
  let d = `M ${points[0][0].toFixed(2)} ${points[0][1].toFixed(2)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)], p1 = points[i], p2 = points[i + 1], p3 = points[Math.min(points.length - 1, i + 2)];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C ${c1[0].toFixed(2)} ${c1[1].toFixed(2)} ${c2[0].toFixed(2)} ${c2[1].toFixed(2)} ${p2[0].toFixed(2)} ${p2[1].toFixed(2)}`;
  }
  return d;
}

function studyTile(board, tags, y0) {
  const t = tile(board, "Tide study", PAD, y0, 1100, 520, [gradient([[0, HEX.oceanMid, 1], [1, HEX.oceanDeep, 1]])]);
  tileLabel(t, "Tide study · Santa Monica · Mon, Nov 16");
  const source = tagInstance(tags, "plain", "NOAA 15-minute predictions, station 9410840");
  t.appendChild(source);
  source.x = 1100 - 32 - source.width;
  source.y = 30;

  const X0 = 40, W = 1020, Y0 = 150, H = 240;
  const feet = DATA.tide.curve.map((p) => p[1]);
  const lo = Math.min.apply(null, feet) - 0.3, hi = Math.max.apply(null, feet) + 0.3;
  const px = (m) => X0 + (m / 1440) * W;
  const py = (f) => Y0 + ((hi - f) / (hi - lo)) * H;
  const pts = DATA.tide.curve.map((p) => [px(p[0]), py(p[1])]);
  const line = catmullRom(pts);

  for (let h = 0; h <= 24; h += 6) vector(t, "grid", `M ${px(h * 60)} ${Y0 - 10} L ${px(h * 60)} ${Y0 + H}`, { stroke: solid(HEX.white, 0.08), weight: 1, cap: "NONE" });
  const area = vector(t, "water", `${line} L ${X0 + W} ${Y0 + H} L ${X0} ${Y0 + H} Z`, { closed: true, fill: imagePaint("chartFill") || solid(HEX.seafoam, 0.6) });
  area.opacity = 0.95;
  vector(t, "curve", line, { stroke: solid(HEX.white, 0.9), weight: 2 });

  ["12 AM", "6 AM", "12 PM", "6 PM"].forEach((label, i) => text(t, label, { size: 11, weight: 500, opacity: 0.82, x: px(i * 360), y: Y0 + H + 12 }));

  const nowMinutes = 10 * 60 + 20;
  vector(t, "now", `M ${px(nowMinutes)} ${Y0 - 10} L ${px(nowMinutes)} ${Y0 + H}`, { stroke: solid(HEX.white, 0.6), weight: 1, dash: [3, 4], cap: "NONE" });
  for (const e of DATA.tide.events) ellipse(t, `${e.type === "H" ? "High" : "Low"} ${e.label}`, px(e.minutes), py(e.feet), 11, [solid(HEX.oceanDeep)], solid(HEX.white), 2);

  const selected = DATA.tide.events[DATA.tide.events.length - 1];
  vector(t, "selection", `M ${px(selected.minutes)} ${Y0 - 10} L ${px(selected.minutes)} ${Y0 + H}`, { stroke: solid(HEX.coral), weight: 1.5, cap: "NONE" });
  ellipse(t, "marker", px(selected.minutes), py(selected.feet), 16, [solid(HEX.coral)], solid(HEX.white, 0.9), 2);

  // Readout: the moment being looked at
  const readout = frame(t, "readout", X0, 82, W, 28, { clip: false });
  autoLayout(readout, "HORIZONTAL", { gap: 12, fixedMain: true });
  readout.resize(W, 28);
  text(readout, "Mon, Nov 16", { size: 15, weight: 450, color: HEX.coral });
  text(readout, selected.label, { size: 20, weight: 500 });
  const kind = text(readout, selected.type === "H" ? "High tide" : "Low tide", { size: 15, weight: 450, opacity: 0.82 });
  kind.layoutGrow = 1;
  text(readout, `${selected.feet} ft`, { size: 20, weight: 500 });

  // Legend
  const legend = frame(t, "legend", X0, Y0 + H + 52, 10, 10, { clip: false });
  autoLayout(legend, "HORIZONTAL", { gap: 28 });
  const item = (draw, label) => {
    const it = frame(legend, label, 0, 0, 10, 10, { clip: false });
    autoLayout(it, "HORIZONTAL", { gap: 8 });
    draw(it);
    text(it, label, { size: 14, weight: 350, opacity: 0.82 });
  };
  item((p) => { const g = frame(p, "ring", 0, 0, 12, 12, { clip: false }); ellipse(g, "ring", 6, 6, 11, [solid(HEX.oceanDeep)], solid(HEX.white), 2); }, "NOAA's published highs and lows");
  item((p) => { const g = frame(p, "dash", 0, 0, 2, 14, { clip: false }); vector(g, "dash", "M 1 0 L 1 14", { stroke: solid(HEX.white, 0.6), weight: 1, dash: [3, 3], cap: "NONE" }); }, "Now, 10:20 AM");
  item((p) => { const g = frame(p, "dot", 0, 0, 12, 12, { clip: false }); ellipse(g, "dot", 6, 6, 12, [solid(HEX.coral)]); }, "The moment you're looking at");
  item(() => {}, "No numbers on the chart: the list below it is the legend");
}

function colourTile(board, y0) {
  const x0 = PAD + 1100 + 24;
  const t = tile(board, "Colour", x0, y0, 548, 520, [solid(HEX.paper)]);
  tileLabel(t, "Colour", true);
  const rows = COLOR_TOKENS.filter((c) => c.key !== "sheetRow");
  rows.forEach((c, i) => {
    const y = 70 + i * 64;
    const chip = rect(t, c.name, 32, y, 44, 44, [solid(c.hex, c.alpha)], 14);
    chip.strokes = [solid(HEX.ink, 0.14)];
    chip.strokeWeight = 1;
    chip.strokeAlign = "INSIDE";
    if (c.hex === HEX.white) chip.fills = [solid(HEX.oceanDeep), solid(c.hex, c.alpha)];
    text(t, c.code.replace("Palette.", ""), { size: 17, weight: 500, color: HEX.ink, x: 92, y: y + 1 });
    text(t, c.alpha < 1 ? `#${c.hex} · ${Math.round(c.alpha * 100)} %` : `#${c.hex}`, { size: 14, weight: 450, color: HEX.inkSoft, x: 92, y: y + 24 });
    text(t, c.role, { size: 14, weight: 350, color: HEX.inkSoft, x: 262, y: y + 12, width: 254 });
  });
}

function typeTile(board, styles, y0) {
  const x0 = PAD + 1100 + 24 + 548 + 24;
  const t = tile(board, "Type", x0, y0, 2400 - PAD - x0, 520, [solid(HEX.oceanDeep)]);
  tileLabel(t, "Type · Outfit");
  const picks = ["heroLocation", "heroTideTime", "sectionHeading", "body", "metadata"];
  let y = 80;
  return (async () => {
    for (const name of picks) {
      const s = TYPE_STYLES.find((x) => x.name === name);
      const sample = await styled(t, s.sample, styles[name], { x: 32, y });
      text(t, `${s.size} · ${s.weight}`, { size: 12, weight: 450, opacity: 0.6, x: t.width - 32 - 70, y: y + sample.height - 18, width: 70, align: "RIGHT" });
      y += sample.height + 22;
    }
    text(t, "One family. Hierarchy from size and colour, not weight.", { size: 14, weight: 350, opacity: 0.82, x: 32, y: 462, width: t.width - 64 });
  })();
}

function surfacesTile(board, sys, y0) {
  const t = tile(board, "Surfaces", PAD, y0, 740, 560, [imagePaint("scene_soCal") || solid(HEX.oceanMid)]);
  rect(t, "scrim", 0, 0, 740, 560, [gradient([[0, HEX.oceanDeep, 0.12], [0.5, HEX.oceanDeep, 0.35], [0.6, HEX.oceanDeep, 0.86], [1, HEX.oceanDeep, 0.94]], true)]);
  tileLabel(t, "Surfaces · one lit panel per screen");

  const card = sys.card.createInstance();
  t.appendChild(card);
  card.x = 32;
  card.y = 96;
  const more = sys.more.createInstance();
  t.appendChild(more);
  more.x = 32;
  more.y = 318;
  const now = sys.now.createInstance();
  t.appendChild(now);
  now.x = 92;
  now.y = 320;
  const plain = frame(t, "On the water", 32, 412, 10, 10, { clip: false });
  autoLayout(plain, "HORIZONTAL", { gap: 8 });
  text(plain, "The tide today", { size: 17, weight: 450 });
  icon(plain, "chevronDown", HEX.white, 1.6);
  const row = sys.rows.normal.createInstance();
  t.appendChild(row);
  row.x = 32;
  row.y = 448;

  const notes = [
    [118, "1  Hero", "The tide right now. Brighter top edge, a lift off the water. Veil 0.38."],
    [318, "2  Control", "Round and capsule buttons. Veil 0.36, no lift."],
    [430, "3  No surface", "Everything else sits straight on the painted water."],
  ];
  for (const [y, title, body] of notes) {
    text(t, title, { size: 16, weight: 500, x: 430, y });
    text(t, body, { size: 14, weight: 350, opacity: 0.9, x: 430, y: y + 24, width: 270, line: 20 });
  }
}

function motionTile(board, y0) {
  const x0 = PAD + 740 + 24;
  const t = tile(board, "Motion", x0, y0, 740, 560, [solid(HEX.oceanDeep)]);
  tileLabel(t, "Motion · every move explains a change");

  // The arrival curve: timingCurve(0.2, 0, 0.1, 1) over 1.6 s.
  const bx = 32, by = 84, bs = 180;
  const box = rect(t, "curve box", bx, by, bs, bs, [solid(HEX.white, 0.04)], 16);
  box.strokes = [solid(HEX.white, 0.12)];
  box.strokeWeight = 1;
  const P = (u, v) => `${(bx + 20 + u * (bs - 40)).toFixed(1)} ${(by + bs - 20 - v * (bs - 40)).toFixed(1)}`;
  vector(t, "ease", `M ${P(0, 0)} C ${P(0.2, 0)} ${P(0.1, 1)} ${P(1, 1)}`, { stroke: solid(HEX.coral), weight: 2.5 });
  text(t, "Tide arrival", { size: 15, weight: 500, x: bx, y: by + bs + 14 });
  text(t, "1.6 s · cubic(0.2, 0, 0.1, 1)\nafter a 180 ms dry-beach beat", { size: 13, weight: 350, opacity: 0.82, x: bx, y: by + bs + 36, line: 19 });

  const rows = [
    ["Open a coast", "The tide rolls in from a dry beach", "1.6 s"],
    ["Near a high or low", "Snaps on, one soft haptic", "10 pt"],
    ["Tap a high or low", "Marker glides along the curve", "0.45 s"],
    ["Now", "Springs back to the present", "0.55 s"],
    ["Change day", "Pushes in from the day's side", "0.4 s"],
    ["Press", "Dips to 0.98 and fades", "0.15 s"],
  ];
  const rx = 248, rw = 740 - rx - 32;
  rows.forEach(([moment, motion, value], i) => {
    const y = 84 + i * 62;
    text(t, moment, { size: 16, weight: 450, x: rx, y });
    text(t, motion, { size: 14, weight: 350, opacity: 0.82, x: rx, y: y + 23 });
    text(t, value, { size: 16, weight: 450, color: HEX.seafoam, x: rx + rw - 70, y, width: 70, align: "RIGHT" });
    if (i < rows.length - 1) vector(t, "rule", `M ${rx} ${y + 52} L ${rx + rw} ${y + 52}`, { stroke: solid(HEX.white, 0.1), weight: 1, cap: "NONE" });
  });
  text(t, "Reduce Motion: each one becomes a fade or a cut. Snapping stays; it's about precision.", { size: 14, weight: 350, opacity: 0.82, x: 32, y: 500, width: 676 });
}

function coastsTile(board, y0) {
  const x0 = PAD + 740 + 24 + 740 + 24;
  const t = tile(board, "Painted coasts", x0, y0, 2400 - PAD - x0, 560, [solid(HEX.paper)]);
  tileLabel(t, "Six painted coasts, generated in code", true);
  text(t, "Representative, never maps. ArtForge paints land, water and a height field; one Metal shader fills them to the predicted level.", { size: 14, weight: 350, color: HEX.inkSoft, x: 32, y: 54, width: t.width - 64, line: 20 });
  const scenes = [
    ["eastCoast", "Atlantic", "Dunes and sandbars"],
    ["norCal", "Northern Pacific", "Rocky cove, kelp"],
    ["soCal", "Southern California", "Warm sand, reefs"],
    ["hawaii", "Hawaii", "Lava and reef"],
    ["gulf", "Gulf & Caribbean", "White sand, emerald water"],
    ["alaska", "Alaska", "Gravel under spruce"],
  ];
  const cw = (t.width - 64 - 16) / 2, ch = 128;
  scenes.forEach(([key, name, note], i) => {
    const x = 32 + (i % 2) * (cw + 16);
    const y = 116 + Math.floor(i / 2) * (ch + 14);
    const cell = frame(t, name, x, y, cw, ch, { radius: 18, fills: [imagePaint(`scene_${key}`) || solid(HEX.oceanMid)] });
    rect(cell, "scrim", 0, 0, cw, ch, [gradient([[0.45, HEX.oceanDeep, 0], [1, HEX.oceanDeep, 0.75]])]);
    text(cell, name, { size: 15, weight: 500, x: 14, y: ch - 44 });
    text(cell, note, { size: 12, weight: 450, opacity: 0.9, x: 14, y: ch - 24 });
  });
}

function widgetsTile(board, y0) {
  const t = tile(board, "Widgets", PAD, y0, 740, 460, [gradient([[0, HEX.oceanMid, 1], [1, HEX.oceanDeep, 1]])]);
  tileLabel(t, "Home Screen and Lock Screen");
  const h = 360;
  let x = 32;
  const guide = imagePaint("widgetGuide");
  if (guide) {
    const w = Math.round(h * 1320 / 1900);
    const r = rect(t, "Widget guide", x, 72, w, h, [guide], 22);
    r.strokes = [solid(HEX.white, 0.14)];
    r.strokeWeight = 1;
    x += w + 20;
  }
  const home = imagePaint("homeScreen");
  if (home) {
    const w = Math.round(h * 460 / 1000);
    const r = rect(t, "Live Home Screen", x, 72, w, h, [home], 26);
    r.strokes = [solid(HEX.white, 0.14)];
    r.strokeWeight = 1;
    x += w + 28;
  }
  text(t, "Same art, same voice", { size: 17, weight: 500, x, y: 80 });
  text(t, "Small, medium and Lock Screen widgets crop the coast's own painting and keep the coral now-marker on a tiny curve.", { size: 14, weight: 350, opacity: 0.82, x, y: 108, width: 740 - x - 32, line: 21 });
  text(t, "Right: a live Home Screen on the QA simulator.", { size: 13, weight: 350, opacity: 0.6, x, y: 400, width: 740 - x - 32 });
}

function numbersTile(board, y0) {
  const x0 = PAD + 740 + 24;
  const t = tile(board, "Numbers", x0, y0, 740, 460, [solid(HEX.paper)]);
  tileLabel(t, "By the numbers", true);
  const stats = [
    ["3,228", "NOAA stations, bundled offline"],
    ["6", "painted coasts, one shader"],
    ["0", "accounts, location requests or trackers"],
    ["4.5:1", "minimum contrast, measured on rendered pixels"],
    ["93", "package tests, plus UI journeys on three iPhones"],
    ["15", "featured coasts, in coastline order"],
  ];
  const cw = (740 - 64) / 2;
  stats.forEach(([n, label], i) => {
    const x = 32 + (i % 2) * cw;
    const y = 76 + Math.floor(i / 2) * 124;
    text(t, n, { size: 52, weight: 300, tracking: -1.4, color: HEX.ink, x, y });
    text(t, label, { size: 14, weight: 350, color: HEX.inkSoft, x, y: y + 66, width: cw - 24, line: 20 });
  });
}

function rulesTile(board, sys, y0) {
  const x0 = PAD + 740 + 24 + 740 + 24;
  const t = tile(board, "Rules", x0, y0, 2400 - PAD - x0, 460, [solid(HEX.oceanDeep)]);
  tileLabel(t, "Rules the interface keeps");
  const rules = [
    ["One lit surface", "Only the tide right now gets a panel."],
    ["One accent", "Coral marks the moment you're looking at. Nothing else is coral."],
    ["One home per fact", "Times live in the list; the chart draws shape."],
    ["Honest by default", "Every claim that isn't a NOAA number says so, in one quiet voice:"],
  ];
  rules.forEach(([title, body], i) => {
    const y = 76 + i * 70;
    text(t, title, { size: 18, weight: 450, x: 32, y });
    text(t, body, { size: 14, weight: 350, opacity: 0.82, x: 32, y: y + 26, width: t.width - 64 });
  });
  const row = frame(t, "Provenance", 32, 380, 10, 10, { clip: false });
  autoLayout(row, "HORIZONTAL", { gap: 20 });
  for (const label of ["Predicted · NOAA", "Illustrative waterline", "Original illustration"]) row.appendChild(tagInstance(sys.tags, "art", label));
}

async function buildBoard(page, sys) {
  const board = frame(page, "Little Tide — Overview", 0, 0, 2400, 2500, { fills: [solid(HEX.boardGround)] });
  introTile(board);
  screensTile(board);
  const rowB = PAD + 760 + 24;
  studyTile(board, sys.tags, rowB);
  colourTile(board, rowB);
  await typeTile(board, sys.styles, rowB);
  const rowC = rowB + 520 + 24;
  surfacesTile(board, sys, rowC);
  motionTile(board, rowC);
  coastsTile(board, rowC);
  const rowD = rowC + 560 + 24;
  widgetsTile(board, rowD);
  numbersTile(board, rowD);
  rulesTile(board, sys, rowD);
  board.resize(2400, rowD + 460 + PAD);
  return board;
}

// ── Run ──────────────────────────────────────────────────────────────────────────────

async function main() {
  if (!DATA) throw new Error("Run build.py first: the board's images and NOAA data are inlined there.");
  await loadFonts();
  // dynamic-page documents load pages lazily; makePage reads every page's children.
  await figma.loadAllPagesAsync();
  await cleanUp();
  const systemPage = await makePage(SYSTEM_PAGE);
  const sys = await buildSystem(systemPage);
  const boardPage = await makePage(BOARD_PAGE);
  const board = await buildBoard(boardPage, sys);
  const casePage = await makePage(CASE_PAGE);
  await buildCaseStudy(casePage);
  // Keep the board first in the page list, then the case study and the system.
  figma.root.insertChild(0, boardPage);
  figma.root.insertChild(1, casePage);
  figma.root.insertChild(2, systemPage);
  await figma.setCurrentPageAsync(boardPage);
  figma.viewport.scrollAndZoomIntoView([board]);
  figma.closePlugin("Built the Little Tide board and design system.");
}

main().catch((error) => {
  console.error(error);
  figma.closePlugin(`Little Tide board failed: ${error && error.message ? error.message : error}`);
});
