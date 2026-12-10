---
name: Piedmont
description: Student-built study notes on dated Indian market episodes
colors:
  primary: "#1d4ed8"
  neutral-bg: "#faf9f6"
  surface-low: "#ffffff"
  border-subtle: "#e4e1da"
  border-hover: "#c9c5bc"
  text-high: "#18181b"
  text-med: "#44444a"
  text-low: "#5e5d58"
  positive: "#15803d"
  negative: "#b91c1c"
typography:
  display:
    fontFamily: "IBM Plex Sans, system-ui, sans-serif"
    fontSize: "2rem"
    fontWeight: 600
  title:
    fontFamily: "IBM Plex Sans, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 600
  body:
    fontFamily: "IBM Plex Sans, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
  label:
    fontFamily: "IBM Plex Sans, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 500
  caption:
    fontFamily: "IBM Plex Mono, monospace"
    fontSize: "0.875rem"
    fontWeight: 400
rounded:
  sm: "0.375rem"
  md: "0.5rem"
  lg: "0.75rem"
spacing:
  xs: "0.25rem"
  sm: "0.5rem"
  md: "1rem"
  lg: "1.5rem"
  xl: "2rem"
---

# Design System: Piedmont

- **Light paper aesthetic:** `#faf9f6` page background, `#ffffff` elevated content sheets, `#f3f1ec` secondary tint, high-contrast ink (`#18181b` / `#44444a`), cobalt primary actions (`#1d4ed8`), green/red reserved strictly for signed numerical changes.
- **Typography:** `IBM Plex Sans` across prose and UI (`16px` base, `1.65` line-height, `65ch` max measure on paragraphs); `IBM Plex Mono` with `tabular-nums` for dates, tickers, figures, and code snippets. Minimum caption size `13px` (`0.8125rem`).
- **Mobile-first rules:** Minimum `44px` touch target height on all interactive buttons and links, `viewport-fit=cover` with safe-area bottom insets, zero horizontal overflow, clean responsive stacking.
