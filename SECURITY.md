# Security and privacy

Little World is a static, local-processing web app. It has no accounts, server API,
analytics, runtime packages, or image upload endpoint. Security review reduces
risk; it cannot guarantee that an application or browser has no vulnerabilities.

## Boundaries and controls

- Camera access requires a user action, a secure context, and a top-level page.
  Stop, source changes, page hiding, and leaving invalidate pending operations.
  Late camera results have every track stopped. Camera use never resumes automatically.
- Photos are read locally. Only JPEG and PNG headers are accepted, with a 12 MiB
  byte cap, 16 million pixel cap, and 8192 pixel maximum side checked before image
  decoding. Browser-decoded dimensions are checked again. A downscaled canvas
  of at most 1920 pixels per side replaces the decoded image. Blob URLs are revoked
  on success, failure, cancellation, or timeout. Clear photo and pagehide clear
  retained photo canvases. Memory reclamation timing is controlled by the browser.
- Profile saving is opt-in. Only birth date, gestational weeks/days, and the
  correction flag are serialized. Stored data has strict types and a size cap.
  Forget removes the key and clears the form; storage failures are disclosed.
- All text rendering uses textContent. No URL input, HTML injection API,
  service worker, cross-window messaging, dynamic code evaluation, or external
  runtime scripts are used. CSP blocks connections, inline scripts, workers,
  plugins, forms and base URL changes. CSS properties are changed through the DOM.
- CI runs without repository write permissions. Actions are pinned to full
  commit hashes; checkout credentials are not persisted. Tests execute with
  isolated networking, read-only input, an empty environment and resource limits.
  Deployment is manual and main-only. Its separate job receives deployment
  permissions and never checks out or executes app code.

## Hosting is part of the boundary

Prefer a dedicated origin that hosts only this application. Browser storage and
script trust are origin-wide, not isolated by repository paths. Other apps on
hcuffie1.github.io share an origin and can access the same localStorage.
Do not save a profile on a shared device or an origin hosting untrusted apps.
Hosting providers still see ordinary page requests and may keep access logs.

The supplied dist/_headers is for static hosts that support that format, including
Cloudflare Pages. It adds framing, MIME and permission restrictions. GitHub Pages
DOES NOT apply this file or support custom response headers. The meta CSP remains
useful on GitHub Pages, but cannot enforce frame-ancestors. The app additionally
refuses camera access in frames; this is not equivalent to response-header protection.
Verify actual HTTPS response headers after deployment; committed configuration
alone is not proof. Do not bypass TLS/certificate warnings.

## Review scope and remaining limits

The focused review covered camera cancellation, photo loading, profile persistence,
DOM/network sinks and the two deployment/check workflows. It used Cloudflare's
security-audit guidance, not its full multi-agent audit pipeline. No remote
exploit, account takeover or cross-user data leak was established. The stale
camera lifecycle was a privacy bug. Image caps and CSP are defense in depth,
not evidence that the old app was remotely exploitable.

JPEG/PNG parsing only inspects headers, not complete file validity. The browser
remains responsible for decoding; file limits do not guarantee protection against
browser decoder vulnerabilities or every memory-pressure case. HEIC, animated GIF,
SVG and WebP are deliberately unsupported. Export a smaller JPEG/PNG first.

Physical iPhone/Android camera behavior, real browser CSP enforcement, deployed
headers, account MFA, branch protection and environment protection still require
verification. Automated DOM tests use mocks and do not establish these properties.
Scientific accuracy is separate and remains limited as described in dist/MODEL.md.

## Future changes

Review any change to media.js, app.js, index.html, profile storage, or workflows
for these invariants. Keep tests as required checks before merging contributions.
Review action updates instead of replacing immutable pins with floating tags.
Revisit the threat model before adding accounts, uploads, analytics or a backend.

## Reporting

Do not post private photos, birth dates, credentials or exploit details in a public
issue. Use GitHub private vulnerability reporting if enabled on this repository;
otherwise use a public issue only to request a private contact channel.
