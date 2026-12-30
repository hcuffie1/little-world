# Viewfinder-first styling preview

Branch: `design/viewfinder-first`.

Try the published snapshot: https://hcuffie1.github.io/previews/little-world/

The production app at https://hcuffie1.github.io/little-world/ remains unchanged.

## Changes

- Compact editorial header, cream and forest-green palette, larger comparison viewport.
- Camera and photo actions first, segmented comparison controls and separate utility actions.
- Age controls below the viewfinder; birth-date form follows the slider and presets.
- Stronger text contrast, 44px controls, responsive phone and desktop layouts.
- Existing local sample illustration retained; the photograph in the design mockup was a visual placeholder.
- Vision model, media handling, CSP and local-only processing unchanged.

## Try locally

```sh
git switch design/viewfinder-first
npm run check
npm test
npm start
```

Open http://localhost:8080. Use the HTTPS snapshot for phone camera testing.
The preview snapshot is hosted under a separate path in the portfolio repository; it is not automatically updated when this branch changes. Its files are copied from this branch's dist directory. GitHub Pages serves the same origin for both sites, so optional saved profiles share browser storage. Avoid saving personal dates in a shared browser.

Validation: 27 existing tests and JavaScript syntax checks pass. Physical-phone camera testing remains manual. The preview is not a new scientifically validated vision model.
