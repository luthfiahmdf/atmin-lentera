// Auth
export interface LoginResponse {
  access_token: string;
  message: string;
}

// Category
export interface Category {
  id: string;
  name: string;
  description: string;
  created_at: number;
  updated_at: number;
}

// Product
export interface Product {
  id: string;
  category_id: string;
  name: string;
  description: string;
  price: number;
  friend_price: number;
  category_name: string;
  created_at: number;
  updated_at: number;
}

export interface ProductListResponse {
  data: Product[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Ingredient
export interface Ingredient {
  id: string;
  name: string;
  price_per_gram: number;
  price_per_kg: number;
  created_at: number;
  updated_at: number;
}

// Cost Price
export interface CostPrice {
  id: string;
  product_id: string;
  total_price: number;
  created_at: number;
  updated_at: number;
}

// Cost Price Ingredient
export interface CostPriceIngredient {
  id: string;
  cost_price_id: string;
  ingredient_id: string;
  quantity_in_grams: number;
}

// Modifier
export interface Modifier {
  id: string;
  product_id: string;
  name: string;
  price: number;
  created_at: number;
  updated_at: number;
}

// API Error
export interface ApiError {
  message: string;
}
