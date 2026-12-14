# Validation record

## Completed

- JavaScript syntax checks passed.
- Original 11 model tests passed before hardening. Expanded tests cover cancellation during permission/play, stale failures, hidden-page cancellation, photo cleanup, import limits, strict profile storage, and browser policy. See the Checks workflow for results on the exact revision.
- Desktop Chrome: birth-date entry, explicit save, restoration after reload, and forget control verified through visible UI.
- Desktop Chrome: comparison mode, baby-only mode, expanded view, and exit verified.
- Desktop Chrome: 8 chronological weeks with a 35w4d birth produces approximately 3.6 corrected weeks in the interface.
- Expanded layout visually inspected. No external fonts or image assets are requested by the application source.
- Source package excludes Git history, private hosting metadata, credentials, and user profiles.

## Still requires physical-device testing

The following are verification limits, not claims of passing tests:

- Live rear/front camera, permission denial, and camera release on iOS Safari and Android Chrome.
- JPEG/PNG import on phones, including limit rejection. HEIC is intentionally unsupported; export to JPEG/PNG.
- Portrait/landscape layouts, touch comparison dragging, safe-area insets, and performance on older devices.
- VoiceOver/TalkBack navigation and storage-disabled behavior in actual browsers.
- GitHub Actions passed for the original publication; the hardened revision must pass its own Checks run. Public deployment and actual response headers require separate verification.

## Phone smoke test

1. Open a trusted HTTPS deployment. Do not bypass certificate warnings.
2. Test a sample scene at birth, 8 weeks, and 52 weeks. Compare, baby-only, and original-only modes should differ visibly.
3. Open camera, grant permission, switch lenses, and stop. Confirm the camera indicator turns off.
4. Open camera again and switch away from the page. Confirm it stops; returning requires opening the camera again. Also Stop before accepting permission, then accept: no live view should start, and any late stream must stop immediately.
5. Select a JPEG/PNG photo. It should render without a network upload. Clear it and verify the sample returns. Reject oversized files and SVG/HEIC.
6. Use a birth date and gestation, save, reload, and forget. Verify the profile disappears after the next reload.
7. Expand the viewer, rotate the phone, then exit. Verify every control remains reachable.

Tests validate implementation, not clinical accuracy.

## Browser-policy verification before launch

Verify the sample, comparison, photo and camera flows under the deployed CSP on Safari and Chrome. Check the network panel for unexpected requests. On a header-capable host, verify frame-ancestors, Permissions-Policy, nosniff and referrer headers, including on nested paths. Meta CSP cannot enforce framing protection. No physical-device or deployed-header pass is claimed for this revision.
