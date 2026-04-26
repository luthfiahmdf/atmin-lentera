# Lentera POS — API Docs (FE Web)

Base URL: `/api`

## Auth

Header untuk endpoint yang butuh 🔒:

```
Authorization: Bearer <access_token>
```

### `POST /api/login`

**Request:**

```json
{
  "userName": "johndoe",
  "password": "securePassword123"
}
```

**Response:**

```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIs...",
  "message": "User logged in"
}
```

---

## Categories

| Method   | Endpoint              | Auth |
| -------- | --------------------- | ---- |
| `POST`   | `/api/categories`     | 🔒   |
| `GET`    | `/api/categories`     | -    |
| `GET`    | `/api/categories/:id` | -    |
| `PUT`    | `/api/categories/:id` | 🔒   |
| `DELETE` | `/api/categories/:id` | -    |

### Request Body (POST / PUT)

```json
{
  "name": "Minuman",
  "description": "Kategori minuman"
}
```

### Response

```json
{
  "id": "uuid",
  "name": "Minuman",
  "description": "Kategori minuman",
  "created_at": 1710000000,
  "updated_at": 1710000000
}
```

### Response — List (GET)

```json
[
  {
    "id": "uuid",
    "name": "Minuman",
    "description": "Kategori minuman",
    "created_at": 1710000000,
    "updated_at": 1710000000
  }
]
```

---

## Products

| Method   | Endpoint            | Auth |
| -------- | ------------------- | ---- |
| `POST`   | `/api/products`     | 🔒   |
| `GET`    | `/api/products`     | -    |
| `GET`    | `/api/products/:id` | -    |
| `PUT`    | `/api/products/:id` | 🔒   |
| `DELETE` | `/api/products/:id` | 🔒   |

### Query Parameters (GET list)

| Parameter     | Type     | Default | Keterangan                      |
| ------------- | -------- | ------- | ------------------------------- |
| `page`        | `number` | `1`     | Halaman                         |
| `limit`       | `number` | `20`    | Per halaman (max 100)           |
| `category_id` | `string` | -       | Filter kategori                 |
| `search`      | `string` | -       | Cari nama (case-insensitive)    |
| `min_price`   | `number` | -       | Harga minimum                   |
| `max_price`   | `number` | -       | Harga maksimum                  |
| `sort_by`     | `string` | `name`  | `name` / `price` / `created_at` |
| `sort_order`  | `string` | `asc`   | `asc` / `desc`                  |

### Request Body (POST / PUT)

```json
{
  "category_id": "uuid",
  "name": "Es Kopi Susu",
  "description": "Kopi susu dengan es batu",
  "price": 18000,
  "friend_price": 15000
}
```

### Response — Single

```json
{
  "id": "uuid",
  "category_id": "uuid",
  "name": "Es Kopi Susu",
  "description": "Kopi susu dengan es batu",
  "price": 18000,
  "friend_price": 15000,
  "category_name": "Minuman",
  "created_at": 1710000000,
  "updated_at": 1710000000
}
```

### Response — List

```json
{
  "data": [
    {
      "id": "uuid",
      "category_id": "uuid",
      "name": "Es Kopi Susu",
      "description": "Kopi susu dengan es batu",
      "price": 18000,
      "friend_price": 15000,
      "category_name": "Minuman",
      "created_at": 1710000000,
      "updated_at": 1710000000
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 150,
    "totalPages": 8
  }
}
```

---

## Ingredients (Bahan Baku)

| Method   | Endpoint               | Auth |
| -------- | ---------------------- | ---- |
| `POST`   | `/api/ingredients`     | 🔒   |
| `GET`    | `/api/ingredients`     | -    |
| `GET`    | `/api/ingredients/:id` | -    |
| `PUT`    | `/api/ingredients/:id` | 🔒   |
| `DELETE` | `/api/ingredients/:id` | -    |

### Request Body (POST / PUT)

```json
{
  "name": "Gula",
  "price_per_gram": 0.05,
  "price_per_kg": 50
}
```

### Response

```json
{
  "id": "uuid",
  "name": "Gula",
  "price_per_gram": 0.05,
  "price_per_kg": 50,
  "created_at": 1710000000,
  "updated_at": 1710000000
}
```

---

## Cost Price / HPP

| Method   | Endpoint             | Auth |
| -------- | -------------------- | ---- |
| `POST`   | `/api/costPrice`     | 🔒   |
| `GET`    | `/api/costPrice`     | -    |
| `GET`    | `/api/costPrice/:id` | -    |
| `PUT`    | `/api/costPrice/:id` | 🔒   |
| `DELETE` | `/api/costPrice/:id` | -    |

### Request Body (POST / PUT)

```json
{
  "product_id": "uuid"
}
```

### Response

```json
{
  "id": "uuid",
  "product_id": "uuid",
  "total_price": 120.5,
  "created_at": 1710000000,
  "updated_at": 1710000000
}
```

---

## Cost Price Ingredients

| Method   | Endpoint                        | Auth |
| -------- | ------------------------------- | ---- |
| `POST`   | `/api/costPriceIngredients`     | 🔒   |
| `GET`    | `/api/costPriceIngredients`     | -    |
| `PUT`    | `/api/costPriceIngredients/:id` | 🔒   |
| `DELETE` | `/api/costPriceIngredients/:id` | 🔒   |

### Request Body (POST) — Batch

```json
{
  "cost_price_id": "uuid",
  "ingredients": [
    {
      "ingredient_id": "uuid",
      "quantity_in_grams": 30
    }
  ]
}
```

### Request Body (PUT)

```json
{
  "quantity_in_grams": 25
}
```

### Response

```json
{
  "id": "uuid",
  "cost_price_id": "uuid",
  "ingredient_id": "uuid",
  "quantity_in_grams": 25
}
```

---

## Modifiers

| Method   | Endpoint             | Auth |
| -------- | -------------------- | ---- |
| `POST`   | `/api/modifiers`     | 🔒   |
| `GET`    | `/api/modifiers`     | -    |
| `GET`    | `/api/modifiers/:id` | -    |
| `PUT`    | `/api/modifiers/:id` | 🔒   |
| `DELETE` | `/api/modifiers/:id` | 🔒   |

### Request Body (POST / PUT)

```json
{
  "product_id": "uuid",
  "name": "Less Sugar",
  "price": 0
}
```

### Response

```json
{
  "id": "uuid",
  "product_id": "uuid",
  "name": "Less Sugar",
  "price": 0,
  "created_at": 1710000000,
  "updated_at": 1710000000
}
```

---

## Error Format

```json
{
  "message": "Error message"
}
```

| Code  | Keterangan   |
| ----- | ------------ |
| `400` | Bad Request  |
| `401` | Unauthorized |
| `404` | Not Found    |

---

## Catatan

- 🔒 = butuh header `Authorization: Bearer <token>`
- Semua timestamp dalam format **Unix milliseconds**
- DELETE response: `{ "message": "... deleted" }`
