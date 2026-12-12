# Typography

## Face actually used
| Role | Face | Source | Licence | Shipped |
|---|---|---|---|---|
| Everything: wordmark, place names, tide times, headings, labels, data, sheets, navigation titles, widgets | **Outfit** (variable, weight 100–900) | The Outfit Project Authors, via `github.com/google/fonts/ofl/outfit`, downloaded 2026-12-12 (`Outfit[wght].ttf`, 110,884 bytes, sha256 `fc7287273e66…`) | SIL Open Font License 1.1. Embedding in apps is permitted; the licence text ships as `Fonts/OFL.txt` inside the bundle | Yes, in TideUI's resources, used by the app and the widget |

Chosen on 2026-12-12 to match the owner's frosted-glass references (a round geometric sans
on frosted panels). It replaces Newsreader + SF Pro. Lock Screen accessory faces keep the
system font, as the Lock Screen styles them itself.

**Canela is not used and not bundled.** It is a Commercial Type font and needs a mobile-app
licence; none was provided or sought from unofficial sources.

## System
All text uses `.typeStyle(_:)` with a semantic `TypeStyle`, never ad-hoc `.font()`. Text
without a style (system list labels, footers) gets Outfit from `brandDefaultFont()`, and
navigation titles from `BrandAppearance`.

| Style | Weight | Size at Large | Notes |
|---|---|---|---|
| brand | 450 | 24 | wordmark; growth capped at xxxLarge |
| heroLocation | 350 | 40 | tracking −0.8; up to 4 lines |
| heroTideTime | 400 | 34 | tabular figures |
| sectionHeading | 450 | 22 | e.g. "The tide today" |
| eventTitle | 400 | 18 | "High tide" / "Low tide" |
| widgetHeroSmall / Medium / widgetPlace | 450 / 450 / 500 | 27 / 28 / 15 | fixed widget sizes |
| body / bodyEmphasis | 350 / 500 | 15 | |
| data | 450 | 16 | tabular |
| label / regionLabel | 450 | 14 | sentence case |
| metadata | 400 | 13 | tabular |
| chartLabel | 500 | 11 | tabular |

How it works:
- `BrandFont` builds each style through CoreText with an explicit weight on the `wght`
  axis and, where needed, the tabular-figures feature. `UIFontMetrics.scaledFont` then makes
  it follow Dynamic Type for the style's text style.
- `FontRegistry` registers the font in each process, app and widget extension alike.
- `TypographyTests` proves the font loads as "Outfit", that the weight axis applies, and
  that styles scale.
