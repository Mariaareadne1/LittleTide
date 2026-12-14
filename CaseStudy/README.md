# LittleTide case study

The portfolio case study, in two linked versions that share one copy:

- **Web:** mariashowalter.com/work/littletide/. The page lives in the site's repository
  (`work/littletide/index.html`, with `src/pages/littletide.ts`, `src/ui/littletide-page.css`
  and media in `public/media/littletide/`). It is built from the site's design system, the
  same parts as its /system/ case study: one face (Mona Sans), ink on white paper, no accent
  colour, numbered chapters, pictures with 4px corners and a hairline edge.
- **Figma:** the "Little Tide — Case study" page, built by `Tools/FigmaBoard`, which reads
  its copy and pictures from the site's page (`Tools/FigmaBoard/case_study.py`). Edit the
  HTML in the site's repository, then run

      python3 Tools/FigmaBoard/build.py --site <checkout of the site>

  and the plugin again (Figma → Main menu → Plugins → Development → Little Tide Board).

Screens are the app on the iPhone 17 Pro Max simulator with the `-LTDemo curve` fixture
(NOAA's recorded predictions for Santa Monica, Nov 16 2026). The three clips were
recorded with `xcrun simctl io … recordVideo` and encoded to 600 px H.264.
