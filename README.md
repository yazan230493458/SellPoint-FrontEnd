# SellPoint — Premium Violet Design System

This document describes the implemented frontend design system. Styles here match the current UI.

## 1. Design philosophy

SellPoint is a geometric marketplace with dark and light themes. Dark mode uses deep zinc canvases, violet accents, translucent borders, and restrained ambient light. Light mode uses white and zinc-50 surfaces, zinc-900 text, and zinc-200 borders. Surfaces are layered so content, controls, and navigation stay readable without decorative noise.

The product keeps one visual identity across public pages, account pages, store management, and the admin dashboard, while each page keeps its own layout and purpose.

## 2. Color tokens

Defined in `app/[locale]/globals.css`. Light values live on `:root`. Dark values live on `.dark`.

| Role | Token / class | Light | Dark |
| --- | --- | --- | --- |
| Canvas | `--sp-canvas` / `bg-canvas` | `#fafafa` | `#09090b` |
| Surface | `--sp-surface` / `bg-surface` | `#ffffff` | `#18181b` |
| Raised control | `--sp-raised` / `bg-raised` | `#f4f4f5` | `#27272a` |
| Primary text | `--sp-ink` / `text-ink` | `#18181b` | `#f4f4f5` |
| Supporting text | `text-muted-ink` | `#52525b` | `#a1a1aa` |
| Primary accent | `--primary` / `bg-violet-600` | violet | violet |
| Accent text | `text-accent-fg` | `#6d28d9` | `#c4b5fd` |
| Border | `--sp-border` / `border-line` | `#e4e4e7` | `rgb(255 255 255 / 0.1)` |
| Accent border | `--sp-border-accent` | `rgb(124 58 237 / 0.28)` | `rgb(167 139 250 / 0.22)` |
| Success | `text-success-fg` | `#047857` | `#6ee7b7` |
| Warning | `text-warning-fg` | `#b45309` | `#fcd34d` |
| Error | `text-danger-fg` | `#b91c1c` | `#fca5a5` |

Violet is the brand accent. Amber and emerald are reserved for status, ratings, and warnings. Primary actions use violet.

## 3. Background hierarchy

1. Page canvas: transparent over the global canvas background and violet radial wash in `globals.css`.
2. Panels and cards: `bg-surface` or `bg-canvas`.
3. Inputs and compact controls: `bg-canvas` or `bg-raised`.
4. Active navigation and selected filters: `bg-violet-600 text-white`.

The application supports dark and light themes through the existing `next-themes` provider. `app/[locale]/layout.tsx` sets `defaultTheme="dark"` and `enableSystem={false}`. Light tokens live on `:root`, and dark tokens live on `.dark`.

`createBorder` keeps `fixed`, `absolute`, and `sticky` positioning instead of replacing it with `relative`. If an element already includes `overflow-visible`, the helper keeps that overflow so menus inside the header are not clipped.

## 4. Typography

- Page titles: `font-bold tracking-tight text-ink`, typically `text-2xl` to `text-5xl`
- Section titles: `font-semibold` or `font-bold text-ink`
- Supporting copy: `text-sm leading-6 text-muted-ink` or the `sp-lead` utility
- Labels: `text-sm font-medium text-ink`
- Table headers: `text-xs font-semibold uppercase tracking-wide text-ink-secondary`

Shared utilities:

- `sp-title` — bold, tight heading color
- `sp-lead` — supporting paragraph color and line height
- `sp-page` — full-width page shell
- `sp-panel` — raised panel with accent border and violet shadow
- `sp-empty` — centered empty state

Arabic locales use Cairo. Hebrew locales use Noto Sans Hebrew. Other locales use the Author font from the root layout.

## 5. Sharp corner rules

All UI corners are square.

- `--radius` and every `--radius-*` token are `0px`
- Global CSS forces `border-radius: 0 !important`
- Do not add `rounded-*` classes

Sharp corners do not remove borders, shadows, gradients, or blur.

## 6. Border conventions

- Prefer translucent borders: `border-white/10` or `border-violet-400/20`
- Use `createBorder` for gradient depth on cards, inputs, dialogs, menus, and key panels
- Avoid harsh solid light borders

Gradient border used by `createBorder`:

```text
bg-gradient-to-br from-violet-500/70 via-violet-300/10 to-fuchsia-500/45
```

## 7. Blur and ambient lighting

Reuse the existing helpers. Do not recreate them.

```ts
import { circle } from "@/lib/circle";
import { createBorder } from "@/lib/border";
```

- `circle(cx, cy, r)` renders a violet blurred glow. Place it inside a positioned container.
- The root layout renders page-level glows with `circle`.
- Header, homepage search, contact, and selected panels also use `circle` for local ambient light.
- Glass utilities `bg-glass-light` and `bg-glass-dark` apply a dark translucent fill, blur, and violet border.
- Dialog overlays use `bg-black/55 backdrop-blur-sm`.

Keep text sharp. Do not place blur on every element.

## 8. Shadows

- Panel glow: `--sp-shadow` / `shadow-[0_0_24px_rgba(124,58,237,0.16)]`
- Primary action: `shadow-[0_0_18px_rgba(124,58,237,0.28)]`
- `createBorder` glow: `shadow-[0_0_24px_rgba(124,58,237,0.18)]`

## 9. Spacing and control scale

- Control height: `--sp-control` is `2.5rem`; large controls use `--sp-control-lg` (`3rem`)
- Shared `BaseButton` height is `h-10`
- Shared `InputField` and shadcn `Input` height is `h-11`
- `GreatInput` height is `h-14`
- Page padding uses responsive `px-4` / `sm:px-6` / `lg:px-8`
- `--sp-page-x` records the base page inset of `1rem`

## 10. Component standards

Use the existing wrappers:

- `Button` from `app/[locale]/components/ui/Button`
- `BaseButton` from `app/[locale]/components/ui/BaseButton`
- `BaseLink` from `app/[locale]/components/ui/BaseLink`

### Buttons

`BaseButton` variants:

- default: violet fill, white text, violet glow, hover `bg-violet-500`, active `bg-violet-700`
- outline: transparent fill, violet border, violet hover wash
- secondary: zinc fill
- ghost: transparent, violet hover wash
- destructive: red translucent fill
- link: violet text, no fill

Loading sets `aria-busy`, disables the control, and shows a spinner. Disabled controls use reduced opacity.

Primary action example:

```text
bg-violet-600 text-white hover:bg-violet-500
shadow-[0_0_18px_rgba(124,58,237,0.28)]
```

### Inputs

- `InputField` and `GreatInput` are wrapped with `createBorder`
- Dark fill, muted placeholder, violet focus border and ring
- Labels sit above fields; errors use `role="alert"`
- Email, phone, and numeric values keep LTR direction through `lib/input-direction.ts`

```text
h-11 bg-canvas text-ink placeholder:text-subtle
focus:border-violet-400/60 focus:ring-violet-500/40
```

### Cards

Cards use theme surfaces, translucent or gradient borders, square corners, and consistent internal padding. Search result cards, homepage cards, advertisement panels, and auth panels are wrapped with `createBorder(...)`.

### Dropdowns, selects, and dialogs

Menus and selects use theme surfaces, violet hover and selected states, and short open/close animations. `Window` dialogs use a blurred overlay, labelled title and description, Escape to close, and restored focus.

### Tables

Shared tables use `h-11` headers, `h-12` rows, start-aligned text, and `border-white/10` separators. Wide tables scroll horizontally. Store page management switches from a table to stacked cards below `lg`.

### Navigation

Active items use violet. Icon buttons are `size-10` in the desktop header. Mobile navigation keeps `min-h-11` targets. Logical properties such as `inset-s-*` and `end-*` keep placement correct in RTL.

## 11. Interaction states

- Hover: short color and border transitions, usually `150ms`
- Focus: global `:focus-visible` outline is `2px` violet with `2px` offset
- Active filters and tabs: violet fill
- Loading: pulse skeletons or a spinner, with reduced-motion fallbacks
- Empty: bordered panel, icon, title, supporting text, and a primary action when one exists
- Error: bordered alert with `role="alert"`
- Rate-limited search and store search show a translated `rateLimited` message instead of the raw API string
- Auth-gated pages show a square pulse placeholder while the session is unresolved, then redirect to login when needed

`prefers-reduced-motion: reduce` disables non-essential animation and transition duration in `globals.css`.

## 12. Responsive standards

- Mobile first, then `sm`, `md`, `lg`, `xl`
- Header actions collapse into the mobile navigation below the desktop breakpoint
- Store dashboard sidebar collapses below `lg`
- Search filters stack above results on small screens and stick below the header on large screens
- Dialogs use near-full width on mobile and a constrained centered panel on desktop
- Keep `min-w-0` and `overflow-x-auto` where content can overflow
- The layout reserves `--mobile-nav-height` so content is not hidden behind the mobile bar
- Homepage search stacks the field above the search and clear actions on small screens, and places those actions beside the field from `sm` upward
- The desktop categories menu opens in a viewport-clamped panel below the header, aligned to the start edge in LTR and RTL, and closes on outside click or Escape
- Unknown locale routes use `app/[locale]/[...rest]/page.tsx` so the branded 404 renders inside the locale layout

## 13. RTL and LTR

- Locale direction comes from the root layout `dir`
- Arabic is RTL. English and Spanish are LTR.
- Use logical properties: `inset-s-*`, `inset-e-*`, `ps-*`, `pe-*`, `ms-*`, `me-*`, `text-start`, `end-*`
- Directional icons such as back arrows use `rtl:rotate-180` where the glyph itself points left
- Do not hardcode user-facing text. Use the existing next-intl messages.

## 14. Reusing the design utilities

`createBorder(component, children?, className?)` clones an element and applies the violet gradient border, inner zinc fill, and soft glow.

`circle(cx, cy, r)` adds ambient violet lighting.

Current reuse includes:

- Root layout glows
- Header
- Homepage hero search, category cards, and how-it-works cards
- Aside and StoreAside
- Alert, Window dialog, Card, Table, tabs, dropdowns, selects, sheets, and tooltips
- InputField and GreatInput
- Search result cards
- Login, registration, password recovery, and contact panels

## 15. Rules for new components

1. Use the dark violet palette.
2. Keep every corner square.
3. Reuse `createBorder` and `circle` instead of inventing new border or glow helpers.
4. Use `Button`, `BaseButton`, and `BaseLink` for actions and navigation.
5. Keep next-intl strings, existing routes, and existing business logic.
6. Support RTL and LTR with logical CSS.
7. Preserve keyboard focus with the violet focus indicator.
8. Respect `prefers-reduced-motion`.
9. Do not add fake data or placeholder features to complete a screen.
