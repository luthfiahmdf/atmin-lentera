# Tailwind Theme System Reference

A complete reference for the "Tailwind" theme from the Tanya-Tanya project. Ready to copy-paste into new Tailwind v4 projects.

---

## Color Palette

The Tailwind theme uses a slate-based color scheme with cyan accents. Apply the `.tailwind` class to your root element to activate these CSS custom properties.

### Source Tokens (6)

These are the foundational colors defined in the theme:

| Token                    | Value     | Usage                             |
| ------------------------ | --------- | --------------------------------- |
| `--background`           | `#F1F5F9` | Primary background (slate-100)    |
| `--secondary-background` | `#FFFFFF` | Card/modal backgrounds            |
| `--foreground`           | `#0F172A` | Primary text (slate-900)          |
| `--border`               | `#0F172A` | Borders and outlines              |
| `--accent`               | `#06B6D4` | Interactive highlights (cyan-500) |
| `--muted`                | `#64748B` | Secondary text (slate-500)        |

### Derived Tokens (5)

These reference source tokens or are computed:

| Token               | Value                           | Derivation                          |
| ------------------- | ------------------------------- | ----------------------------------- |
| `--main-foreground` | `#0F172A`                       | Same as `--foreground`              |
| `--main`            | `#F1F5F9`                       | Same as `--background`              |
| `--ring`            | `#0F172A`                       | Same as `--border`                  |
| `--overlay`         | `rgba(15, 23, 42, 0.5)`         | Semi-transparent foreground         |
| `--shadow`          | `4px 4px 0px 0px var(--border)` | Composite shadow using border color |

### Complete CSS Block

```css
/* ===== THEME: Tailwind ===== */
.tailwind {
  --background: #f1f5f9;
  --secondary-background: #ffffff;
  --foreground: #0f172a;
  --main-foreground: #0f172a;
  --main: #f1f5f9;
  --border: #0f172a;
  --ring: #0f172a;
  --overlay: rgba(15, 23, 42, 0.5);
  --shadow: 4px 4px 0px 0px var(--border);
  --accent: #06b6d4;
  --muted: #64748b;
}
```

---

## @theme inline Block

Tailwind v4 uses CSS-based configuration via `@theme inline` instead of `tailwind.config.js`. This block maps CSS custom properties to Tailwind utility classes.

```css
@theme inline {
  /* Color tokens */
  --color-main: var(--main);
  --color-background: var(--background);
  --color-secondary-background: var(--secondary-background);
  --color-foreground: var(--foreground);
  --color-main-foreground: var(--main-foreground);
  --color-border: var(--border);
  --color-overlay: var(--overlay);
  --color-ring: var(--ring);
  --color-accent: var(--accent);
  --color-muted: var(--muted);

  /* Spacing tokens for neo-brutalist hover effect */
  --spacing-boxShadowX: 4px;
  --spacing-boxShadowY: 4px;
  --spacing-reverseBoxShadowX: -4px;
  --spacing-reverseBoxShadowY: -4px;

  /* Border radius */
  --radius-base: 0px;

  /* Shadow */
  --shadow-shadow: var(--shadow);

  /* Font weights */
  --font-weight-base: 500;
  --font-weight-heading: 700;
}
```

### What This Enables

- `bg-main` → `background-color: var(--main)`
- `text-foreground` → `color: var(--foreground)`
- `border-border` → `border-color: var(--border)`
- `shadow-shadow` → `box-shadow: var(--shadow)`
- `rounded-base` → `border-radius: 0px`
- `font-base` → `font-weight: 500`
- `hover:translate-x-boxShadowX` → shifts element 4px right on hover

---

## Typography

### Font Stack

The project uses Google Fonts loaded via Next.js font optimization:

```tsx
import {
  Roboto_Mono,
  Poppins,
  Viga,
  Plus_Jakarta_Sans,
  Inter,
} from "next/font/google";

const roboto = Roboto_Mono({ subsets: ["latin"], variable: "--font-roboto" });
const poppins = Poppins({
  subsets: ["latin"],
  weight: ["500"],
  variable: "--font-poppins",
});
const viga = Viga({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-viga",
});
const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  weight: ["500"],
});
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["500"],
});
```

### Font Usage

| Font              | CSS Variable     | Usage                               |
| ----------------- | ---------------- | ----------------------------------- |
| Roboto Mono       | `--font-roboto`  | Site-wide default (applied to body) |
| Poppins           | `--font-poppins` | Overlay/feature-specific            |
| Viga              | `--font-viga`    | Overlay/feature-specific            |
| Plus Jakarta Sans | `--font-jakarta` | Overlay/feature-specific            |
| Inter             | `--font-inter`   | Overlay/feature-specific            |

### Font Weight Tokens

```css
--font-weight-base: 500;
--font-weight-heading: 700;
```

These are global and apply to all themes, not per-theme.

---

## Spacing & Sizing

### Custom Spacing Tokens

Only these 4 custom spacing values are defined. All other spacing uses default Tailwind values.

```css
--spacing-boxShadowX: 4px;
--spacing-boxShadowY: 4px;
--spacing-reverseBoxShadowX: -4px;
--spacing-reverseBoxShadowY: -4px;
```

### Purpose

These enable the neo-brutalist hover effect where elements shift position when hovered:

```css
/* On hover: element moves 4px right/down, shadow disappears */
hover:translate-x-boxShadowX hover:translate-y-boxShadowY hover:shadow-none

/* Reverse: element shifts left/up, shadow appears */
hover:translate-x-reverseBoxShadowX hover:translate-y-reverseBoxShadowY hover:shadow-shadow
```

---

## Border Radius & Shadows

### Border Radius

```css
--radius-base: 0px;
```

The Tailwind theme uses flat corners (0px radius) for a neo-brutalist aesthetic.

### Shadows

```css
--shadow-shadow: var(--shadow);
/* Resolves to: 4px 4px 0px 0px var(--border) */
```

This creates a solid offset shadow using the border color, characteristic of neo-brutalist design. The shadow has no blur, only offset.

---

## Animations & Transitions

### CSS Transitions (Theme Switching)

Global smooth transitions for all elements when switching themes:

```css
/* Smooth transitions for theme switching */
*,
*::before,
*::after {
  transition:
    background-color 0.3s ease,
    color 0.3s ease,
    border-color 0.3s ease,
    box-shadow 0.3s ease;
}
```

### tw-animate-css

```css
@import "tw-animate-css";
```

This import provides animation utilities for Radix UI primitives. It does NOT provide custom animations for your components.

### Framer Motion Patterns

For component-level animations, the project uses Framer Motion:

#### Spring Animation Config

```tsx
transition={{
  type: 'spring',
  stiffness: 100,
  damping: 10,
  duration: 0.2
}}
```

#### Entrance Animation

```tsx
initial={{ opacity: 0, y: 20 }}
animate={{ opacity: 1, y: 0 }}
```

#### Staggered Fade-in

```tsx
// First element
initial={{ opacity: 0 }}
animate={{ opacity: 1 }}
transition={{ delay: 0.2 }}

// Second element
initial={{ opacity: 0 }}
animate={{ opacity: 1 }}
transition={{ delay: 0.4 }}
```

#### AnimatePresence for Exit Animations

```tsx
<AnimatePresence mode="wait">
  <motion.div key={uniqueKey}>{/* Content */}</motion.div>
</AnimatePresence>
```

The `mode="wait"` ensures the exiting element finishes animating before the entering element starts.

---

## Breakpoints

Uses default Tailwind v4 breakpoints. No custom breakpoints are defined.

| Breakpoint | Width  |
| ---------- | ------ |
| `sm`       | 640px  |
| `md`       | 768px  |
| `lg`       | 1024px |
| `xl`       | 1280px |
| `2xl`      | 1536px |

---

## Component Classes (CVA Patterns)

### cn() Utility

```ts
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

### Button Component

Base classes:

```
inline-flex items-center justify-center whitespace-nowrap rounded-base text-sm font-base ring-offset-white transition-all gap-2 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50
```

#### Variants

| Variant       | Classes                                                                                                                                                    |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `default`     | `text-main-foreground bg-main border-2 border-border shadow-shadow hover:translate-x-boxShadowX hover:translate-y-boxShadowY hover:shadow-none`            |
| `noShadow`    | `text-main-foreground bg-main border-2 border-border`                                                                                                      |
| `neutral`     | `bg-secondary-background text-foreground border-2 border-border shadow-shadow hover:translate-x-boxShadowX hover:translate-y-boxShadowY hover:shadow-none` |
| `reverse`     | `text-main-foreground bg-main border-2 border-border hover:translate-x-reverseBoxShadowX hover:translate-y-reverseBoxShadowY hover:shadow-shadow`          |
| `destructive` | `bg-red-500 text-white border-2 border-border shadow-shadow hover:translate-x-boxShadowX hover:translate-y-boxShadowY hover:shadow-none`                   |

#### Sizes

| Size      | Classes          |
| --------- | ---------------- |
| `default` | `h-10 px-4 py-2` |
| `sm`      | `h-9 px-3`       |
| `lg`      | `h-11 px-8`      |
| `icon`    | `size-10`        |

### Card Component

Base classes:

```
border-2 border-border p-6 shadow-shadow transition-all bg-main
```

#### Variants

| Variant    | Classes                                                                                                                                           |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `default`  | `bg-main text-main-foreground border-border shadow-shadow hover:translate-x-boxShadowX hover:translate-y-boxShadowY hover:shadow-none`            |
| `noShadow` | `bg-main text-main-foreground border-border`                                                                                                      |
| `neutral`  | `bg-secondary-background text-foreground border-border shadow-shadow hover:translate-x-boxShadowX hover:translate-y-boxShadowY hover:shadow-none` |
| `reverse`  | `text-main-foreground bg-main border-border hover:translate-x-reverseBoxShadowX hover:translate-y-reverseBoxShadowY hover:shadow-shadow`          |

#### Sizes

| Size      | Classes     |
| --------- | ----------- |
| `default` | `w-full`    |
| `sm`      | `max-w-md`  |
| `lg`      | `max-w-6xl` |

#### Shadow Options

| Option   | Classes                                                                                     |
| -------- | ------------------------------------------------------------------------------------------- |
| `normal` | `shadow-shadow hover:translate-x-boxShadowX hover:translate-y-boxShadowY hover:shadow-none` |
| `none`   | `shadow-none`                                                                               |

### OverlayCard Component

Base classes:

```
border-2 border-border p-6 shadow-shadow transition-all text-main-foreground bg-main
```

#### Variants

Same as Card: `default`, `noShadow`, `neutral`, `reverse`

#### Sizes

| Size      | Classes     |
| --------- | ----------- |
| `default` | `max-w-xl`  |
| `sm`      | `max-w-md`  |
| `lg`      | `max-w-6xl` |

#### Shadow Options

Same as Card: `normal`, `none`

---

## Dual-Source Architecture Note

The theme system has two sources of truth:

### 1. CSS Runtime (Required)

**Location:** `app/globals.css`

This is the browser-facing source of truth. It defines all 11 CSS custom properties that components reference at runtime.

```css
.tailwind {
  --background: #f1f5f9;
  /* ... 10 more variables ... */
}
```

### 2. TypeScript Registry (Optional)

**Location:** `lib/themes/config.ts`

This is used for the theme selector UI. It only stores the 6 source colors (not derived tokens).

```ts
{
  id: "tailwind",
  name: "Tailwind",
  colors: {
    background: "#F1F5F9",
    secondaryBackground: "#FFFFFF",
    foreground: "#0F172A",
    border: "#0F172A",
    accent: "#06B6D4",
    muted: "#64748B",
  },
}
```

### When Reusing This Theme

- **CSS is REQUIRED:** Copy the `.tailwind` class and `@theme inline` block to your project
- **TS config is OPTIONAL:** Only needed if building a theme switcher UI
- The CSS is the runtime truth. The TypeScript config is for UI convenience.

---

## Quick Start Checklist

For new Tailwind v4 projects:

1. Add the `.tailwind` CSS class to your globals.css
2. Add the `@theme inline` block to map tokens to utilities
3. Add the global transition rule for smooth theme switching
4. Copy the `cn()` utility to your lib/utils.ts
5. Install required dependencies: `clsx`, `tailwind-merge`, `class-variance-authority`
6. Use the CVA patterns above for Button, Card, and OverlayCard components

---

_Generated from Tanya-Tanya project. Last updated: 2026-04-26_
