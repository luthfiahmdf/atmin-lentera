# Lentera POS Admin — Learnings

## [2026-04-26T11:41] Session Start
- Plan: lentera-pos-admin (17 tasks total)
- Wave 1: Tasks 1, 2, 3 (foundation)
- Wave 2: Tasks 4, 5, 6 (core infrastructure)
- Wave 3: Tasks 7, 8, 9, 10 (CRUD pages - simple entities)
- Wave 4: Tasks 11, 12, 13 (CRUD pages - relationship entities)
- Final: F1-F4 (verification wave)

## [2026-04-26T12:15] Task 1: API Smoke Test Complete

### Key Findings
- **CORS**: ✅ Enabled with `Access-Control-Allow-Origin: *`
- **JWT Token**: ✅ Valid HS256, but **NO expiry claim** — tokens are indefinite
- **Response Shapes**:
  - Categories, Ingredients, Modifiers, CostPriceIngredients: Flat array `[...]`
  - Products: Paginated `{ data: [...], pagination: {...} }`
- **Timestamps**: ✅ Unix milliseconds (13 digits) — no conversion needed
- **Filters**: ✅ Both `product_id` (Modifiers) and `cost_price_id` (CostPriceIngredients) filters work

### Dependencies Installed
- next-auth@5.0.0-beta.31 (v5 for App Router)
- axios@1.15.2
- @tanstack/react-query@5.100.5
- react-hook-form@7.74.0
- @hookform/resolvers@5.2.2
- zod@4.3.6
- class-variance-authority@0.7.1
- clsx@2.1.1
- tailwind-merge@3.5.0
- framer-motion@12.38.0
- sonner@2.0.7
- lucide-react@1.11.0

### Environment Setup
- ✅ `.env.local` created with NEXTAUTH_URL, NEXTAUTH_SECRET, NEXT_PUBLIC_API_URL
- ✅ `.env.example` created with placeholders
- ✅ `.env.local` already in `.gitignore` (via `.env*` pattern)
- ✅ Build passes: `bun run build` completed successfully

### Implications for Subsequent Tasks
1. **No token refresh needed** — JWT has no expiry, use 401 redirect fallback
2. **Flat array responses** — Categories, Ingredients, Modifiers, CostPriceIngredients don't need pagination UI
3. **Filter params work** — Can implement client-side filtering as fallback, but API supports it
4. **Timestamp handling** — Use `new Date(timestamp)` directly (milliseconds)

## [2026-04-26T12:45] Task 2: Design System Setup Complete

### Implementation Summary
- ✅ `app/globals.css` replaced with neo-brutalist design system
  - `.tailwind` class with 11 CSS custom properties (colors, shadows, spacing)
  - `@theme inline` block mapping tokens to Tailwind v4 utilities
  - Global transition rule for smooth theme switching (0.3s ease)
  - Body font set to `var(--font-roboto)` (Roboto Mono)

- ✅ `app/layout.tsx` updated with 5 Google Fonts
  - Roboto Mono (default body font, no weight specified)
  - Poppins (weight: 500)
  - Viga (weight: 400)
  - Plus Jakarta Sans (weight: 500)
  - Inter (weight: 500)
  - `.tailwind` class applied to `<html>` element
  - `lang="id"` set for Bahasa Indonesia

- ✅ `lib/utils.ts` created with `cn()` utility
  - Uses `clsx` + `twMerge` for class merging
  - Ready for CVA component patterns

### Design System Tokens
- **Colors**: background (#f1f5f9), foreground (#0f172a), accent (#06b6d4), muted (#64748b)
- **Spacing**: boxShadowX/Y (4px), reverseBoxShadowX/Y (-4px) for neo-brutalist hover
- **Border Radius**: 0px (flat corners, neo-brutalist aesthetic)
- **Shadows**: 4px 4px offset with border color (no blur)
- **Font Weights**: base (500), heading (700)

### Build Status
- ✅ No diagnostics errors in modified files (layout.tsx, utils.ts)
- ⚠️ Pre-existing error in lib/axios.ts (unrelated to this task)
- Design tokens are ready for component implementation

## [2026-04-26T12:50] Task 3: Shared Utilities Complete

### Implementation Summary
- ✅ `lib/axios.ts` created with configured Axios instance
  - Base URL from `process.env.NEXT_PUBLIC_API_URL`
  - Request interceptor: injects `Authorization: Bearer <token>` header using `getSession()`
  - Response interceptor: on 401, calls `signOut({ redirect: true })`
  - Type-safe session access using `'accessToken' in session` check (NextAuth v5 compatibility)

- ✅ `lib/types/index.ts` created with 8 TypeScript interfaces
  - LoginResponse, Category, Product, ProductListResponse (with pagination)
  - Ingredient, CostPrice, CostPriceIngredient, Modifier, ApiError
  - All types match API response shapes exactly from APII_DOCS.MD

- ✅ `lib/schemas/` directory with 7 Zod schemas (all with Bahasa Indonesia error messages)
  - `auth.ts`: loginSchema (userName + password, both required)
  - `category.ts`: categorySchema (name required, description optional)
  - `product.ts`: productSchema (category_id UUID, name, description optional, price/friend_price min 0)
  - `ingredient.ts`: ingredientSchema (name, price_per_gram, price_per_kg all required, min 0)
  - `cost-price.ts`: costPriceSchema (product_id UUID required)
  - `cost-price-ingredient.ts`: costPriceIngredientSchema (batch POST) + costPriceIngredientUpdateSchema (PUT)
  - `modifier.ts`: modifierSchema (product_id UUID, name, price min 0)

- ✅ `lib/format.ts` created with 2 utility functions
  - `formatRupiah(price: number)`: Uses `Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 })`
  - `formatDate(timestamp: number)`: Uses `new Date(timestamp).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })`

### Build Status
- ✅ `bun run build` passes with no TypeScript errors
- ✅ All files created and verified

### NextAuth v5 Compatibility Notes
- Session type doesn't include `accessToken` by default — requires custom session callback in auth config (Task 2 setup)
- `signOut()` API: use `{ redirect: true }` (no `redirectUrl` parameter in v5)
- Type-safe access: check `'accessToken' in session` before accessing
