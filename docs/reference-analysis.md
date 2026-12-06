# Phase 1 — Reference Website Analysis (`https://micaeladl.xyz/`)

## 1. Overview & Architecture
- **Reference URL**: `https://micaeladl.xyz/`
- **Page Structure**: 3 full-width vertical sections with zero vertical gap:
  1. **Hero Section** (`100vh`, `min-height: 100vh`, `overflow: clip`) — Crimson red background (`#ac292b`), giant scrolling orange marquee (`<canvas>`), centered bottom-aligned cutout portrait, animated floating stickers (`z-index: 30`), and top floating navbar (`position: absolute`).
  2. **Portfolio Section** (`section#work`, `100vh`, `min-height: 620px` on `>=1440px`, `560px` below) — Dark forest green background (`#1a2b1d`), 3D curved WebGL carousel with subtle chromatic aberration, giant condensed orange project title, prev/next circular controls, and `0X / 05` counter.
  3. **Footer Section** (`<footer>`) — Warm orange background (`#ff9924`) with crimson red (`#ac292b`) typography/borders, animated 2-pose illustrated avatar, giant `"LET'S TALK!"` `mailto:` heading, availability tagline, 4 circular social/contact icon buttons, and bottom copyright/location bar.

## 2. Color System
| Token / Role | Hex / RGB | Usage |
| :--- | :--- | :--- |
| Primary Crimson | `#ac292b` (`rgb(172, 41, 43)`) | Hero background, text on orange (Footer, CTA text, active switch label) |
| Dark Crimson | `#7a1c1e` | Accent / shadow depth |
| Brand Orange | `#ff9924` (`rgb(255, 153, 36)`) | Hero marquee text, project titles, Footer background, nav CTA background, hover states |
| Warm Cream | `#f4e8d6` (`rgb(244, 232, 214)`) | Active carousel Next button fill, nav CTA hover background, carousel counter & outline |
| Dark Forest Green | `#1a2b1d` (`rgb(26, 43, 29)`) | Portfolio `#work` section background, active Next button icon color |
| Sticker Shadow | `rgba(58, 18, 12, 0.55)` | `drop-shadow(4px 5px 0px ...)` on floating stickers |
| Footer Divider | `rgba(172, 41, 43, 0.35)` | `1.5px solid` top border on footer bottom bar |

## 3. Typography
- **Display Font**: `"League Gothic", "Arial Narrow", sans-serif` (weight `700`, `text-transform: uppercase`)
  - Hero Marquee: Giant condensed uppercase scrolling text in `#ff9924`
  - Portfolio Title `<h2>`:
    - `>=1440px`: `calc(1.7 * clamp(130px, 12.5vw, 250px))`, `line-height: 0.84`, `letter-spacing: -0.01em`
    - `<1440px`: `calc(1.7 * clamp(80px, min(15vw, 16vh), 170px))`
  - Footer `"LET'S TALK!"`:
    - `>=810px`: `clamp(110px, 11vw, 200px)`, `line-height: 0.86`
    - `<=809.98px`: `clamp(84px, 24vw, 130px)`, `line-height: 0.86`
- **Mono / Navigation / Tagline Font**: `"JetBrains Mono", "IBM Plex Mono", ui-monospace, Menlo, monospace` (`font-weight: 500`, `text-transform: uppercase`)
  - Brand (`MDL ©2026`): `12px`, `line-height: 1.4`, `letter-spacing: 0.06em`
  - Language Switcher (`ES` / `EN`): `11px`, `line-height: 1`, `letter-spacing: 0.06em`
  - Nav Links (`HOME`, `PORTFOLIO`): `12px`, `line-height: 1.4`, `letter-spacing: 0.06em`
  - Nav CTA (`LET'S TALK`): `12px`, `line-height: 1.4`, `letter-spacing: 0.05em`
  - Footer Tagline: `13px`, `line-height: 1.45`, `letter-spacing: 0.06em`
  - Footer Bottom Bar: `12px`, `letter-spacing: 0.06em`
- **UI / Counter Font**: `"Inter Tight", Inter, system-ui, sans-serif`
  - Carousel Counter (`01 / 05`): `15px`, active index `font-weight: 600`, total `opacity: 0.5`
  - Carousel Arrows: `20px`

## 4. Navigation & Language Switcher
- **Positioning**: `position: absolute; top: 36px; left: 48px; right: 48px` (`28px 32px` at `810–1439.98px`, `24px 20px` at `<=809.98px`).
- **Left Group**: Brand link + Language Switcher (`gap: 20px` on `>=810px`; `justify-content: space-between; width: 100%` on `<=809.98px`).
- **Language Switcher (`ES` ↔ `EN`)**:
  - `82px x 29px` (`70px x 24px` on `<=809.98px`), `padding: 4px`, `border-radius: 999px`, `1px solid #ff9924`.
  - Sliding pill knob (`.mdl-sw-knob`): `translateX(0)` / `translateX(36px)` with `transition: transform 0.55s cubic-bezier(.77, 0, .18, 1)` and `@keyframes mdl-sw-squish` (`scale: 1 1 -> 1.18 0.86 -> 1 1`).
  - Translates all UI labels, `html[lang]`, `aria-label`s, footer heading, tagline, and location string.
- **Right Group (hidden on `<=809.98px`, no hamburger menu)**:
  - `HOME` (`#hero` / `/`), `PORTFOLIO` (`#work`) with `::after` 1px underline (`transform: scaleX(0)` -> `scaleX(1)`, `transform-origin: right center` -> `left center`, `0.45s cubic-bezier(.215, .61, .355, 1)`).
  - `LET'S TALK` pill button (`padding: 11px 18px`, `border-radius: 999px`, `#ff9924` fill -> `#f4e8d6` on hover).

## 5. Hero Portrait, Marquee & Stickers
- **Marquee**: Continuous horizontal scrolling display text on `<canvas>` behind the portrait. Full height (`100%`) on `>=810px`; upper `45%` (`height: 45%`) on `<=809.98px`.
- **Portrait**: Centered, `object-fit: contain; object-position: center bottom`, `z-index: 20`.
  - `>=1440px`: `height: 95%` inside `padding: 0 0 30px` stage.
  - `810–1439.98px`: `--h: min(calc(100vh - 90px), calc(40vw + 260px))`, `width: calc(var(--h) * 0.8003)`.
  - `<=809.98px`: `--h: clamp(300px, calc(67vh - 48px + (100vw - 390px) * 0.45), calc(100vh - 140px))`, `width: calc(var(--h) * 0.8003)`.
- **Floating Stickers**: Pop-in/out animated stickers (`~109x109px` on desktop) around the portrait with `drop-shadow(4px 5px 0px rgba(58, 18, 12, 0.55))` and slight rotation.

## 6. Portfolio Carousel (`#work`)
- **Desktop (`>=1440px`)**:
  - 2-column grid: `grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr)`, `padding: 0 0 0 48px`.
  - Left: Vertically centered giant title (`<span>` with `@keyframes mdl-wc-in`: `opacity: 0; filter: blur(10px); transform: translateY(14px)` -> `opacity: 1; filter: blur(0); transform: none`, `0.8s 0.05s cubic-bezier(.215, .61, .355, 1)`).
  - Bottom-left controls (`position: absolute; left: 0; bottom: 56px`): `↓` Next (`64x64px`, `#f4e8d6` fill, `#1a2b1d` icon), `↑` Prev (`64x64px`, transparent, `1px solid rgba(244,232,214,0.333)`), `01 / 05` counter. Hover: `#ff9924` fill/border, `#ac292b` icon.
  - Right: Vertical 3D curved WebGL `<canvas>` (`cursor: grab; touch-action: pan-y`) with subtle perspective curvature and chromatic aberration.
- **Laptop / Tablet / Mobile (`<1440px`)**:
  - Single-column centered flex layout (`gap: 36px; padding: 72px 0` on `810–1439px`; `gap: 28px; padding: 48px 0` on `<=809px`).
  - Top: Centered title.
  - Middle: Horizontal 3D curved WebGL `<canvas>` (`height: 356px` tablet/laptop, `223px` mobile).
  - Bottom: Centered `←` Prev + `0X / 05` + `→` Next (`56x56px` tablet/laptop, `53.8x53.8px` mobile).

## 7. Footer (`<footer>`)
- **Desktop (`>=1440px`)**: `padding: 72px 48px 32px`. Single top row: Avatar (`150px`, alternating 2 poses) + `"LET'S TALK!"` + tagline on left; 4 circular `58x58px` icon buttons (`1.4px solid #ac292b`) aligned far right. Hover: `#ac292b` fill, `#ff9924` icon, `translateY(-3px)`. Bottom bar (`margin-top: 56px; padding-top: 18px; border-top: 1.5px solid rgba(172, 41, 43, 0.35)`): copyright left, location right.
- **Laptop/Tablet (`810–1439.98px`)**: Contact buttons wrap below `"LET'S TALK!"` with `margin-left: 178px`.
- **Mobile (`<=809.98px`)**: `padding: 56px 24px 28px`. Centered vertical stack, Avatar `120px`, `52x52px` contact buttons centered (`gap: 10px`), bottom bar stacked (`flex-direction: column; gap: 8px; margin-top: 36px`).
