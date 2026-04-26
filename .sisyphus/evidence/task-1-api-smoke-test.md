# Task 1: API Smoke Test Results

**Date**: 2026-04-26  
**Status**: ✅ PASSED

---

## 1. CORS Validation

**Test**: OPTIONS request to `/api/categories` with CORS headers

**Result**: ✅ PASS

```
Access-Control-Allow-Origin: *
Access-Control-Allow-Methods: GET,POST,PUT,DELETE,OPTIONS
Access-Control-Allow-Headers: Content-Type,Authorization
```

**Finding**: CORS is properly configured. Browser requests from `http://localhost:3000` will be allowed.

---

## 2. Login Endpoint

**Test**: POST `/api/login` with credentials `lenteraadmin` / `lenteraadmin1428`

**Result**: ✅ PASS

```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjAxOWRiYjU0LWJiODQtNzMyOS05NTFmLWI1NDlhN2RmOWVmMyIsInVzZXJuYW1lIjoibGVudGVyYWFkbWluIn0.BEA3g_S-LTXQG14aI4Grr2LfDvs8O8kOIr__27asKC4",
  "message": "User logged in"
}
```

**JWT Payload (decoded)**:
```json
{
  "id": "019dbb54-bb84-7329-951f-b549a7df9ef3",
  "username": "lenteraadmin"
}
```

**Finding**: 
- ✅ Token is valid JWT (HS256 signed)
- ⚠️ **NO `exp` claim** — Token has no expiry time set. This means tokens are valid indefinitely.
- **Implication**: No need to implement token refresh logic. Fallback to 401 redirect on API errors is sufficient.

---

## 3. Response Shapes

### Categories (GET `/api/categories`)

**Response Type**: Flat array `[...]`

```json
[
  {
    "id": "019cd362-f683-704c-9660-66dca0f11271",
    "name": "Minuman",
    "description": "Kategori minuman",
    "created_at": 1773073004164,
    "updated_at": 1773073004164
  }
]
```

**Finding**: ✅ Flat array, matches API docs

---

### Ingredients (GET `/api/ingredients`)

**Response Type**: Flat array `[...]`

```json
[
  {
    "id": "019cd81c-ec36-732b-ae8f-4c00dccbbe89",
    "name": "Gula Aren",
    "price_per_gram": 0.05,
    "price_per_kg": 50,
    "created_at": 1773152300087,
    "updated_at": 1773152300087
  }
]
```

**Finding**: ✅ Flat array, matches API docs

---

### Products (GET `/api/products?page=1&limit=5`)

**Response Type**: Paginated object `{ data: [...], pagination: {...} }`

```json
{
  "data": [
    {
      "id": "019cd38d-4811-72bf-90ac-57d63ddc22f8",
      "name": "Es Kopi Susu",
      "description": null,
      "price": 18000,
      "friend_price": 15000,
      "category_id": "019cd362-f683-704c-9660-66dca0f11271",
      "category_name": "Minuman",
      "created_at": 1773075777554,
      "updated_at": 1773075777554
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 5,
    "total": 2,
    "totalPages": 1
  }
}
```

**Finding**: ✅ Paginated response, matches API docs

---

### Modifiers (GET `/api/modifiers`)

**Response Type**: Flat array `[...]`

```json
[
  {
    "id": "019dc45a-921c-7298-bedf-c37a8fe9e4ab",
    "product_id": "019cd38d-4811-72bf-90ac-57d63ddc22f8",
    "name": "Less Sugar",
    "price": 0,
    "created_at": 1777115763228,
    "updated_at": 1777115763228
  }
]
```

**Finding**: ✅ Flat array, matches API docs

---

### Cost Price Ingredients (GET `/api/costPriceIngredients`)

**Response Type**: Flat array `[...]`

```json
[
  {
    "id": "019cd914-3c61-77cc-b895-b4f8e448248e",
    "cost_price_id": "019cd912-70e0-77dd-a0ad-977db5530782",
    "ingredient_id": "019cd81c-ec36-732b-ae8f-4c00dccbbe89",
    "quantity_in_grams": 12
  }
]
```

**Finding**: ✅ Flat array, matches API docs

---

## 4. Timestamp Format

**Test**: Examined `created_at` and `updated_at` fields across all entities

**Sample values**:
- `1773073004164` (13 digits)
- `1773152300087` (13 digits)
- `1777115763228` (13 digits)

**Finding**: ✅ **Timestamps are in Unix milliseconds (13 digits)**
- Matches API docs statement: "Semua timestamp dalam format **Unix milliseconds**"
- When formatting dates in frontend, multiply by 1 (no conversion needed)

---

## 5. Filter Parameters

### Modifiers with `product_id` filter

**Test**: GET `/api/modifiers?product_id=019cd38d-4811-72bf-90ac-57d63ddc22f8`

**Result**: ✅ PASS
- Status: 200
- Returned 1 modifier (filtered correctly)

**Finding**: ✅ Filter parameter works

---

### Cost Price Ingredients with `cost_price_id` filter

**Test**: GET `/api/costPriceIngredients?cost_price_id=019cd912-70e0-77dd-a0ad-977db5530782`

**Result**: ✅ PASS
- Status: 200
- Returned 3 ingredients (filtered correctly)

**Finding**: ✅ Filter parameter works

---

## Summary

| Check | Result | Notes |
|-------|--------|-------|
| CORS headers | ✅ PASS | `Access-Control-Allow-Origin: *` |
| Login endpoint | ✅ PASS | Returns valid JWT |
| JWT expiry | ⚠️ NO EXP | Token has no expiry time |
| Categories shape | ✅ PASS | Flat array |
| Ingredients shape | ✅ PASS | Flat array |
| Products shape | ✅ PASS | Paginated `{ data, pagination }` |
| Modifiers shape | ✅ PASS | Flat array |
| CostPriceIngredients shape | ✅ PASS | Flat array |
| Timestamp format | ✅ PASS | Unix milliseconds (13 digits) |
| Modifiers filter | ✅ PASS | `product_id` filter works |
| CostPriceIngredients filter | ✅ PASS | `cost_price_id` filter works |

**Overall**: ✅ **ALL TESTS PASSED** — API is ready for integration
