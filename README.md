# Little World

A mobile-first web experiment that lets parents explore an **illustrative approximation** of infant visual development through their camera or a photo.

As a new dad, I wanted to combine my interest in encouraging new parental perspectives with transparent model assumptions and privacy-conscious browser engineering.

**This is not a clinically validated simulation or a vision test.** The age-dependent effects are designer-selected heuristics. See [the model documentation](dist/MODEL.md) for every formula, evidence source, and limitation.

## Features

- Live camera with front/back switching and explicit stop controls.
- Bounded JPEG/PNG photo input, Clear photo, and a built-in sample scene; images remain in browser memory.
- Age exploration from birth to 52 weeks, with corrected-age support.
- Optional birth-date profile stored only in local browser storage, with a forget control.
- Draggable original/simulation comparison, baby-only and original-only modes.
- Expanded viewport for phone use, without depending on mobile fullscreen API support.
- No runtime packages, analytics, API keys, external fonts, or external image assets.
- Automated model and age-calculation tests, plus GitHub Actions checks.

## Run locally

Requires Node.js 22+ for checks/tests and Python 3 for the optional local server. No package installation is needed.

```sh
npm run check
npm test
npm start
```

Open `http://localhost:8080`. Camera access requires a secure context: HTTPS or localhost. A phone opening your laptop's plain HTTP LAN address generally cannot use the live camera. Use a trusted HTTPS deployment to test on a phone. Never bypass a certificate warning.

## How it works

1. `getUserMedia` supplies camera frames after explicit permission, or an image is decoded locally.
2. Canvas draws the image with cover cropping; the front-facing camera is mirrored.
3. A second canvas receives CSS blur, saturation, and contrast filters computed by the pure model module.
4. A clipped overlay supplies the comparison divider, without exporting or transmitting frames.
5. Profile age is computed from calendar dates; corrected age subtracts time before 40 weeks' gestation.

CSS filters are used rather than `CanvasRenderingContext2D.filter` to avoid relying on that canvas API's browser support. The expanded view is a CSS viewport layout, not native OS fullscreen.

## Project layout

```text
dist/                 Deployable static site, served without a build
  index.html          Accessible controls and science explanation
  style.css           Responsive presentation and expanded mode
  app.js              Camera, rendering, and interface integration
  model.js            Pure age arithmetic, filter curves, profile helpers
  media.js            Media cancellation and pre-decode size checks
  _headers            Additional policy for compatible static hosts
  MODEL.md            Scientific boundaries and exact formulas
test/                Model, media lifecycle, profile and policy regression tests
.github/workflows/    Checks and manually triggered Pages publication
```

## Privacy

The application does not upload, record, or persist images. Camera tracks stop when the page is hidden, left, or explicitly stopped. A profile is saved only when requested, using `little-world.profile.v1` in localStorage. It contains birth date, gestational age, and correction preference, with no name. Browser storage can be unavailable or cleared, and profiles do not sync between devices. Hosting providers may retain ordinary request logs. External science links open the source sites only when selected.

See [SECURITY.md](SECURITY.md) for controls, hosting requirements, supported photo formats and review limits. JPEG/PNG imports are limited to 12 MiB and 16 megapixels. Profile storage is shared with other pages on the same origin; prefer a dedicated app origin.

## Validation

`npm test` covers calendar boundaries, leap years and DST transitions, future/invalid dates, prematurity calculations, input bounds, monotonic filter behavior, viewport scaling, corrupted profiles, and blocked storage. These tests check code correctness, not biological accuracy.

See [QA.md](QA.md) for manual checks and remaining device-verification limits.

## Live demo and source

- [Try Little World](https://hcuffie1.github.io/little-world/)
- [Portfolio project](https://hcuffie1.github.io/#little-world-project)
- [Source repository](https://github.com/hcuffie1/little-world)

The public demo is deployed with GitHub Pages using **GitHub Actions** as the source. To publish an update, run **Deploy GitHub Pages** from the Actions tab. The main-only workflow runs isolated tests before deploying only `dist/` from a separate job. GitHub Pages ignores `dist/_headers`; for stronger response-header controls, use a dedicated origin on a host supporting that file, such as Cloudflare Pages. Verify delivered headers when changing hosts. No Pages deployment runs automatically on push. Check the deployment result before sharing an update.

A prior ChatGPT-hosted prototype is private; it is not used as the public portfolio demo.

## Roadmap

- Physical-device validation across iOS Safari and Android Chrome.
- Better image fitting controls and performance measurements on older phones.
- Specialist review before considering any stronger claims about visual development.

## License

MIT. See [LICENSE](LICENSE). Medical and scientific limitations remain described in the model documentation.
