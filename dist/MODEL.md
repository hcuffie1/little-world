# Little World: simulation model v1.0.0

## Purpose and boundary

This is an educational illustration for adults, not a vision test, treatment, diagnostic device, or validated reconstruction of an infant's perception. Individual development varies. The app does not estimate an individual child's visual acuity. The one-year setting is not an adult-vision endpoint.

## Evidence versus implementation

| Topic | Developmental guidance | Implementation choice and limitation |
| --- | --- | --- |
| Detail and focus | Early distance vision is blurry; newborns tend to see best around 8–12 inches. | A uniform CSS blur suggests loss of fine detail. It does not model accommodation, physical distance, or cycles per degree. |
| Color | Color discrimination improves during early infancy. | A saturation curve provides a visual cue. It is not a model of cone sensitivity, opponent channels, or measured color thresholds. Newborns are not represented as strictly monochrome. |
| Contrast | Large, high-contrast patterns can attract early visual attention. | Global CSS contrast is reduced as a simple approximation. This is not a spatial-frequency contrast-sensitivity function. |
| Coordination and depth | Tracking and depth perception develop across infancy. | Described in text only. The app does not simulate binocular vision, tracking, or depth perception. |
| Prematurity | Corrected age is commonly used to interpret developmental milestones. AAO describes its vision milestones relative to due date. | Corrected age selects an illustrative setting; it cannot predict an individual premature infant's vision. |

## Exact formulas

`a` is the selected developmental age in weeks, clamped to [0, 52]. `w` is the viewer width in CSS pixels.

```text
blur_px = (5.8 * exp(-a / 13) + 0.45) * w / 600
saturation = 0.22 + 0.73 * min(1, a / 24)
contrast = 0.65 + 0.31 * min(1, a / 30)
```

The filter applies blur, saturation, then contrast. Every coefficient is a designer-selected heuristic. These curves are not fitted to empirical measurements, and the weekly interpolation is not evidence for weekly milestone precision. Blur scales with viewport width for a similar visual effect across screens; the display is not calibrated for physical size or viewing distance.

Illustrative values at a 600 CSS-pixel width:

| Weeks | Blur (px) | Saturation | Contrast |
| --- | --- | --- | --- |
| 0 | 6.25 | 0.22 | 0.65 |
| 8 | 3.58 | 0.46 | 0.73 |
| 16 | 2.14 | 0.71 | 0.82 |
| 26 | 1.23 | 0.95 | 0.92 |
| 52 | 0.56 | 0.95 | 0.96 |

## Age arithmetic

- Chronological age: local calendar days between birth date and today's local date.
- Days early: `max(0, 280 - (gestational_weeks * 7 + gestational_days))`.
- Corrected age: chronological days minus days early.
- Before the due date, the profile reports the signed correction as days remaining, while the image uses the newborn setting. No preterm-vision model is claimed.
- Beyond 52 developmental weeks, the profile reports actual age but the image remains capped at 52 weeks.
- Calendar dates are converted into UTC day numbers after validation to avoid daylight-saving arithmetic errors; today's date comes from local calendar fields.
- The interface accepts gestation from 22w0d through 42w6d. This is an input range for this prototype, not a definition of viability or a medical recommendation.

## Primary educational sources

1. American Academy of Ophthalmology, [Vision Development: Newborn to 12 Months](https://www.aao.org/eye-health/tips-prevention/baby-vision-development-first-year).
2. American Academy of Pediatrics, [Infant Vision Development](https://www.healthychildren.org/English/ages-stages/baby/Pages/Babys-Vision-Development.aspx).
3. American Academy of Pediatrics, [Corrected Age for Preemies](https://www.healthychildren.org/English/ages-stages/baby/preemie/Pages/Corrected-Age-For-Preemies.aspx).

These sources support broad developmental explanations. They do not validate the app's formulas. The current implementation has not undergone clinical evaluation.

## What validation would require

A research-grade successor would need primary psychophysical measurements, explicit viewing-distance and display calibration, spatial-frequency filtering, age-dependent color discrimination models, and review by a pediatric vision specialist. Tests in this repository establish software behavior only.
