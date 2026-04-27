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

// Modifier Option (nested inside ModifierGroup)
export interface ModifierOption {
  id: string;
  modifier_group_id: string;
  name: string;
  price: number;
  is_default: boolean;
  created_at: number;
  updated_at: number;
}

// Modifier Group
export interface ModifierGroup {
  id: string;
  name: string;
  selection_type: "single" | "multiple";
  created_at: number;
  updated_at: number;
  options?: ModifierOption[];
}

// Product-Modifier-Group Assignment
export interface ProductModifierGroup {
  id: string;
  product_id: string;
  modifier_group_id: string;
  created_at: number;
  updated_at: number;
}

// Product modifier group as nested in product response
export interface ProductModifierGroupNested {
  id: string;
  name: string;
  selection_type: "single" | "multiple";
  options: {
    id: string;
    name: string;
    price: number;
    is_default: boolean;
  }[];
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
  modifier_groups: ProductModifierGroupNested[];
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
  unit_type: "gram" | "pcs";
  price_per_gram: number | null;
  price_per_kg: number | null;
  price_per_pcs: number | null;
  created_at: number;
  updated_at: number;
}

// Cost Ingredient (HPP — attached directly to product)
export interface CostIngredient {
  id: string;
  product_id: string;
  ingredient_id: string;
  quantity: number;
}

export interface CostIngredientsResponse {
  product_id: string;
  total_hpp: number;
  ingredients: CostIngredient[];
}

// Dashboard
export interface DashboardToday {
  date: string;
  total_orders: number;
  total_revenue: number;
  paid_orders: number;
  unpaid_orders: number;
  cash_payments: number;
  qris_payments: number;
  total_discount: number;
  average_order_value: number;
  total_profit: number;
}

export interface DashboardSummaryBreakdown {
  period: string;
  orders: number;
  revenue: number;
  profit: number;
}

export interface DashboardSummary {
  start_date: string;
  end_date: string;
  total_orders: number;
  total_revenue: number;
  paid_orders: number;
  unpaid_orders: number;
  total_discount: number;
  total_profit: number;
  breakdown: DashboardSummaryBreakdown[];
}

export interface TopProduct {
  product_id: string;
  product_name: string;
  total_sold: number;
  total_revenue: number;
  total_profit: number;
}

export interface TopProductsResponse {
  products: TopProduct[];
}

// Order Item
export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  product_name: string;
  quantity: number;
  price: number;
  modifiers: string;
  hpp_at_order: number;
  created_at: number;
  updated_at: number;
}

// Order
export interface Order {
  id: string;
  order_number: string;
  user_id: string;
  customer_name: string;
  subtotal: number;
  discount_amount: number;
  total_price: number;
  payment_method: "cash" | "qris";
  is_friend: boolean;
  status: "paid" | "unpaid";
  notes: string;
  created_at: number;
  updated_at: number;
  items: OrderItem[];
}

export interface OrderListResponse {
  data: Order[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// API Error
export interface ApiError {
  message: string;
}
