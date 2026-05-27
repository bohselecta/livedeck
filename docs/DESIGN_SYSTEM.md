# Design System — Legibility First

## Product feel

Calm, dark, clear, live-safe. More field recorder + teleprompter + mission control than generic SaaS.

## Visual principles

- Dark mode first.
- High contrast.
- Large type where the operator reads.
- No thin gray text for live-critical content.
- No excessive animation.
- No dense dashboards during active reading.
- Obvious source status and batch state.

## Font stack

Use system UI fonts:

```css
font-family:
  ui-sans-serif,
  system-ui,
  -apple-system,
  BlinkMacSystemFont,
  "Segoe UI",
  Inter,
  Roboto,
  "Helvetica Neue",
  Arial,
  sans-serif;
```

Use monospace only for timestamps/debug data:

```css
font-family:
  ui-monospace,
  SFMono-Regular,
  Menlo,
  Consolas,
  "Liberation Mono",
  monospace;
```

## Type scale

Minimums:

- Metadata: 13px only if non-critical
- Body UI: 16px
- Inbox comments: 16–18px
- Queue cards: 17–19px
- Script panel comments: 26px minimum
- Reader Mode comments: 34px minimum
- Reader Mode viewer handle: 28–32px
- Reader Mode header/status: 16–20px

## Line length

- Script text max width: about 64ch
- Avoid full-width paragraphs on wide monitors.
- Preserve breathing room around quote blocks.

## Buttons

- Minimum 44px height.
- Primary action must be visually dominant.
- Destructive actions use confirmation.
- Disabled buttons must explain why if hovered/focused.

## Color roles

Use semantic tokens:

```txt
--bg-app
--bg-panel
--bg-panel-raised
--text-primary
--text-secondary
--text-muted
--border-subtle
--accent
--accent-strong
--success
--warning
--danger
--starred
```

Avoid hard-coded one-off colors in components.

## Density modes

- Comfortable: default
- Compact: more comments visible
- Reader: maximum legibility

## Motion

- Reduce motion setting.
- No animated critical text while reading.
- Live arrivals can pulse subtly only outside Reader Mode.

## Accessibility

- Keyboard navigable.
- Visible focus rings.
- High contrast mode toggle.
- UI remains usable at 125%, 150%, and 200% zoom.
- Reader Mode must be readable from several feet away.
