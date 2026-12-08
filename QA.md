# Validation record

## Completed

- JavaScript syntax checks passed.
- All 11 automated regression tests passed using Node's built-in test runner.
- Desktop Chrome: birth-date entry, explicit save, restoration after reload, and forget control verified through visible UI.
- Desktop Chrome: comparison mode, baby-only mode, expanded view, and exit verified.
- Desktop Chrome: 8 chronological weeks with a 35w4d birth produces approximately 3.6 corrected weeks in the interface.
- Expanded layout visually inspected. No external fonts or image assets are requested by the application source.
- Source package excludes Git history, private hosting metadata, credentials, and user profiles.

## Still requires physical-device testing

The following are verification limits, not claims of passing tests:

- Live rear/front camera, permission denial, and camera release on iOS Safari and Android Chrome.
- Photo import, including HEIC images and large images from current phones.
- Portrait/landscape layouts, touch comparison dragging, safe-area insets, and performance on older devices.
- VoiceOver/TalkBack navigation and storage-disabled behavior in actual browsers.
- GitHub Actions and GitHub Pages have not run remotely until the repository is published and the deployment workflow is triggered.

## Phone smoke test

1. Open a trusted HTTPS deployment. Do not bypass certificate warnings.
2. Test a sample scene at birth, 8 weeks, and 52 weeks. Compare, baby-only, and original-only modes should differ visibly.
3. Open camera, grant permission, switch lenses, and stop. Confirm the camera indicator turns off.
4. Open camera again and switch away from the page. Confirm it stops; returning requires opening the camera again.
5. Select a photo. It should render without a network upload.
6. Use a birth date and gestation, save, reload, and forget. Verify the profile disappears after the next reload.
7. Expand the viewer, rotate the phone, then exit. Verify every control remains reachable.

Tests validate implementation, not clinical accuracy.
