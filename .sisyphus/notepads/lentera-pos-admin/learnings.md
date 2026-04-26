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
