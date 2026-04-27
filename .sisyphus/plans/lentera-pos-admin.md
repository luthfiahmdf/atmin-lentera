# Lentera POS — Admin Dashboard

## TL;DR

> **Quick Summary**: Build a full admin dashboard for Lentera POS with login, sidebar navigation, and CRUD management for 6 entities (Categories, Products, Ingredients, Cost Price, Cost Price Ingredients, Modifiers). Neo-brutalist design system, Bahasa Indonesia UI, modal-based forms.
> 
> **Deliverables**:
> - Login page with JWT authentication
> - Dashboard layout with sidebar navigation
> - Categories CRUD (list + create/edit/delete via modal)
> - Products CRUD (list with pagination/search/filter/sort + create/edit/delete via modal)
> - Ingredients CRUD (list + create/edit/delete via modal)
> - Cost Price/HPP CRUD (list + create/edit/delete via modal)
> - Cost Price Ingredients CRUD (batch add + edit/delete via modal)
> - Modifiers CRUD (list + create/edit/delete via modal)
> 
> **Estimated Effort**: Large
> **Parallel Execution**: YES — 4 waves
> **Critical Path**: Task 1 → Task 2 → Task 3 → Task 4 → Task 5 → Tasks 6-8 → Tasks 9-12 → F1-F4

---

## Context

### Original Request
User wants to build all features defined in the API docs (`APII_DOCS.MD`) as an admin dashboard for Lentera POS.

### Interview Summary
**Key Discussions**:
- **App type**: Admin dashboard (CRUD management), not POS kasir
- **Language**: All UI in Bahasa Indonesia
- **Design**: Neo-brutalist design system from `DESIGN_SYSTEM.MD` (slate + cyan, flat corners, solid offset shadows)
- **Layout**: Sidebar left + content right
- **Form UX**: Modal/Dialog overlay (no page navigation for create/edit)
- **Landing page**: Redirect to Products after login
- **HTTP client**: TanStack Query + Axios
- **Forms**: React Hook Form + Zod
- **UI components**: shadcn/ui (re-themed to neo-brutalist)
- **Backend**: Deployed at `https://lentera-bun-hono.luthfiahmdf.workers.dev`
- **Tests**: No automated tests needed
- **Auth**: NextAuth.js + Credentials Provider (session via httpOnly cookie)
- **Credentials**: username `lenteraadmin` / password `lenteraadmin1428`

### Metis Review
**Identified Gaps** (addressed):
- **CORS validation**: Added as first task — smoke test API before any code
- **JWT expiry unknown**: Plan includes token decode check; fallback to redirect on 401
- **Response shapes undocumented for non-Product entities**: Smoke test will verify flat array vs paginated
- **Filter params undocumented for Modifiers/CostPriceIngredients**: Smoke test will verify; fallback to client-side filter
- **Cascade delete behavior unknown**: Simple confirmation dialog; show API error if delete fails
- **Form UX decided**: Modal/Dialog approach confirmed by user
- **Landing page decided**: Redirect to Products confirmed by user
- **Token storage decided**: NextAuth session (httpOnly cookie, secure)
- **Auth library**: NextAuth.js with Credentials Provider — login calls external API, token stored in session
- **Next.js 16 proxy.ts**: Explicit guardrail — must use `proxy.ts` not `middleware.ts`. NextAuth middleware wraps inside proxy.

---

## Work Objectives

### Core Objective
Build a complete admin dashboard for Lentera POS that enables CRUD management of all entities (Categories, Products, Ingredients, Cost Price, Cost Price Ingredients, Modifiers) with JWT authentication, neo-brutalist design, and Bahasa Indonesia UI.

### Concrete Deliverables
- `/login` — Login page
- `/dashboard/products` — Products list + CRUD modals (landing page)
- `/dashboard/categories` — Categories list + CRUD modals
- `/dashboard/ingredients` — Ingredients list + CRUD modals
- `/dashboard/cost-price` — Cost Price list + CRUD modals
- `/dashboard/cost-price-ingredients` — Cost Price Ingredients list + CRUD modals
- `/dashboard/modifiers` — Modifiers list + CRUD modals
- Sidebar navigation with all menu items
- Auth protection on all `/dashboard/*` routes
- Shared Axios instance with auth interceptors
- TanStack Query hooks for all entities
- Zod schemas for all entities
- shadcn/ui components re-themed to neo-brutalist

### Definition of Done
- [ ] All 7 pages render correctly with data from live API
- [ ] Login flow works end-to-end (login → dashboard → logout → login)
- [ ] All CRUD operations work (create, read, update, delete) for all 6 entities
- [ ] Products page has working pagination, search, category filter, and sort
- [ ] All UI text is in Bahasa Indonesia
- [ ] Neo-brutalist design applied consistently (flat corners, 2px borders, offset shadows)
- [ ] Unauthenticated access redirects to login
- [ ] 401 responses redirect to login

### Must Have
- NextAuth.js with Credentials Provider for authentication
- JWT access_token stored in NextAuth session (httpOnly cookie)
- Axios instance with auth header injection (token from NextAuth session) and 401 interceptor
- TanStack Query for all data fetching with cache invalidation on mutations
- React Hook Form + Zod for all forms
- shadcn/ui components re-themed to neo-brutalist
- Modal/Dialog for create/edit forms
- Confirmation dialog for delete actions
- Toast notifications for success/error feedback
- Loading states (spinner or skeleton) during data fetch
- Empty states with CTA when no data exists
- Responsive sidebar (collapse on mobile)
- Prices formatted as Rupiah (Rp 18.000)
- Timestamps formatted as human-readable dates (26 Apr 2026)
- Products: pagination, search by name, filter by category, sort by name/price/created_at

### Must NOT Have (Guardrails)
- NO dashboard overview/analytics page (no stats API exists)
- NO dark mode or theme switching (single theme only)
- NO user management (no register/profile/user list endpoints)
- NO image upload or product images (no upload endpoints)
- NO real-time updates or WebSocket
- NO internationalization framework (hardcode Bahasa Indonesia)
- NO role-based access control
- NO bulk operations (multi-select delete, bulk edit)
- NO export/download (CSV, Excel, PDF)
- NO form autosave or draft persistence
- NO keyboard shortcuts
- NO breadcrumb navigation
- NO search/filter for non-Product entities (API doesn't support it)
- NO nested CRUD (e.g., editing modifiers inline within product form)
- NO toast with undo (API has no soft-delete)
- NO dependency warnings on delete (no API for dependency counts)
- NO custom auth context or localStorage token management (NextAuth handles this)
- NO `middleware.ts` file (Next.js 16 uses `proxy.ts` — NextAuth middleware wraps inside proxy)
- NO inventing design tokens beyond `DESIGN_SYSTEM.MD`
- NO default shadcn/ui styling (every component must be re-themed)

---

## Verification Strategy

> **ZERO HUMAN INTERVENTION** — ALL verification is agent-executed. No exceptions.

### Test Decision
- **Infrastructure exists**: NO
- **Automated tests**: None (user decision)
- **Framework**: N/A

### QA Policy
Every task MUST include agent-executed QA scenarios.
Evidence saved to `.sisyphus/evidence/task-{N}-{scenario-slug}.{ext}`.

- **Frontend/UI**: Use Playwright — Navigate, interact, assert DOM, screenshot
- **API smoke tests**: Use Bash (curl) — Send requests, assert status + response fields
- **Build verification**: Use Bash — `bun run build`, `bun run lint`, check for errors

---

## Execution Strategy

### Parallel Execution Waves

```
Wave 1 (Foundation — must complete first):
├── Task 1: API smoke test + dependency install + env setup [quick]
├── Task 2: Design system setup (globals.css, fonts, theme tokens) [quick]
└── Task 3: Shared utilities (cn, Axios instance, Zod schemas, types) [quick]
    Note: Task 2 & 3 can run in parallel AFTER Task 1

Wave 2 (Core infrastructure — depends on Wave 1):
├── Task 4: shadcn/ui init + re-theme components [visual-engineering]
├── Task 5: Auth flow (NextAuth config, login page, proxy.ts) [deep]
└── Task 6: Dashboard layout (sidebar, shell, providers) [visual-engineering]
    Note: Task 4, 5, 6 can run in parallel

Wave 3 (CRUD pages — simple entities, depends on Wave 2):
├── Task 7: TanStack Query hooks + mutation hooks for all entities [unspecified-high]
├── Task 8: Categories CRUD page [unspecified-high]
├── Task 9: Ingredients CRUD page [unspecified-high]
└── Task 10: Products CRUD page (most complex — pagination/search/filter/sort) [deep]
    Note: Task 7 must complete before 8-10. Tasks 8, 9, 10 can run in parallel after 7.

Wave 4 (CRUD pages — relationship entities, depends on Wave 3):
├── Task 11: Cost Price CRUD page [unspecified-high]
├── Task 12: Cost Price Ingredients CRUD page [unspecified-high]
└── Task 13: Modifiers CRUD page [unspecified-high]
    Note: Tasks 11, 12, 13 can run in parallel

Wave FINAL (After ALL tasks — 4 parallel reviews, then user okay):
├── Task F1: Plan compliance audit (oracle)
├── Task F2: Code quality review (unspecified-high)
├── Task F3: Real manual QA (unspecified-high)
└── Task F4: Scope fidelity check (deep)
-> Present results -> Get explicit user okay
```

### Dependency Matrix

| Task | Depends On | Blocks | Wave |
|------|-----------|--------|------|
| 1 | - | 2, 3 | 1 |
| 2 | 1 | 4, 5, 6 | 1 |
| 3 | 1 | 4, 5, 6, 7 | 1 |
| 4 | 2, 3 | 8, 9, 10, 11, 12, 13 | 2 |
| 5 | 2, 3 | 6, 8, 9, 10, 11, 12, 13 | 2 |
| 6 | 2, 3, 5 | 8, 9, 10, 11, 12, 13 | 2 |
| 7 | 3 | 8, 9, 10, 11, 12, 13 | 3 |
| 8 | 4, 5, 6, 7 | 11, 12, 13 | 3 |
| 9 | 4, 5, 6, 7 | - | 3 |
| 10 | 4, 5, 6, 7 | - | 3 |
| 11 | 8 | - | 4 |
| 12 | 8, 9 | - | 4 |
| 13 | 8 | - | 4 |
| F1-F4 | ALL | - | FINAL |

### Agent Dispatch Summary

- **Wave 1**: **3 tasks** — T1 → `quick`, T2 → `quick`, T3 → `quick`
- **Wave 2**: **3 tasks** — T4 → `visual-engineering`, T5 → `deep`, T6 → `visual-engineering`
- **Wave 3**: **4 tasks** — T7 → `unspecified-high`, T8 → `unspecified-high`, T9 → `unspecified-high`, T10 → `deep`
- **Wave 4**: **3 tasks** — T11 → `unspecified-high`, T12 → `unspecified-high`, T13 → `unspecified-high`
- **FINAL**: **4 tasks** — F1 → `oracle`, F2 → `unspecified-high`, F3 → `unspecified-high`, F4 → `deep`

---

## TODOs

- [x] 1. API Smoke Test + Dependency Install + Environment Setup

  **What to do**:
  - Run curl commands against the live API to validate:
    - CORS headers: `curl -v -X OPTIONS https://lentera-bun-hono.luthfiahmdf.workers.dev/api/categories -H "Origin: http://localhost:3000" -H "Access-Control-Request-Method: GET" -H "Access-Control-Request-Headers: Authorization,Content-Type"` — verify `Access-Control-Allow-Origin` present
    - Login: `curl -X POST https://lentera-bun-hono.luthfiahmdf.workers.dev/api/login -H "Content-Type: application/json" -d '{"userName":"lenteraadmin","password":"lenteraadmin1428"}'` — verify `access_token` returned
    - Decode JWT: paste token into `jwt.io` or decode with node to check `exp` claim (token TTL)
    - Categories list shape: `curl https://lentera-bun-hono.luthfiahmdf.workers.dev/api/categories` — verify flat array `[...]`
    - Ingredients list shape: `curl https://lentera-bun-hono.luthfiahmdf.workers.dev/api/ingredients` — verify flat array or paginated
    - Modifiers filter: `curl "https://lentera-bun-hono.luthfiahmdf.workers.dev/api/modifiers?product_id=<id>" -H "Authorization: Bearer <token>"` — verify filter works
    - CostPriceIngredients filter: `curl "https://lentera-bun-hono.luthfiahmdf.workers.dev/api/costPriceIngredients?cost_price_id=<id>" -H "Authorization: Bearer <token>"` — verify filter works
    - Products pagination: `curl "https://lentera-bun-hono.luthfiahmdf.workers.dev/api/products?page=1&limit=5"` — verify `{ data: [...], pagination: {...} }`
  - Document ALL findings in `.sisyphus/evidence/task-1-api-smoke-test.md` — this is critical reference for all subsequent tasks
  - Install ALL dependencies in one command:
    ```bash
    bun add next-auth@beta axios @tanstack/react-query react-hook-form @hookform/resolvers zod class-variance-authority clsx tailwind-merge framer-motion sonner lucide-react
    ```
    Note: Use `next-auth@beta` for Next.js App Router compatibility (v5). Check `node_modules/next/dist/docs/` for any Next.js 16 specific guidance on auth.
  - Create `.env.local`:
    ```
    NEXTAUTH_URL=http://localhost:3000
    NEXTAUTH_SECRET=<generate-random-32-char-string>
    NEXT_PUBLIC_API_URL=https://lentera-bun-hono.luthfiahmdf.workers.dev
    ```
  - Add `.env.local` to `.gitignore` if not already there
  - Create `.env.example` with placeholder values (no secrets)

  **Must NOT do**:
  - Do NOT write any application code (components, pages, etc.) — this task is setup only
  - Do NOT install shadcn/ui yet (that's Task 4)
  - Do NOT skip the API smoke test — findings are critical for all subsequent tasks

  **Recommended Agent Profile**:
  - **Category**: `quick`
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: NO
  - **Parallel Group**: Wave 1 (first task, must complete before all others)
  - **Blocks**: Tasks 2, 3
  - **Blocked By**: None

  **References**:

  **API Documentation**:
  - `APII_DOCS.MD` — Complete API endpoint reference with request/response shapes

  **WHY Each Reference Matters**:
  - `APII_DOCS.MD` — Contains all endpoint URLs, auth header format, and expected response shapes to validate against

  **Acceptance Criteria**:

  **QA Scenarios:**

  ```
  Scenario: API is accessible and CORS allows browser requests
    Tool: Bash (curl)
    Preconditions: None
    Steps:
      1. curl -s -o /dev/null -w "%{http_code}" https://lentera-bun-hono.luthfiahmdf.workers.dev/api/categories
      2. Assert HTTP status is 200 (not 0, 403, or 500)
      3. curl -v -X OPTIONS https://lentera-bun-hono.luthfiahmdf.workers.dev/api/categories -H "Origin: http://localhost:3000" -H "Access-Control-Request-Method: GET" 2>&1 | grep -i "access-control-allow-origin"
      4. Assert Access-Control-Allow-Origin header is present
    Expected Result: API returns 200, CORS headers present
    Failure Indicators: Connection refused, 403, no CORS headers
    Evidence: .sisyphus/evidence/task-1-cors-check.txt

  Scenario: Login returns valid JWT
    Tool: Bash (curl)
    Preconditions: None
    Steps:
      1. curl -s -X POST https://lentera-bun-hono.luthfiahmdf.workers.dev/api/login -H "Content-Type: application/json" -d '{"userName":"lenteraadmin","password":"lenteraadmin1428"}'
      2. Assert response contains "access_token" field
      3. Decode JWT and check exp claim
    Expected Result: Response: { "access_token": "eyJ...", "message": "User logged in" }
    Failure Indicators: 401, missing access_token, malformed JWT
    Evidence: .sisyphus/evidence/task-1-login-test.txt

  Scenario: Dependencies installed successfully
    Tool: Bash
    Preconditions: After bun add command
    Steps:
      1. bun run build (should not error on missing deps)
      2. Check node_modules/next-auth exists
      3. Check node_modules/@tanstack/react-query exists
    Expected Result: All packages in node_modules, no install errors
    Failure Indicators: Missing packages, version conflicts
    Evidence: .sisyphus/evidence/task-1-deps-install.txt

  Scenario: Environment variables configured
    Tool: Bash
    Preconditions: After .env.local creation
    Steps:
      1. Verify .env.local exists with NEXTAUTH_URL, NEXTAUTH_SECRET, NEXT_PUBLIC_API_URL
      2. Verify .env.local is in .gitignore
      3. Verify .env.example exists with placeholder values
    Expected Result: All env vars present, .env.local gitignored
    Failure Indicators: Missing vars, .env.local tracked by git
    Evidence: .sisyphus/evidence/task-1-env-check.txt
  ```

  **Commit**: YES
  - Message: `chore: install dependencies and configure environment`
  - Files: `package.json, bun.lock, .env.local, .env.example, .gitignore, .sisyphus/evidence/task-1-*.txt`
  - Pre-commit: `bun install --frozen-lockfile` (verify lockfile)

- [x] 2. Design System Setup (globals.css, Fonts, Theme Tokens)

  **What to do**:
  - Replace the current `app/globals.css` content with the neo-brutalist design system:
    - Add `.tailwind` class with all 11 CSS custom properties from `DESIGN_SYSTEM.MD`
    - Add `@theme inline` block mapping CSS vars to Tailwind utilities
    - Add global transition rule for smooth theme switching
    - Import `tw-animate-css` (if compatible with Tailwind v4 — test first, skip if not)
  - Update `app/layout.tsx`:
    - Replace Geist fonts with the 5 fonts from `DESIGN_SYSTEM.MD` (Roboto Mono, Poppins, Viga, Plus Jakarta Sans, Inter)
    - Load via `next/font/google` with CSS variables
    - Apply `.tailwind` class to `<html>` element
    - Apply Roboto Mono as default body font via CSS variable
    - Set `lang="id"` on `<html>` for Bahasa Indonesia
  - Create `lib/utils.ts` with `cn()` utility:
    ```ts
    import { clsx, type ClassValue } from "clsx";
    import { twMerge } from "tailwind-merge";
    export function cn(...inputs: ClassValue[]) {
      return twMerge(clsx(inputs));
    }
    ```

  **Must NOT do**:
  - Do NOT add dark mode or theme switching
  - Do NOT modify the design tokens — copy exactly from `DESIGN_SYSTEM.MD`
  - Do NOT add fonts beyond the 5 specified
  - Do NOT remove the Tailwind CSS import

  **Recommended Agent Profile**:
  - **Category**: `quick`
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES (with Task 3, after Task 1)
  - **Parallel Group**: Wave 1 (with Task 3)
  - **Blocks**: Tasks 4, 5, 6
  - **Blocked By**: Task 1

  **References**:

  **Pattern References**:
  - `DESIGN_SYSTEM.MD:38-52` — Complete `.tailwind` CSS block with all 11 custom properties
  - `DESIGN_SYSTEM.MD:62-91` — `@theme inline` block for Tailwind v4
  - `DESIGN_SYSTEM.MD:110-140` — Font loading code with `next/font/google`
  - `DESIGN_SYSTEM.MD:219-229` — Global transition rule for theme switching
  - `DESIGN_SYSTEM.MD:304-311` — `cn()` utility implementation

  **Existing Files to Modify**:
  - `app/globals.css` — Replace content with design system tokens
  - `app/layout.tsx` — Replace fonts, add `.tailwind` class, set `lang="id"`

  **WHY Each Reference Matters**:
  - The CSS block and @theme inline are the EXACT tokens that all components will reference — must be pixel-perfect
  - Font loading must use CSS variables so components can reference `font-family: var(--font-roboto)` etc.
  - `cn()` is used by every shadcn/ui component and all custom components

  **Acceptance Criteria**:

  **QA Scenarios:**

  ```
  Scenario: Design tokens are applied correctly
    Tool: Playwright
    Preconditions: Dev server running (bun run dev)
    Steps:
      1. Navigate to http://localhost:3000
      2. Assert <html> element has class "tailwind"
      3. Assert <html> element has lang="id"
      4. Execute JS: getComputedStyle(document.documentElement).getPropertyValue('--background') 
      5. Assert value is "#f1f5f9" (or rgb equivalent)
      6. Execute JS: getComputedStyle(document.documentElement).getPropertyValue('--accent')
      7. Assert value is "#06b6d4" (or rgb equivalent)
      8. Take screenshot of the page
    Expected Result: All CSS custom properties resolve to correct values, page has slate-100 background
    Failure Indicators: CSS vars undefined, wrong colors, Geist font still showing
    Evidence: .sisyphus/evidence/task-2-design-tokens.png

  Scenario: Fonts loaded correctly
    Tool: Playwright
    Preconditions: Dev server running
    Steps:
      1. Navigate to http://localhost:3000
      2. Execute JS: getComputedStyle(document.body).fontFamily
      3. Assert font-family includes "Roboto Mono" (not "Geist")
      4. Check network tab for Google Fonts requests
    Expected Result: Roboto Mono is the default body font
    Failure Indicators: Geist font still applied, Google Fonts not loading
    Evidence: .sisyphus/evidence/task-2-fonts.png
  ```

  **Commit**: YES
  - Message: `style: setup neo-brutalist design system and fonts`
  - Files: `app/globals.css, app/layout.tsx, lib/utils.ts`

- [x] 3. Shared Utilities (Axios Instance, Zod Schemas, TypeScript Types)

  **What to do**:
  - Create `lib/axios.ts` — Shared Axios instance:
    - Base URL from `process.env.NEXT_PUBLIC_API_URL`
    - Request interceptor: inject `Authorization: Bearer <token>` header. Token must be retrieved from NextAuth session — use `getSession()` from `next-auth/react`
    - Response interceptor: on 401, call `signOut()` from `next-auth/react` to clear session and redirect to login
    - Export the configured instance as default
  - Create `lib/schemas/` directory with Zod schemas for ALL entities:
    - `lib/schemas/auth.ts` — `loginSchema: z.object({ userName: z.string().min(1, "Username wajib diisi"), password: z.string().min(1, "Password wajib diisi") })`
    - `lib/schemas/category.ts` — `categorySchema: z.object({ name: z.string().min(1, "Nama wajib diisi"), description: z.string().optional() })`
    - `lib/schemas/product.ts` — `productSchema: z.object({ category_id: z.string().uuid("Kategori wajib dipilih"), name: z.string().min(1, "Nama wajib diisi"), description: z.string().optional(), price: z.number().min(0, "Harga tidak boleh negatif"), friend_price: z.number().min(0).optional() })`
    - `lib/schemas/ingredient.ts` — `ingredientSchema: z.object({ name: z.string().min(1, "Nama wajib diisi"), price_per_gram: z.number().min(0), price_per_kg: z.number().min(0) })`
    - `lib/schemas/cost-price.ts` — `costPriceSchema: z.object({ product_id: z.string().uuid("Produk wajib dipilih") })`
    - `lib/schemas/cost-price-ingredient.ts` — `costPriceIngredientSchema` for batch POST: `z.object({ cost_price_id: z.string().uuid(), ingredients: z.array(z.object({ ingredient_id: z.string().uuid(), quantity_in_grams: z.number().positive("Jumlah harus lebih dari 0") })).min(1, "Minimal 1 bahan baku") })` and `costPriceIngredientUpdateSchema` for PUT: `z.object({ quantity_in_grams: z.number().positive() })`
    - `lib/schemas/modifier.ts` — `modifierSchema: z.object({ product_id: z.string().uuid("Produk wajib dipilih"), name: z.string().min(1, "Nama wajib diisi"), price: z.number().min(0, "Harga tidak boleh negatif") })`
  - Create `lib/types/` directory with TypeScript types for ALL API responses:
    - `lib/types/index.ts` — Export all types
    - Types must match API response shapes exactly (from `APII_DOCS.MD`):
      - `Category { id, name, description, created_at, updated_at }`
      - `Product { id, category_id, name, description, price, friend_price, category_name, created_at, updated_at }`
      - `ProductListResponse { data: Product[], pagination: { page, limit, total, totalPages } }`
      - `Ingredient { id, name, price_per_gram, price_per_kg, created_at, updated_at }`
      - `CostPrice { id, product_id, total_price, created_at, updated_at }`
      - `CostPriceIngredient { id, cost_price_id, ingredient_id, quantity_in_grams }`
      - `Modifier { id, product_id, name, price, created_at, updated_at }`
      - `LoginResponse { access_token, message }`
      - `ApiError { message }`
  - Create `lib/format.ts` — Formatting utilities:
    - `formatRupiah(price: number): string` — Format as "Rp 18.000" using `Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 })`
    - `formatDate(timestamp: number): string` — Format Unix timestamp to "26 Apr 2026" using `new Date(timestamp).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })`. Note: check Task 1 smoke test results to determine if timestamps are seconds or milliseconds — if 10 digits, multiply by 1000.

  **Must NOT do**:
  - Do NOT create TanStack Query hooks here (that's Task 7)
  - Do NOT create UI components
  - Do NOT add business logic beyond validation
  - Do NOT hardcode the API base URL — use env var

  **Recommended Agent Profile**:
  - **Category**: `quick`
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES (with Task 2, after Task 1)
  - **Parallel Group**: Wave 1 (with Task 2)
  - **Blocks**: Tasks 4, 5, 6, 7
  - **Blocked By**: Task 1

  **References**:

  **API Documentation**:
  - `APII_DOCS.MD:17-31` — Login request/response shape
  - `APII_DOCS.MD:47-77` — Category request/response shapes
  - `APII_DOCS.MD:107-156` — Product request/response shapes (including pagination)
  - `APII_DOCS.MD:172-192` — Ingredient request/response shapes
  - `APII_DOCS.MD:208-224` — Cost Price request/response shapes
  - `APII_DOCS.MD:239-268` — Cost Price Ingredient request/response shapes
  - `APII_DOCS.MD:285-303` — Modifier request/response shapes
  - `APII_DOCS.MD:309-320` — Error format

  **External References**:
  - NextAuth.js v5 docs — `getSession()` for client-side token access
  - Zod docs — Schema definition and validation message customization

  **WHY Each Reference Matters**:
  - API docs define the EXACT shape of every request body and response — types and schemas must match 1:1
  - Error format determines how Axios interceptor parses error responses

  **Acceptance Criteria**:

  **QA Scenarios:**

  ```
  Scenario: Axios instance configured correctly
    Tool: Bash (bun)
    Preconditions: Dependencies installed
    Steps:
      1. Run: bun run build — verify no TypeScript errors in lib/axios.ts
      2. Verify lib/axios.ts exports a configured Axios instance
      3. Verify base URL reads from NEXT_PUBLIC_API_URL env var
    Expected Result: Build passes, Axios instance exports correctly
    Failure Indicators: TypeScript errors, missing env var reference
    Evidence: .sisyphus/evidence/task-3-axios-build.txt

  Scenario: Zod schemas validate correctly
    Tool: Bash (bun eval)
    Preconditions: Dependencies installed
    Steps:
      1. Create a temp test script that imports each schema and runs .parse() with valid data
      2. Verify loginSchema rejects empty userName: loginSchema.safeParse({ userName: "", password: "test" }) → success: false
      3. Verify productSchema rejects negative price: productSchema.safeParse({ ...validProduct, price: -1 }) → success: false
      4. Verify categorySchema accepts valid data: categorySchema.safeParse({ name: "Minuman" }) → success: true
    Expected Result: All schemas validate/reject correctly with Bahasa Indonesia error messages
    Failure Indicators: Wrong validation rules, English error messages, missing schemas
    Evidence: .sisyphus/evidence/task-3-schema-validation.txt

  Scenario: Format utilities work correctly
    Tool: Bash (bun eval)
    Preconditions: Dependencies installed
    Steps:
      1. Import formatRupiah, call formatRupiah(18000) → assert contains "18.000" and "Rp"
      2. Import formatDate, call formatDate(1710000000) or formatDate(1710000000000) → assert readable date string
    Expected Result: formatRupiah(18000) = "Rp 18.000", formatDate returns "26 Apr 2026" style
    Failure Indicators: Wrong format, NaN, undefined
    Evidence: .sisyphus/evidence/task-3-format-utils.txt
  ```

  **Commit**: YES
  - Message: `feat: add shared utilities (axios, schemas, types, formatters)`
  - Files: `lib/axios.ts, lib/schemas/*.ts, lib/types/index.ts, lib/format.ts`

- [x] 4. shadcn/ui Init + Re-theme Components to Neo-Brutalist

  **What to do**:
  - Initialize shadcn/ui: `bunx shadcn@latest init` — select Tailwind CSS, configure paths
  - Install and customize these shadcn/ui components (ALL must be re-themed to neo-brutalist):
    - `Button` — Override with CVA variants from `DESIGN_SYSTEM.MD:316-339` (default, noShadow, neutral, reverse, destructive + sizes)
    - `Card` — Override with CVA variants from `DESIGN_SYSTEM.MD:346-395`
    - `Dialog` — Re-theme: `rounded-base` (0px), `border-2 border-border`, `shadow-shadow`, `bg-secondary-background`
    - `Input` — Re-theme: `rounded-base`, `border-2 border-border`, `bg-secondary-background`, `focus:ring-ring`, `font-base`
    - `Label` — Re-theme: `font-base`, `text-foreground`
    - `Select` — Re-theme: `rounded-base`, `border-2 border-border`, `bg-secondary-background`
    - `Table` — Re-theme: `border-2 border-border`, `rounded-base`, rows with `border-b border-border`
    - `Textarea` — Re-theme: same as Input
    - `Separator` — Re-theme: `bg-border`
    - `Badge` — Re-theme: `rounded-base`, `border-2 border-border`, `font-base`
    - `Skeleton` — Re-theme: `rounded-base`, `bg-muted/20`
  - Install `sonner` toast component: `bunx shadcn@latest add sonner` — re-theme toasts to neo-brutalist
  - Every component MUST have:
    - `rounded-base` (0px border-radius) — NO rounded corners anywhere
    - `border-2 border-border` on interactive containers
    - `font-base` (500 weight) for text
    - Colors from CSS custom properties (not hardcoded hex)

  **Must NOT do**:
  - Do NOT keep default shadcn/ui rounded corners (`rounded-md`, `rounded-lg`)
  - Do NOT keep default shadcn/ui shadows (`shadow-sm`, `shadow-lg`)
  - Do NOT add components beyond what's listed above
  - Do NOT create new CVA variants beyond what's in `DESIGN_SYSTEM.MD`

  **Recommended Agent Profile**:
  - **Category**: `visual-engineering`
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES (with Tasks 5, 6)
  - **Parallel Group**: Wave 2
  - **Blocks**: Tasks 8, 9, 10, 11, 12, 13
  - **Blocked By**: Tasks 2, 3

  **References**:

  **Pattern References**:
  - `DESIGN_SYSTEM.MD:316-339` — Button CVA variants (default, noShadow, neutral, reverse, destructive) and sizes
  - `DESIGN_SYSTEM.MD:346-395` — Card CVA variants and shadow options
  - `DESIGN_SYSTEM.MD:96-101` — Tailwind utility class mapping (bg-main, text-foreground, etc.)
  - `DESIGN_SYSTEM.MD:196-208` — Border radius (0px) and shadow (4px 4px 0px) specs
  - `lib/utils.ts` — `cn()` utility (created in Task 2)

  **WHY Each Reference Matters**:
  - Button and Card variants are EXACT CVA definitions — copy the class strings precisely
  - The utility mapping shows which Tailwind classes correspond to which CSS vars
  - Every shadcn component must be audited against these specs

  **Acceptance Criteria**:

  **QA Scenarios:**

  ```
  Scenario: Button component renders with neo-brutalist style
    Tool: Playwright
    Preconditions: Dev server running, create a temp test page with all Button variants
    Steps:
      1. Navigate to test page
      2. Assert Button has border-radius: 0px (computed style)
      3. Assert Button has border-width: 2px
      4. Assert Button has box-shadow matching "4px 4px 0px 0px" pattern
      5. Hover over Button — assert translate transform applied and shadow removed
      6. Screenshot all variants (default, noShadow, neutral, reverse, destructive)
    Expected Result: All buttons have flat corners, 2px borders, offset shadow, hover shift effect
    Failure Indicators: Rounded corners, blur shadows, no hover effect
    Evidence: .sisyphus/evidence/task-4-button-variants.png

  Scenario: Dialog component renders with neo-brutalist style
    Tool: Playwright
    Preconditions: Dev server running, create temp page with Dialog
    Steps:
      1. Open dialog
      2. Assert dialog overlay has background matching --overlay token
      3. Assert dialog content has border-radius: 0px
      4. Assert dialog content has border-width: 2px
      5. Assert dialog content has white background (--secondary-background)
      6. Screenshot
    Expected Result: Dialog has flat corners, 2px border, white bg, semi-transparent overlay
    Failure Indicators: Rounded corners, no border, wrong background
    Evidence: .sisyphus/evidence/task-4-dialog-style.png

  Scenario: Input component renders with neo-brutalist style
    Tool: Playwright
    Preconditions: Dev server running
    Steps:
      1. Assert Input has border-radius: 0px
      2. Assert Input has border-width: 2px
      3. Focus Input — assert ring/outline appears
      4. Screenshot
    Expected Result: Input has flat corners, 2px border, visible focus ring
    Failure Indicators: Rounded corners, 1px border, no focus indicator
    Evidence: .sisyphus/evidence/task-4-input-style.png
  ```

  **Commit**: YES
  - Message: `feat: init shadcn/ui with neo-brutalist theme`
  - Files: `components/ui/*.tsx, components.json`

- [x] 5. Auth Flow (NextAuth Config, Login Page, Route Protection)

  **What to do**:
  - **IMPORTANT**: Read `node_modules/next/dist/docs/` first for Next.js 16 specific auth guidance
  - Create NextAuth configuration `lib/auth.ts`:
    - Use Credentials Provider
    - `authorize()` function calls `POST ${NEXT_PUBLIC_API_URL}/api/login` with userName + password
    - On success: return user object with `access_token` from API response
    - On failure: return null (NextAuth shows error)
    - JWT callback: store `access_token` in the JWT token
    - Session callback: expose `access_token` in the session object so client components can access it
    - Extend NextAuth types to include `access_token` on Session and JWT
  - Create NextAuth API route `app/api/auth/[...nextauth]/route.ts`:
    - Import and export handlers from `lib/auth.ts`
  - Create login page `app/login/page.tsx`:
    - Client component (`"use client"`)
    - Form with userName and password fields using React Hook Form + Zod (`loginSchema` from Task 3)
    - Submit calls `signIn("credentials", { userName, password, redirect: false })`
    - On success: `router.push("/dashboard/products")`
    - On error: show "Username atau password salah" error message
    - Empty field validation: "Username wajib diisi", "Password wajib diisi"
    - Neo-brutalist styled: centered card, offset shadow, flat corners
    - "Lentera POS" title/branding at top
    - Loading state on submit button (disable + spinner)
    - All text in Bahasa Indonesia
  - Create route protection `proxy.ts` (NOT `middleware.ts` — Next.js 16):
    - Export function named `proxy` (NOT `middleware`)
    - Check for NextAuth session
    - Unauthenticated requests to `/dashboard/*` → redirect to `/login`
    - Authenticated requests to `/login` → redirect to `/dashboard/products`
    - Allow `/api/auth/*` routes through (NextAuth needs these)
    - Config matcher: `["/dashboard/:path*", "/login"]`
  - Create `SessionProvider` wrapper component for client-side session access:
    - `components/providers/session-provider.tsx` — wraps `SessionProvider` from `next-auth/react`
    - Add to root layout

  **Must NOT do**:
  - Do NOT use `middleware.ts` filename — MUST be `proxy.ts` with `export function proxy`
  - Do NOT store token in localStorage (NextAuth handles session)
  - Do NOT create custom auth context (use NextAuth's `useSession`)
  - Do NOT add OAuth providers (Credentials only)
  - Do NOT add registration/signup functionality

  **Recommended Agent Profile**:
  - **Category**: `deep`
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES (with Tasks 4, 6)
  - **Parallel Group**: Wave 2
  - **Blocks**: Tasks 6, 8, 9, 10, 11, 12, 13
  - **Blocked By**: Tasks 2, 3

  **References**:

  **API Documentation**:
  - `APII_DOCS.MD:13-31` — Login endpoint: POST /api/login, request body `{ userName, password }`, response `{ access_token, message }`
  - `APII_DOCS.MD:7-11` — Auth header format: `Authorization: Bearer <access_token>`

  **Schema References**:
  - `lib/schemas/auth.ts` — `loginSchema` (created in Task 3) for form validation

  **Design References**:
  - `DESIGN_SYSTEM.MD:316-339` — Button variants for submit button
  - `DESIGN_SYSTEM.MD:346-395` — Card variant for login card container
  - `DESIGN_SYSTEM.MD:246-260` — Framer Motion entrance animation for login card

  **External References**:
  - NextAuth.js v5 docs — Credentials Provider setup, JWT/Session callbacks, type extension
  - `node_modules/next/dist/docs/` — Next.js 16 specific guidance (MUST READ per AGENTS.md)

  **WHY Each Reference Matters**:
  - Login endpoint shape determines the `authorize()` function implementation
  - Auth header format determines how `access_token` is stored and injected
  - `loginSchema` provides form validation with Bahasa Indonesia messages
  - Design refs ensure login page matches neo-brutalist aesthetic
  - Next.js 16 docs may have breaking changes for auth/middleware patterns

  **Acceptance Criteria**:

  **QA Scenarios:**

  ```
  Scenario: Login with valid credentials succeeds
    Tool: Playwright
    Preconditions: Dev server running, not logged in
    Steps:
      1. Navigate to http://localhost:3000/login
      2. Fill input[name="userName"] with "lenteraadmin"
      3. Fill input[name="password"] with "lenteraadmin1428"
      4. Click button[type="submit"]
      5. Wait for navigation (timeout: 10s)
      6. Assert URL is http://localhost:3000/dashboard/products
    Expected Result: Redirected to /dashboard/products after successful login
    Failure Indicators: Stays on /login, error message shown, network error
    Evidence: .sisyphus/evidence/task-5-login-success.png

  Scenario: Login with invalid credentials shows error
    Tool: Playwright
    Preconditions: Dev server running
    Steps:
      1. Navigate to http://localhost:3000/login
      2. Fill input[name="userName"] with "wronguser"
      3. Fill input[name="password"] with "wrongpass"
      4. Click button[type="submit"]
      5. Wait 3s
      6. Assert text "Username atau password salah" is visible on page
      7. Assert URL is still /login
    Expected Result: Error message displayed, stays on login page
    Failure Indicators: No error shown, redirected anyway, crash
    Evidence: .sisyphus/evidence/task-5-login-error.png

  Scenario: Empty form shows validation errors
    Tool: Playwright
    Preconditions: Dev server running
    Steps:
      1. Navigate to http://localhost:3000/login
      2. Click button[type="submit"] without filling any fields
      3. Assert text "Username wajib diisi" is visible
      4. Assert text "Password wajib diisi" is visible
    Expected Result: Both validation messages shown in Bahasa Indonesia
    Failure Indicators: No validation, English messages, form submits
    Evidence: .sisyphus/evidence/task-5-login-validation.png

  Scenario: Unauthenticated access redirects to login
    Tool: Playwright
    Preconditions: Dev server running, clear all cookies/session
    Steps:
      1. Clear browser cookies
      2. Navigate to http://localhost:3000/dashboard/products
      3. Assert URL redirected to /login (or contains /login)
    Expected Result: Redirected to /login
    Failure Indicators: Dashboard page loads without auth
    Evidence: .sisyphus/evidence/task-5-auth-redirect.png

  Scenario: Authenticated access to /login redirects to dashboard
    Tool: Playwright
    Preconditions: Dev server running, logged in
    Steps:
      1. Login first (fill credentials, submit)
      2. Navigate to http://localhost:3000/login
      3. Assert URL redirected to /dashboard/products
    Expected Result: Redirected to /dashboard/products
    Failure Indicators: Login page shown while authenticated
    Evidence: .sisyphus/evidence/task-5-auth-login-redirect.png
  ```

  **Commit**: YES
  - Message: `feat: implement NextAuth auth flow (login, session, proxy)`
  - Files: `lib/auth.ts, app/api/auth/[...nextauth]/route.ts, app/login/page.tsx, proxy.ts, components/providers/session-provider.tsx, app/layout.tsx`

- [x] 6. Dashboard Layout (Sidebar Navigation, Shell, Providers)

  **What to do**:
  - Create dashboard layout `app/dashboard/layout.tsx`:
    - Wraps all `/dashboard/*` pages
    - Two-column layout: sidebar left (fixed width ~250px) + content area right (flex-1)
    - Add `QueryClientProvider` from TanStack Query (create `lib/query-client.ts` with shared QueryClient)
    - Add `Toaster` from sonner for toast notifications
    - Content area has padding and max-width for readability
  - Create sidebar component `components/sidebar.tsx`:
    - Client component (`"use client"`) for active state tracking
    - Logo/brand: "Lentera POS" at top
    - Navigation menu items (all in Bahasa Indonesia):
      - "Produk" → `/dashboard/products` (icon: Package or ShoppingBag from lucide-react)
      - "Kategori" → `/dashboard/categories` (icon: FolderOpen or Tag)
      - "Bahan Baku" → `/dashboard/ingredients` (icon: Beaker or FlaskConical)
      - "Harga Pokok" → `/dashboard/cost-price` (icon: Calculator or Receipt)
      - "Bahan HPP" → `/dashboard/cost-price-ingredients` (icon: ListChecks or ClipboardList)
      - "Modifier" → `/dashboard/modifiers` (icon: Settings or Sliders)
    - Active menu item highlighted with accent color (`bg-accent text-white` or similar neo-brutalist treatment)
    - Logout button at bottom: calls `signOut()` from `next-auth/react`, redirects to `/login`
    - Neo-brutalist styling: `border-r-2 border-border`, `bg-secondary-background`
  - Mobile responsive:
    - On `md` and below: sidebar hidden by default
    - Hamburger button in top bar to toggle sidebar
    - Sidebar slides in as overlay on mobile (use Framer Motion for slide animation)
    - Close on menu item click (mobile only)
  - Create top bar for mobile `components/top-bar.tsx`:
    - Only visible on mobile (`md:hidden`)
    - Hamburger menu button + "Lentera POS" title
    - Neo-brutalist styled: `border-b-2 border-border`

  **Must NOT do**:
  - Do NOT add breadcrumbs
  - Do NOT add a dashboard overview/home page (sidebar links go directly to entity pages)
  - Do NOT add user profile/avatar in sidebar
  - Do NOT add notification bell or badge counts
  - Do NOT add search bar in sidebar/top bar

  **Recommended Agent Profile**:
  - **Category**: `visual-engineering`
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES (with Tasks 4, 5 — but needs Task 5 for signOut)
  - **Parallel Group**: Wave 2
  - **Blocks**: Tasks 8, 9, 10, 11, 12, 13
  - **Blocked By**: Tasks 2, 3, 5

  **References**:

  **Design References**:
  - `DESIGN_SYSTEM.MD:38-52` — Color tokens for sidebar (--secondary-background, --border, --accent)
  - `DESIGN_SYSTEM.MD:240-283` — Framer Motion patterns for sidebar slide animation
  - `DESIGN_SYSTEM.MD:316-339` — Button variants for logout button and hamburger

  **External References**:
  - NextAuth.js — `signOut()` for logout functionality
  - TanStack Query — `QueryClientProvider` setup
  - lucide-react — Icon components for menu items
  - Framer Motion — `AnimatePresence` for mobile sidebar slide

  **WHY Each Reference Matters**:
  - Color tokens ensure sidebar matches the design system exactly
  - Framer Motion patterns ensure consistent animation style across the app
  - signOut() integration is critical for the logout button

  **Acceptance Criteria**:

  **QA Scenarios:**

  ```
  Scenario: Sidebar displays all menu items in Bahasa Indonesia
    Tool: Playwright
    Preconditions: Dev server running, logged in
    Steps:
      1. Navigate to http://localhost:3000/dashboard/products
      2. Assert sidebar contains text "Produk"
      3. Assert sidebar contains text "Kategori"
      4. Assert sidebar contains text "Bahan Baku"
      5. Assert sidebar contains text "Harga Pokok"
      6. Assert sidebar contains text "Bahan HPP"
      7. Assert sidebar contains text "Modifier"
      8. Assert sidebar contains "Lentera POS" branding
      9. Screenshot
    Expected Result: All 6 menu items visible with correct Bahasa Indonesia labels
    Failure Indicators: Missing items, English labels, no branding
    Evidence: .sisyphus/evidence/task-6-sidebar-menu.png

  Scenario: Active menu item is highlighted
    Tool: Playwright
    Preconditions: Logged in, on /dashboard/products
    Steps:
      1. Assert "Produk" menu item has distinct styling (accent color or different background)
      2. Click "Kategori" in sidebar
      3. Assert URL is /dashboard/categories
      4. Assert "Kategori" is now highlighted, "Produk" is not
    Expected Result: Active item visually distinct, navigation works
    Failure Indicators: No highlight, wrong page, broken navigation
    Evidence: .sisyphus/evidence/task-6-sidebar-active.png

  Scenario: Sidebar collapses on mobile
    Tool: Playwright
    Preconditions: Logged in
    Steps:
      1. Set viewport to 375x812 (mobile)
      2. Assert sidebar is NOT visible
      3. Assert hamburger button IS visible
      4. Click hamburger button
      5. Assert sidebar slides in (visible)
      6. Click "Kategori" menu item
      7. Assert sidebar closes, URL is /dashboard/categories
    Expected Result: Sidebar hidden on mobile, toggleable via hamburger, closes on nav
    Failure Indicators: Sidebar always visible on mobile, no hamburger, doesn't close
    Evidence: .sisyphus/evidence/task-6-sidebar-mobile.png

  Scenario: Logout works
    Tool: Playwright
    Preconditions: Logged in
    Steps:
      1. Click logout button in sidebar
      2. Wait for navigation (timeout: 5s)
      3. Assert URL is /login
      4. Navigate to /dashboard/products
      5. Assert redirected back to /login (session cleared)
    Expected Result: Logged out, session cleared, redirected to login
    Failure Indicators: Still logged in, session persists
    Evidence: .sisyphus/evidence/task-6-logout.png
  ```

  **Commit**: YES
  - Message: `feat: add dashboard layout with sidebar navigation`
  - Files: `app/dashboard/layout.tsx, components/sidebar.tsx, components/top-bar.tsx, lib/query-client.ts`

- [x] 7. TanStack Query Hooks + Mutation Hooks for All Entities

  **What to do**:
  - Create `lib/queries/categories.ts`:
    - `useCategories()` — `useQuery` fetching `GET /api/categories`, returns `Category[]`
    - `useCategory(id)` — `useQuery` fetching `GET /api/categories/:id`, returns `Category`
    - `useCreateCategory()` — `useMutation` calling `POST /api/categories`, invalidates `["categories"]` on success
    - `useUpdateCategory()` — `useMutation` calling `PUT /api/categories/:id`, invalidates `["categories"]` on success
    - `useDeleteCategory()` — `useMutation` calling `DELETE /api/categories/:id`, invalidates `["categories"]` on success
  - Create `lib/queries/products.ts`:
    - `useProducts(params)` — `useQuery` fetching `GET /api/products` with query params (page, limit, category_id, search, min_price, max_price, sort_by, sort_order), returns `ProductListResponse`
    - `useProduct(id)` — `useQuery` fetching `GET /api/products/:id`, returns `Product`
    - `useCreateProduct()` — `useMutation` calling `POST /api/products`, invalidates `["products"]` on success
    - `useUpdateProduct()` — `useMutation` calling `PUT /api/products/:id`, invalidates `["products"]` on success
    - `useDeleteProduct()` — `useMutation` calling `DELETE /api/products/:id`, invalidates `["products"]` on success
  - Create `lib/queries/ingredients.ts`:
    - Same pattern as categories: `useIngredients()`, `useIngredient(id)`, `useCreateIngredient()`, `useUpdateIngredient()`, `useDeleteIngredient()`
  - Create `lib/queries/cost-price.ts`:
    - Same pattern: `useCostPrices()`, `useCostPrice(id)`, `useCreateCostPrice()`, `useUpdateCostPrice()`, `useDeleteCostPrice()`
  - Create `lib/queries/cost-price-ingredients.ts`:
    - `useCostPriceIngredients(costPriceId?)` — `useQuery` fetching `GET /api/costPriceIngredients` (with optional `?cost_price_id=` filter if API supports it — check Task 1 smoke test results)
    - `useCreateCostPriceIngredients()` — `useMutation` calling `POST /api/costPriceIngredients` (batch), invalidates `["costPriceIngredients"]` and `["costPrices"]` (total_price may change)
    - `useUpdateCostPriceIngredient()` — `useMutation` calling `PUT /api/costPriceIngredients/:id`, invalidates both
    - `useDeleteCostPriceIngredient()` — `useMutation` calling `DELETE /api/costPriceIngredients/:id`, invalidates both
  - Create `lib/queries/modifiers.ts`:
    - `useModifiers(productId?)` — `useQuery` fetching `GET /api/modifiers` (with optional `?product_id=` filter if API supports it — check Task 1 smoke test results)
    - `useModifier(id)`, `useCreateModifier()`, `useUpdateModifier()`, `useDeleteModifier()`
  - ALL hooks must:
    - Use the shared Axios instance from `lib/axios.ts`
    - Use types from `lib/types/index.ts`
    - Handle auth token injection via Axios interceptor (token from NextAuth session)
    - Show toast on mutation success: `toast.success("... berhasil ...")` (Bahasa Indonesia)
    - Show toast on mutation error: `toast.error(error.response?.data?.message || "Terjadi kesalahan")`

  **Must NOT do**:
  - Do NOT create UI components in this task
  - Do NOT add optimistic updates (keep it simple — invalidate and refetch)
  - Do NOT add infinite scroll or virtual scrolling

  **Recommended Agent Profile**:
  - **Category**: `unspecified-high`
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: NO (must complete before CRUD pages)
  - **Parallel Group**: Wave 3 (first in wave, blocks 8-10)
  - **Blocks**: Tasks 8, 9, 10, 11, 12, 13
  - **Blocked By**: Task 3

  **References**:

  **Type References**:
  - `lib/types/index.ts` — All entity types (created in Task 3)
  - `lib/axios.ts` — Shared Axios instance (created in Task 3)

  **API Documentation**:
  - `APII_DOCS.MD:36-43` — Categories endpoints table
  - `APII_DOCS.MD:84-103` — Products endpoints + query params
  - `APII_DOCS.MD:163-169` — Ingredients endpoints
  - `APII_DOCS.MD:198-204` — Cost Price endpoints
  - `APII_DOCS.MD:230-235` — Cost Price Ingredients endpoints
  - `APII_DOCS.MD:274-280` — Modifiers endpoints
  - `.sisyphus/evidence/task-1-api-smoke-test.md` — Actual API response shapes and filter param support

  **WHY Each Reference Matters**:
  - Types ensure hooks return correctly typed data
  - API docs define exact endpoints, methods, and query params
  - Smoke test results determine if filter params work for modifiers/cost-price-ingredients

  **Acceptance Criteria**:

  **QA Scenarios:**

  ```
  Scenario: Query hooks build without TypeScript errors
    Tool: Bash
    Preconditions: All dependencies installed, types created
    Steps:
      1. Run: bun run build
      2. Assert no TypeScript errors in lib/queries/*.ts
    Expected Result: Build passes cleanly
    Failure Indicators: Type errors, missing imports
    Evidence: .sisyphus/evidence/task-7-build.txt

  Scenario: Categories hooks fetch data correctly
    Tool: Playwright
    Preconditions: Dev server running, logged in, create temp test page that uses useCategories()
    Steps:
      1. Navigate to test page
      2. Assert categories data is displayed (not loading forever, not error)
      3. Verify data matches what curl returns from API
    Expected Result: Categories loaded from API and displayed
    Failure Indicators: Loading spinner forever, 401 error, empty data when API has data
    Evidence: .sisyphus/evidence/task-7-categories-hook.png
  ```

  **Commit**: YES
  - Message: `feat: add TanStack Query hooks for all entities`
  - Files: `lib/queries/*.ts`

- [x] 8. Categories CRUD Page

  **What to do**:
  - Create `app/dashboard/categories/page.tsx` — Categories management page:
    - Page title: `<h1>Kategori</h1>` with `font-heading` (700 weight)
    - "Tambah Kategori" button (top right) — opens create modal
    - Data table using shadcn/ui Table component:
      - Columns: Nama, Deskripsi, Dibuat, Aksi
      - "Dibuat" column: formatted date using `formatDate()` from `lib/format.ts`
      - "Aksi" column: Edit button (pencil icon) + Delete button (trash icon)
      - Edit button opens edit modal pre-filled with category data
      - Delete button opens confirmation dialog
    - Loading state: skeleton rows while data fetches
    - Empty state: "Belum ada kategori. Klik 'Tambah Kategori' untuk memulai." with CTA button
    - Error state: "Gagal memuat data. Silakan coba lagi." with retry button
  - Create category form modal `components/categories/category-form-dialog.tsx`:
    - Uses shadcn/ui Dialog component
    - React Hook Form + Zod (`categorySchema` from Task 3)
    - Fields: Nama (Input, required), Deskripsi (Textarea, optional)
    - Submit button: "Simpan" (disabled during mutation, shows loading)
    - Cancel button: "Batal"
    - On create success: toast "Kategori berhasil ditambahkan", close modal, list refreshes
    - On edit success: toast "Kategori berhasil diperbarui", close modal, list refreshes
    - On error: toast with API error message
    - Validation errors shown below each field in red text
  - Create delete confirmation dialog `components/categories/category-delete-dialog.tsx`:
    - Uses shadcn/ui Dialog
    - Text: "Apakah Anda yakin ingin menghapus kategori ini?"
    - "Hapus" button (destructive variant) + "Batal" button
    - On success: toast "Kategori berhasil dihapus", list refreshes
    - On error: toast with API error message (e.g., if category has products)
  - Framer Motion entrance animation on page load (opacity 0→1, y 20→0)

  **Must NOT do**:
  - Do NOT add search/filter (API doesn't support it for categories)
  - Do NOT add pagination (categories are a flat array)
  - Do NOT add inline editing
  - Do NOT add drag-to-reorder

  **Recommended Agent Profile**:
  - **Category**: `unspecified-high`
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES (with Tasks 9, 10 — after Task 7)
  - **Parallel Group**: Wave 3
  - **Blocks**: Tasks 11, 12, 13 (they reuse the CRUD pattern established here)
  - **Blocked By**: Tasks 4, 5, 6, 7

  **References**:

  **Query References**:
  - `lib/queries/categories.ts` — `useCategories()`, `useCreateCategory()`, `useUpdateCategory()`, `useDeleteCategory()` (created in Task 7)

  **Schema References**:
  - `lib/schemas/category.ts` — `categorySchema` for form validation (created in Task 3)

  **Type References**:
  - `lib/types/index.ts` — `Category` type (created in Task 3)

  **Component References**:
  - `components/ui/table.tsx` — shadcn Table (created in Task 4)
  - `components/ui/dialog.tsx` — shadcn Dialog (created in Task 4)
  - `components/ui/button.tsx` — shadcn Button with neo-brutalist variants (created in Task 4)
  - `components/ui/input.tsx` — shadcn Input (created in Task 4)
  - `components/ui/textarea.tsx` — shadcn Textarea (created in Task 4)

  **Utility References**:
  - `lib/format.ts` — `formatDate()` for timestamp display (created in Task 3)

  **Design References**:
  - `DESIGN_SYSTEM.MD:246-260` — Framer Motion entrance animation pattern

  **WHY Each Reference Matters**:
  - Query hooks provide all data fetching and mutation logic — page just calls them
  - Schema provides form validation with Bahasa Indonesia error messages
  - UI components are already neo-brutalist themed — just compose them
  - This page establishes the CRUD pattern that Tasks 9-13 will follow

  **Acceptance Criteria**:

  **QA Scenarios:**

  ```
  Scenario: Categories list loads and displays data
    Tool: Playwright
    Preconditions: Dev server running, logged in, at least 1 category exists in API
    Steps:
      1. Navigate to http://localhost:3000/dashboard/categories
      2. Assert page heading "Kategori" is visible
      3. Assert table has at least 1 row with category data
      4. Assert columns show: name, description, date, action buttons
      5. Screenshot
    Expected Result: Table displays categories from API with correct columns
    Failure Indicators: Empty table when data exists, loading forever, error state
    Evidence: .sisyphus/evidence/task-8-categories-list.png

  Scenario: Create new category via modal
    Tool: Playwright
    Preconditions: Logged in, on categories page
    Steps:
      1. Click "Tambah Kategori" button
      2. Assert dialog/modal opens
      3. Fill input[name="name"] with "Makanan Ringan"
      4. Fill textarea[name="description"] with "Snack dan camilan"
      5. Click "Simpan" button
      6. Assert toast "Kategori berhasil ditambahkan" appears
      7. Assert modal closes
      8. Assert "Makanan Ringan" appears in the table
    Expected Result: Category created, modal closes, table refreshes with new item
    Failure Indicators: Modal doesn't close, no toast, item not in table
    Evidence: .sisyphus/evidence/task-8-categories-create.png

  Scenario: Edit category via modal
    Tool: Playwright
    Preconditions: Logged in, at least 1 category exists
    Steps:
      1. Click edit button (pencil icon) on first table row
      2. Assert modal opens with pre-filled data
      3. Change name to "Makanan Berat"
      4. Click "Simpan"
      5. Assert toast "Kategori berhasil diperbarui" appears
      6. Assert table shows updated name
    Expected Result: Category updated, table refreshes
    Failure Indicators: Form not pre-filled, update fails, old data still shown
    Evidence: .sisyphus/evidence/task-8-categories-edit.png

  Scenario: Delete category with confirmation
    Tool: Playwright
    Preconditions: Logged in, at least 1 category exists
    Steps:
      1. Note the name of the first category
      2. Click delete button (trash icon) on first row
      3. Assert confirmation dialog appears with text "Apakah Anda yakin"
      4. Click "Hapus" button
      5. Assert toast "Kategori berhasil dihapus" appears
      6. Assert the category is no longer in the table
    Expected Result: Category deleted after confirmation, removed from table
    Failure Indicators: No confirmation, item still in table, error
    Evidence: .sisyphus/evidence/task-8-categories-delete.png

  Scenario: Empty form shows validation errors
    Tool: Playwright
    Preconditions: Logged in, on categories page
    Steps:
      1. Click "Tambah Kategori"
      2. Click "Simpan" without filling any fields
      3. Assert text "Nama wajib diisi" is visible
    Expected Result: Validation error in Bahasa Indonesia
    Failure Indicators: No validation, English message, form submits
    Evidence: .sisyphus/evidence/task-8-categories-validation.png
  ```

  **Commit**: YES
  - Message: `feat: add categories CRUD page`
  - Files: `app/dashboard/categories/page.tsx, components/categories/category-form-dialog.tsx, components/categories/category-delete-dialog.tsx`

- [x] 9. Ingredients (Bahan Baku) CRUD Page

  **What to do**:
  - Create `app/dashboard/ingredients/page.tsx` — Ingredients management page:
    - Page title: `<h1>Bahan Baku</h1>`
    - "Tambah Bahan Baku" button → opens create modal
    - Data table columns: Nama, Harga per Gram, Harga per Kg, Dibuat, Aksi
    - "Harga per Gram" and "Harga per Kg": formatted with `formatRupiah()` — note: price_per_gram may have decimals (e.g., Rp 0,05), use appropriate precision
    - Aksi: Edit + Delete buttons
    - Loading/empty/error states (same pattern as Categories)
  - Create `components/ingredients/ingredient-form-dialog.tsx`:
    - Fields: Nama (Input, required), Harga per Gram (number Input), Harga per Kg (number Input)
    - Zod validation: `ingredientSchema` from Task 3
    - Number inputs: type="number", step="any" for decimals
    - Success toasts: "Bahan baku berhasil ditambahkan" / "diperbarui"
  - Create `components/ingredients/ingredient-delete-dialog.tsx`:
    - "Apakah Anda yakin ingin menghapus bahan baku ini?"
    - Success toast: "Bahan baku berhasil dihapus"
  - Follow exact same CRUD pattern as Categories (Task 8)

  **Must NOT do**:
  - Do NOT add search/filter
  - Do NOT add pagination
  - Do NOT add unit conversion calculator

  **Recommended Agent Profile**:
  - **Category**: `unspecified-high`
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES (with Tasks 8, 10)
  - **Parallel Group**: Wave 3
  - **Blocks**: Task 12 (Cost Price Ingredients needs ingredient selector)
  - **Blocked By**: Tasks 4, 5, 6, 7

  **References**:

  **Pattern References**:
  - `app/dashboard/categories/page.tsx` — CRUD page pattern to follow exactly (created in Task 8)
  - `components/categories/category-form-dialog.tsx` — Form modal pattern (created in Task 8)
  - `components/categories/category-delete-dialog.tsx` — Delete dialog pattern (created in Task 8)

  **Query References**:
  - `lib/queries/ingredients.ts` — `useIngredients()`, `useCreateIngredient()`, etc. (created in Task 7)

  **Schema References**:
  - `lib/schemas/ingredient.ts` — `ingredientSchema` (created in Task 3)

  **API Documentation**:
  - `APII_DOCS.MD:172-192` — Ingredient request/response shapes (price_per_gram, price_per_kg)

  **WHY Each Reference Matters**:
  - Categories page is the template — follow its structure exactly for consistency
  - Ingredient has decimal prices (price_per_gram: 0.05) which needs special formatting attention

  **Acceptance Criteria**:

  **QA Scenarios:**

  ```
  Scenario: Ingredients list loads with correct price formatting
    Tool: Playwright
    Preconditions: Logged in, at least 1 ingredient exists
    Steps:
      1. Navigate to http://localhost:3000/dashboard/ingredients
      2. Assert page heading "Bahan Baku" is visible
      3. Assert table shows ingredient data
      4. Assert price columns show formatted Rupiah values
      5. Screenshot
    Expected Result: Table displays ingredients with properly formatted prices
    Failure Indicators: Raw numbers, NaN, missing data
    Evidence: .sisyphus/evidence/task-9-ingredients-list.png

  Scenario: Create ingredient with decimal price
    Tool: Playwright
    Preconditions: Logged in, on ingredients page
    Steps:
      1. Click "Tambah Bahan Baku"
      2. Fill name with "Gula Pasir"
      3. Fill price_per_gram with "0.05"
      4. Fill price_per_kg with "50"
      5. Click "Simpan"
      6. Assert toast "Bahan baku berhasil ditambahkan"
      7. Assert "Gula Pasir" in table
    Expected Result: Ingredient created with decimal price
    Failure Indicators: Decimal rejected, wrong price stored
    Evidence: .sisyphus/evidence/task-9-ingredients-create.png
  ```

  **Commit**: YES
  - Message: `feat: add ingredients CRUD page`
  - Files: `app/dashboard/ingredients/page.tsx, components/ingredients/ingredient-form-dialog.tsx, components/ingredients/ingredient-delete-dialog.tsx`

- [x] 10. Products CRUD Page (Pagination, Search, Filter, Sort)

  **What to do**:
  - Create `app/dashboard/products/page.tsx` — Products management page (LANDING PAGE after login):
    - Page title: `<h1>Produk</h1>`
    - "Tambah Produk" button → opens create modal
    - **Filter bar** (above table):
      - Search input: placeholder "Cari produk...", debounced (300ms), sends `search` query param
      - Category filter: Select dropdown populated from `useCategories()`, sends `category_id` param. Options: "Semua Kategori" (default, no filter) + all categories
      - Sort: Select dropdown with options "Nama (A-Z)", "Nama (Z-A)", "Harga Terendah", "Harga Tertinggi", "Terbaru", "Terlama" — maps to `sort_by` + `sort_order` params
    - **Data table** columns: Nama, Kategori, Harga, Harga Teman, Dibuat, Aksi
      - "Harga" and "Harga Teman": formatted with `formatRupiah()`
      - "Kategori": display `category_name` from API response
      - "Harga Teman": show "Rp 0" or "-" if null/undefined
    - **Pagination** (below table):
      - Show current page, total pages, total items
      - Previous/Next buttons (disabled at boundaries)
      - Page number buttons (show max 5 pages with ellipsis)
      - "Menampilkan X-Y dari Z produk" text
    - URL state: sync filter/sort/page params with URL query string (`useSearchParams`) so state persists on refresh
    - Loading/empty/error states

  - Create `components/products/product-form-dialog.tsx`:
    - Fields:
      - Kategori (Select, required) — populated from `useCategories()`, shows category names
      - Nama (Input, required)
      - Deskripsi (Textarea, optional)
      - Harga (number Input, required, min 0)
      - Harga Teman (number Input, optional, min 0)
    - Zod validation: `productSchema` from Task 3
    - On create: POST to /api/products
    - On edit: PUT to /api/products/:id, form pre-filled with existing data
    - Success toasts: "Produk berhasil ditambahkan" / "diperbarui"

  - Create `components/products/product-delete-dialog.tsx`:
    - "Apakah Anda yakin ingin menghapus produk ini?"
    - Success toast: "Produk berhasil dihapus"

  **Must NOT do**:
  - Do NOT add price range filter (min_price/max_price) — keep it simple, only search + category + sort
  - Do NOT add column resizing or drag-to-reorder
  - Do NOT add inline editing
  - Do NOT show modifiers or cost price inline in the products table

  **Recommended Agent Profile**:
  - **Category**: `deep`
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES (with Tasks 8, 9)
  - **Parallel Group**: Wave 3
  - **Blocks**: None directly (but establishes product selector pattern for Tasks 11, 13)
  - **Blocked By**: Tasks 4, 5, 6, 7

  **References**:

  **Query References**:
  - `lib/queries/products.ts` — `useProducts(params)`, `useCreateProduct()`, etc. (Task 7)
  - `lib/queries/categories.ts` — `useCategories()` for category filter dropdown (Task 7)

  **Schema References**:
  - `lib/schemas/product.ts` — `productSchema` (Task 3)

  **Type References**:
  - `lib/types/index.ts` — `Product`, `ProductListResponse` with pagination (Task 3)

  **API Documentation**:
  - `APII_DOCS.MD:92-103` — Product query parameters (page, limit, category_id, search, sort_by, sort_order)
  - `APII_DOCS.MD:136-156` — Product list response with pagination object

  **Pattern References**:
  - `app/dashboard/categories/page.tsx` — Base CRUD pattern (Task 8), extend with filters + pagination

  **WHY Each Reference Matters**:
  - Product query params are the most complex in the API — must map UI controls to correct params
  - Pagination response shape determines how pagination UI renders
  - Categories hook needed for the category filter dropdown

  **Acceptance Criteria**:

  **QA Scenarios:**

  ```
  Scenario: Products list loads with pagination
    Tool: Playwright
    Preconditions: Logged in, multiple products exist in API
    Steps:
      1. Navigate to http://localhost:3000/dashboard/products
      2. Assert page heading "Produk" is visible
      3. Assert table has product rows
      4. Assert pagination controls visible (page numbers, prev/next)
      5. Assert "Menampilkan X-Y dari Z produk" text visible
      6. Screenshot
    Expected Result: Products displayed with pagination info
    Failure Indicators: No pagination, all items on one page, loading forever
    Evidence: .sisyphus/evidence/task-10-products-list.png

  Scenario: Search filters products by name
    Tool: Playwright
    Preconditions: Logged in, products with "Kopi" in name exist
    Steps:
      1. Type "Kopi" in search input
      2. Wait 500ms (debounce)
      3. Assert table shows only products containing "Kopi" in name
      4. Clear search input
      5. Assert all products return
    Expected Result: Search filters correctly, clearing restores all
    Failure Indicators: No filtering, wrong results, search not working
    Evidence: .sisyphus/evidence/task-10-products-search.png

  Scenario: Category filter works
    Tool: Playwright
    Preconditions: Logged in, products in multiple categories exist
    Steps:
      1. Click category filter dropdown
      2. Select a specific category (e.g., "Minuman")
      3. Assert all visible products show that category name
      4. Select "Semua Kategori"
      5. Assert all products return
    Expected Result: Filter by category works correctly
    Failure Indicators: No filtering, wrong category shown
    Evidence: .sisyphus/evidence/task-10-products-filter.png

  Scenario: Sort changes product order
    Tool: Playwright
    Preconditions: Logged in, multiple products exist
    Steps:
      1. Select "Harga Terendah" from sort dropdown
      2. Assert first product has lowest price
      3. Select "Harga Tertinggi"
      4. Assert first product has highest price
    Expected Result: Products reorder based on sort selection
    Failure Indicators: Order doesn't change, wrong sort
    Evidence: .sisyphus/evidence/task-10-products-sort.png

  Scenario: Pagination navigation works
    Tool: Playwright
    Preconditions: Logged in, enough products for 2+ pages
    Steps:
      1. Assert on page 1
      2. Click "Next" or page 2 button
      3. Assert URL contains page=2
      4. Assert table shows different products
      5. Click "Previous" or page 1
      6. Assert back to original products
    Expected Result: Page navigation works, URL updates
    Failure Indicators: Same data on all pages, URL doesn't update
    Evidence: .sisyphus/evidence/task-10-products-pagination.png

  Scenario: Create product with category selector
    Tool: Playwright
    Preconditions: Logged in, at least 1 category exists
    Steps:
      1. Click "Tambah Produk"
      2. Select a category from dropdown
      3. Fill name with "Es Teh Manis"
      4. Fill price with "8000"
      5. Click "Simpan"
      6. Assert toast "Produk berhasil ditambahkan"
      7. Assert "Es Teh Manis" in table
    Expected Result: Product created with category association
    Failure Indicators: Category dropdown empty, create fails
    Evidence: .sisyphus/evidence/task-10-products-create.png
  ```

  **Commit**: YES
  - Message: `feat: add products CRUD page with pagination and filters`
  - Files: `app/dashboard/products/page.tsx, components/products/product-form-dialog.tsx, components/products/product-delete-dialog.tsx`

- [x] 11. Cost Price (Harga Pokok) CRUD Page

  **What to do**:
  - Create `app/dashboard/cost-price/page.tsx` — Cost Price management page:
    - Page title: `<h1>Harga Pokok</h1>`
    - "Tambah Harga Pokok" button → opens create modal
    - Data table columns: Produk (need to resolve product name), Total Harga (formatted Rupiah), Dibuat, Aksi
    - Note: API response has `product_id` but NOT `product_name` — need to cross-reference with products data. Options:
      - Fetch products list and create a lookup map `productId → productName`
      - Or display product_id if product name resolution is too complex
    - Aksi: Edit + Delete buttons
    - Loading/empty/error states
  - Create `components/cost-price/cost-price-form-dialog.tsx`:
    - Fields: Produk (Select dropdown, required) — populated from `useProducts()` (fetch all or first page)
    - Zod validation: `costPriceSchema` from Task 3
    - Success toasts: "Harga pokok berhasil ditambahkan" / "diperbarui"
  - Create `components/cost-price/cost-price-delete-dialog.tsx`:
    - "Apakah Anda yakin ingin menghapus harga pokok ini?"
    - Success toast: "Harga pokok berhasil dihapus"

  **Must NOT do**:
  - Do NOT show cost price ingredients inline (separate page)
  - Do NOT add cost calculation logic (API handles total_price)
  - Do NOT add search/filter

  **Recommended Agent Profile**:
  - **Category**: `unspecified-high`
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES (with Tasks 12, 13)
  - **Parallel Group**: Wave 4
  - **Blocks**: None
  - **Blocked By**: Task 8 (follows CRUD pattern)

  **References**:

  **Pattern References**:
  - `app/dashboard/categories/page.tsx` — CRUD page pattern (Task 8)

  **Query References**:
  - `lib/queries/cost-price.ts` — `useCostPrices()`, etc. (Task 7)
  - `lib/queries/products.ts` — `useProducts()` for product selector (Task 7)

  **API Documentation**:
  - `APII_DOCS.MD:198-224` — Cost Price endpoints and response shape

  **WHY Each Reference Matters**:
  - Cost Price response only has `product_id`, not product name — need products data for display
  - CRUD pattern from categories ensures consistency

  **Acceptance Criteria**:

  **QA Scenarios:**

  ```
  Scenario: Cost price list shows product names and total prices
    Tool: Playwright
    Preconditions: Logged in, at least 1 cost price exists
    Steps:
      1. Navigate to http://localhost:3000/dashboard/cost-price
      2. Assert page heading "Harga Pokok" visible
      3. Assert table shows cost price data with product reference and formatted total price
      4. Screenshot
    Expected Result: Table displays cost prices with product context and Rupiah formatting
    Failure Indicators: Shows raw UUID instead of product name, unformatted prices
    Evidence: .sisyphus/evidence/task-11-cost-price-list.png

  Scenario: Create cost price with product selector
    Tool: Playwright
    Preconditions: Logged in, at least 1 product exists
    Steps:
      1. Click "Tambah Harga Pokok"
      2. Select a product from dropdown
      3. Click "Simpan"
      4. Assert toast "Harga pokok berhasil ditambahkan"
      5. Assert new entry in table
    Expected Result: Cost price created linked to product
    Failure Indicators: Product dropdown empty, create fails
    Evidence: .sisyphus/evidence/task-11-cost-price-create.png
  ```

  **Commit**: YES
  - Message: `feat: add cost price CRUD page`
  - Files: `app/dashboard/cost-price/page.tsx, components/cost-price/cost-price-form-dialog.tsx, components/cost-price/cost-price-delete-dialog.tsx`

- [x] 12. Cost Price Ingredients (Bahan HPP) CRUD Page

  **What to do**:
  - Create `app/dashboard/cost-price-ingredients/page.tsx` — Cost Price Ingredients management:
    - Page title: `<h1>Bahan HPP</h1>`
    - "Tambah Bahan" button → opens batch add modal
    - Data table columns: Harga Pokok (resolve to product name via cost_price_id → product_id), Bahan Baku (resolve ingredient name via ingredient_id), Jumlah (gram), Aksi
    - Need to cross-reference: cost prices → products for display, ingredients for names
    - Aksi: Edit (change quantity) + Delete buttons
    - Loading/empty/error states
  - Create `components/cost-price-ingredients/cpi-batch-form-dialog.tsx`:
    - Batch add form (matches API POST body):
      - Select Harga Pokok (dropdown from `useCostPrices()`)
      - Dynamic ingredient rows: each row has Bahan Baku (Select from `useIngredients()`) + Jumlah dalam Gram (number Input)
      - "Tambah Bahan" button to add more rows
      - Remove row button (trash icon) on each row
      - Minimum 1 ingredient row
    - Zod validation: `costPriceIngredientSchema` from Task 3
    - Submit sends batch POST to `/api/costPriceIngredients`
    - Success toast: "Bahan HPP berhasil ditambahkan"
  - Create `components/cost-price-ingredients/cpi-edit-dialog.tsx`:
    - Edit quantity only: single number input for `quantity_in_grams`
    - Zod validation: `costPriceIngredientUpdateSchema`
    - Success toast: "Bahan HPP berhasil diperbarui"
  - Create `components/cost-price-ingredients/cpi-delete-dialog.tsx`:
    - "Apakah Anda yakin ingin menghapus bahan ini?"
    - Success toast: "Bahan HPP berhasil dihapus"

  **Must NOT do**:
  - Do NOT add inline editing in the table
  - Do NOT add cost calculation display (API handles total_price on CostPrice)
  - Do NOT add drag-to-reorder ingredients

  **Recommended Agent Profile**:
  - **Category**: `unspecified-high`
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES (with Tasks 11, 13)
  - **Parallel Group**: Wave 4
  - **Blocks**: None
  - **Blocked By**: Tasks 8, 9 (needs CRUD pattern + ingredient/cost-price data)

  **References**:

  **Pattern References**:
  - `app/dashboard/categories/page.tsx` — Base CRUD pattern (Task 8)
  - `components/products/product-form-dialog.tsx` — Select dropdown pattern for entity references (Task 10)

  **Query References**:
  - `lib/queries/cost-price-ingredients.ts` — `useCostPriceIngredients()`, `useCreateCostPriceIngredients()`, etc. (Task 7)
  - `lib/queries/cost-price.ts` — `useCostPrices()` for cost price selector (Task 7)
  - `lib/queries/ingredients.ts` — `useIngredients()` for ingredient selector (Task 7)

  **API Documentation**:
  - `APII_DOCS.MD:237-268` — Cost Price Ingredients endpoints, batch POST body, PUT body

  **WHY Each Reference Matters**:
  - Batch POST is unique to this entity — the form must support dynamic rows
  - Need both cost prices and ingredients data for the selectors
  - PUT only updates `quantity_in_grams` — simpler edit form than other entities

  **Acceptance Criteria**:

  **QA Scenarios:**

  ```
  Scenario: Batch add ingredients to cost price
    Tool: Playwright
    Preconditions: Logged in, at least 1 cost price and 2 ingredients exist
    Steps:
      1. Navigate to http://localhost:3000/dashboard/cost-price-ingredients
      2. Click "Tambah Bahan"
      3. Select a cost price from dropdown
      4. Select first ingredient, enter quantity "30"
      5. Click "Tambah Bahan" to add another row
      6. Select second ingredient, enter quantity "50"
      7. Click "Simpan"
      8. Assert toast "Bahan HPP berhasil ditambahkan"
      9. Assert both ingredients appear in table
    Expected Result: Batch of 2 ingredients added successfully
    Failure Indicators: Only 1 added, form doesn't support multiple rows, error
    Evidence: .sisyphus/evidence/task-12-cpi-batch-add.png

  Scenario: Edit ingredient quantity
    Tool: Playwright
    Preconditions: Logged in, at least 1 cost price ingredient exists
    Steps:
      1. Click edit button on a row
      2. Change quantity to "25"
      3. Click "Simpan"
      4. Assert toast "Bahan HPP berhasil diperbarui"
      5. Assert row shows updated quantity
    Expected Result: Quantity updated
    Failure Indicators: Old quantity still shown, error
    Evidence: .sisyphus/evidence/task-12-cpi-edit.png
  ```

  **Commit**: YES
  - Message: `feat: add cost price ingredients CRUD page`
  - Files: `app/dashboard/cost-price-ingredients/page.tsx, components/cost-price-ingredients/cpi-batch-form-dialog.tsx, components/cost-price-ingredients/cpi-edit-dialog.tsx, components/cost-price-ingredients/cpi-delete-dialog.tsx`

- [x] 13. Modifiers CRUD Page

  **What to do**:
  - Create `app/dashboard/modifiers/page.tsx` — Modifiers management page:
    - Page title: `<h1>Modifier</h1>`
    - "Tambah Modifier" button → opens create modal
    - Data table columns: Produk (resolve product name via product_id), Nama Modifier, Harga (formatted Rupiah — note: can be 0 for free modifiers like "Less Sugar"), Dibuat, Aksi
    - Need to cross-reference products for product name display
    - Aksi: Edit + Delete buttons
    - Loading/empty/error states
    - If modifier price is 0, display "Gratis" or "Rp 0"
  - Create `components/modifiers/modifier-form-dialog.tsx`:
    - Fields: Produk (Select from `useProducts()`), Nama (Input), Harga (number Input, min 0)
    - Zod validation: `modifierSchema` from Task 3
    - Price 0 is valid (free modifier)
    - Success toasts: "Modifier berhasil ditambahkan" / "diperbarui"
  - Create `components/modifiers/modifier-delete-dialog.tsx`:
    - "Apakah Anda yakin ingin menghapus modifier ini?"
    - Success toast: "Modifier berhasil dihapus"

  **Must NOT do**:
  - Do NOT nest modifiers inside product page
  - Do NOT add search/filter
  - Do NOT add pagination

  **Recommended Agent Profile**:
  - **Category**: `unspecified-high`
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES (with Tasks 11, 12)
  - **Parallel Group**: Wave 4
  - **Blocks**: None
  - **Blocked By**: Task 8 (follows CRUD pattern)

  **References**:

  **Pattern References**:
  - `app/dashboard/categories/page.tsx` — CRUD page pattern (Task 8)
  - `components/products/product-form-dialog.tsx` — Product selector pattern (Task 10)

  **Query References**:
  - `lib/queries/modifiers.ts` — `useModifiers()`, `useCreateModifier()`, etc. (Task 7)
  - `lib/queries/products.ts` — `useProducts()` for product selector (Task 7)

  **API Documentation**:
  - `APII_DOCS.MD:274-303` — Modifier endpoints and response shape (note: price can be 0)

  **WHY Each Reference Matters**:
  - Modifier price=0 is a valid case (e.g., "Less Sugar") — must not block in validation
  - Product selector pattern reused from products form

  **Acceptance Criteria**:

  **QA Scenarios:**

  ```
  Scenario: Modifiers list shows product names and prices
    Tool: Playwright
    Preconditions: Logged in, at least 1 modifier exists
    Steps:
      1. Navigate to http://localhost:3000/dashboard/modifiers
      2. Assert page heading "Modifier" visible
      3. Assert table shows modifier data with product name and price
      4. If a modifier has price 0, assert it shows "Rp 0" or "Gratis"
      5. Screenshot
    Expected Result: Table displays modifiers with product context and formatted prices
    Failure Indicators: Raw UUID, unformatted prices, missing data
    Evidence: .sisyphus/evidence/task-13-modifiers-list.png

  Scenario: Create modifier with price 0 (free modifier)
    Tool: Playwright
    Preconditions: Logged in, at least 1 product exists
    Steps:
      1. Click "Tambah Modifier"
      2. Select a product
      3. Fill name with "Less Sugar"
      4. Fill price with "0"
      5. Click "Simpan"
      6. Assert toast "Modifier berhasil ditambahkan"
      7. Assert "Less Sugar" in table with price "Rp 0" or "Gratis"
    Expected Result: Free modifier created successfully
    Failure Indicators: Price 0 rejected by validation, create fails
    Evidence: .sisyphus/evidence/task-13-modifiers-create-free.png

  Scenario: Create modifier with price > 0
    Tool: Playwright
    Preconditions: Logged in, at least 1 product exists
    Steps:
      1. Click "Tambah Modifier"
      2. Select a product
      3. Fill name with "Extra Shot"
      4. Fill price with "5000"
      5. Click "Simpan"
      6. Assert toast "Modifier berhasil ditambahkan"
      7. Assert "Extra Shot" in table with "Rp 5.000"
    Expected Result: Paid modifier created with correct price
    Failure Indicators: Wrong price format, create fails
    Evidence: .sisyphus/evidence/task-13-modifiers-create-paid.png
  ```

  **Commit**: YES
  - Message: `feat: add modifiers CRUD page`
  - Files: `app/dashboard/modifiers/page.tsx, components/modifiers/modifier-form-dialog.tsx, components/modifiers/modifier-delete-dialog.tsx`

---

## Final Verification Wave

> 4 review agents run in PARALLEL. ALL must APPROVE. Present consolidated results to user and get explicit "okay" before completing.

- [x] F1. **Plan Compliance Audit** — `oracle`
  Read the plan end-to-end. For each "Must Have": verify implementation exists (read file, curl endpoint, run command). For each "Must NOT Have": search codebase for forbidden patterns — reject with file:line if found. Check evidence files exist in .sisyphus/evidence/. Compare deliverables against plan.
  Output: `Must Have [N/N] | Must NOT Have [N/N] | Tasks [N/N] | VERDICT: APPROVE/REJECT`

- [x] F2. **Code Quality Review** — `unspecified-high`
  Run `bun run build` + linter. Review all changed files for: `as any`/`@ts-ignore`, empty catches, console.log in prod, commented-out code, unused imports. Check AI slop: excessive comments, over-abstraction, generic names. Verify all shadcn/ui components are re-themed (0px radius, 2px borders, offset shadows).
  Output: `Build [PASS/FAIL] | Lint [PASS/FAIL] | Files [N clean/N issues] | VERDICT`

- [x] F3. **Real Manual QA** — `unspecified-high` (+ `playwright` skill)
  Start from clean state. Execute EVERY QA scenario from EVERY task — follow exact steps, capture evidence. Test cross-task integration (login → navigate → CRUD → logout). Test edge cases: empty state, invalid input, rapid clicks. Save to `.sisyphus/evidence/final-qa/`.
  Output: `Scenarios [N/N pass] | Integration [N/N] | Edge Cases [N tested] | VERDICT`

- [x] F4. **Scope Fidelity Check** — `deep`
  For each task: read "What to do", read actual diff (git log/diff). Verify 1:1 — everything in spec was built (no missing), nothing beyond spec was built (no creep). Check "Must NOT do" compliance. Detect cross-task contamination. Flag unaccounted changes.
  Output: `Tasks [N/N compliant] | Contamination [CLEAN/N issues] | Unaccounted [CLEAN/N files] | VERDICT`

---

## Commit Strategy

| After Task | Commit Message | Files |
|-----------|---------------|-------|
| 1 | `chore: install dependencies and configure environment` | package.json, bun.lock, .env.local, .gitignore |
| 2 | `style: setup neo-brutalist design system and fonts` | app/globals.css, app/layout.tsx |
| 3 | `feat: add shared utilities (axios, schemas, types, cn)` | lib/ |
| 2+3 | Can be combined into one commit if done by same agent |  |
| 4 | `feat: init shadcn/ui with neo-brutalist theme` | components/ui/ |
| 5 | `feat: implement NextAuth auth flow (login, session, proxy)` | app/login/, app/api/auth/, lib/auth.ts, proxy.ts |
| 6 | `feat: add dashboard layout with sidebar navigation` | app/dashboard/layout.tsx, components/sidebar.tsx |
| 7 | `feat: add TanStack Query hooks for all entities` | lib/queries/ |
| 8 | `feat: add categories CRUD page` | app/dashboard/categories/ |
| 9 | `feat: add ingredients CRUD page` | app/dashboard/ingredients/ |
| 10 | `feat: add products CRUD page with pagination and filters` | app/dashboard/products/ |
| 11 | `feat: add cost price CRUD page` | app/dashboard/cost-price/ |
| 12 | `feat: add cost price ingredients CRUD page` | app/dashboard/cost-price-ingredients/ |
| 13 | `feat: add modifiers CRUD page` | app/dashboard/modifiers/ |

---

## Success Criteria

### Verification Commands
```bash
bun run build          # Expected: Build succeeds with no errors
bun run lint           # Expected: No lint errors
```

### Final Checklist
- [ ] Login works with credentials lenteraadmin / lenteraadmin1428
- [ ] All 7 pages accessible via sidebar navigation
- [ ] All CRUD operations work for all 6 entities
- [ ] Products page has pagination, search, category filter, sort
- [ ] All UI text in Bahasa Indonesia
- [ ] Neo-brutalist design consistent across all pages
- [ ] Unauthenticated access redirects to /login
- [ ] 401 responses redirect to /login
- [ ] Prices formatted as Rupiah
- [ ] Timestamps formatted as readable dates
- [ ] No "Must NOT Have" items present in codebase
- [ ] `bun run build` passes
