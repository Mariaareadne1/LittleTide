# Little Tide case study

The portfolio case study, in two linked versions that share one copy:

- **Web:** `site/work/littletide/index.html`, with media in `site/work/media/littletide/`.
  It follows the case-study pattern on mariashowalter.com (`work/case-study.css`), so it
  publishes by copying both folders into the site's `work/` folder as they are.
- **Figma:** the "Little Tide — Case study" page, built by `Tools/FigmaBoard`, which reads
  its copy from the web page (`Tools/FigmaBoard/case_study.py`). Edit the HTML, then run
  `python3 Tools/FigmaBoard/build.py` and the plugin again.

Screens are the app on the iPhone 17 Pro Max simulator with the `-LTDemo curve` fixture
(NOAA's recorded predictions for Santa Monica, Nov 16 2026). The three films were
recorded with `xcrun simctl io … recordVideo` and encoded to 600 px H.264 at 1.4 Mbps.

To preview locally, serve a copy of the site with these two folders added to `work/`.
