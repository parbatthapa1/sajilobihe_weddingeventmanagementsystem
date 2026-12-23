# Sajilobihe Design System (`DESIGN.md`)

This specification governs the editorial typography, palette, spacing, elevation, and interaction tokens for the Sajilobihe Wedding Event & Venue Management System.

## 1. Color Tokens

| Role | Token | Hex | Usage Rules |
| :--- | :--- | :--- | :--- |
| Canvas Background | `--color-bg` | `#F4EFE6` | Default page ground across all sections. Warm sandalwood-parchment ivory that clearly separates `#FFFFFF` surface cards. |
| Surface | `--color-surface` | `#FFFFFF` | Cards, sticky navigation bar, form controls, and ledger table cells. |
| Text Primary | `--color-text` | `#18181B` | Headings, body copy, monetary values, and primary labels. |
| Text Muted | `--color-text-muted` | `#52525B` | Secondary captions, street addresses, metadata, and table labels. |
| Border | `--color-border` | `#DDD4C5` | Hairline `1px` borders on cards, controls, dividers, and tables. |
| Accent | `--color-accent` | `#B8110A` | Used **only** on primary CTA buttons, selected filter/tab controls, active nav state, and keyboard `focus-visible` outlines. Hover: `#960E08`. Active: `#7F0C07`. |
| Status: Success | `--color-success` | `#15803D` | Confirmation messages and available slot indicators only (tint `#F0FDF4`). |
| Status: Warning | `--color-warning` | `#B45309` | Policy reminders and deposit notices only (tint `#FFFBEB`). |
| Status: Error | `--color-error` | `#B91C1C` | Form validation and booking conflict alerts only (tint `#FEF2F2`). |

## 2. Typography

- **Heading Font (`--font-heading`):** `Newsreader`, Georgia, serif (`500`, `600`, `700`). Headings stay consistent in weight and posture with no mixed-italic word styling.
- **Body & UI Font (`--font-body`):** `DM Sans`, system-ui, sans-serif (`400`, `500`, `700`).
- **Numeric Discipline:** Apply `font-variant-numeric: tabular-nums` to all NPR figures, guest capacities, shift hours, dates, and VAT breakdowns.
- **Type Scale (`14 / 16 / 20 / 28 / 40 / 56px`):**
  - `14px` (`20px` line-height): form labels, metadata, captions, secondary buttons, footer links.
  - `16px` (`24px` line-height): body copy, form fields, navigation links, primary buttons.
  - `20px` (`28px` line-height): venue card titles, FAQ questions, lead statements.
  - `28px` (`36px` line-height): subsection headings, sample ledger headers.
  - `40px` (`48px` line-height): section headings (`h2`) and mobile `h1`.
  - `56px` (`60px` line-height, `-0.025em` tracking): desktop hero `h1`.

## 3. Spacing Scale

Every margin, padding, and layout gap must come strictly from:

`4px, 8px, 12px, 16px, 24px, 32px, 48px, 64px, 96px, 128px`

## 4. Radius & Elevation

- **Controls (`6px`):** Buttons, inputs, `<select>`, and filter toggle chips.
- **Containers (`10px`):** Venue cards, photography frames, tables, FAQ blocks, and modal dialogs.
- **Elevation 0 (Default):** Flat `1px solid #DDD4C5`, zero drop shadow.
- **Elevation 1 (Card hover / Sticky header):** `0 2px 8px rgba(24, 24, 27, 0.06)`.
- **Elevation 2 (Modal dialogs):** `0 12px 32px rgba(24, 24, 27, 0.12)`.

## 5. Interactive States & Motion

- **Hover:** Primary CTA shifts `#B8110A -> #960E08`; secondary controls fill `#EAE2D4` with `#18181B` border; venue cards lift to Elevation 1 with border `#C7BCA9`.
- **Focus Visible:** `2px solid #B8110A` with `2px` offset on every interactive control.
- **Active (Pressed):** `translateY(1px)` and `#7F0C07` fill on primary actions.
- **Selected:** Solid `#B8110A` fill with `#FFFFFF` label and `#B8110A` border.
- **Motion:** Transitions limited to `180ms ease-out` on color, background, border, and shadow, disabled under `@media (prefers-reduced-motion: reduce)`.

## 6. Layout & Editorial Rules

- **Max container width:** `1200px` centered with responsive gutters (`16px` mobile, `24px` tablet, `32px` desktop).
- **Hard Bans:** No gradients, neon/colored glows, background orbs, ALL-CAPS eyebrows, decorative badges/pills, emoji icons, abstract SVG illustrations, fake dashboard mockups, or invented testimonials/metrics.
