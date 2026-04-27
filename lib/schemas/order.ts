import { z } from "zod";

export const createOrderSchema = z.object({
  user_id: z.string().uuid("ID user harus UUID yang valid"),
  customer_name: z.string().min(1, "Nama pelanggan wajib diisi"),
  payment_method: z.enum(["cash", "qris"], "Metode pembayaran wajib dipilih"),
  discount_amount: z.number().min(0, "Diskon tidak boleh negatif").default(0),
  is_friend: z.boolean().default(false),
  status: z.enum(["paid", "unpaid"]).default("unpaid"),
  notes: z.string().default(""),
  items: z
    .array(
      z.object({
        product_id: z.string().uuid("ID produk harus UUID yang valid"),
        quantity: z.number().int().min(1, "Jumlah minimal 1"),
        modifiers: z.array(z.string()).default([]),
      })
    )
    .min(1, "Minimal 1 item"),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;

export const addOrderItemSchema = z.object({
  product_id: z.string().uuid("ID produk harus UUID yang valid"),
  quantity: z.number().int().min(1, "Jumlah minimal 1"),
  modifiers: z.array(z.string()).default([]),
});

export type AddOrderItemInput = z.infer<typeof addOrderItemSchema>;

export const updateOrderItemSchema = z.object({
  quantity: z.number().int().min(1, "Jumlah minimal 1"),
  modifiers: z.array(z.string()).default([]),
});

export type UpdateOrderItemInput = z.infer<typeof updateOrderItemSchema>;

export const updateOrderStatusSchema = z.object({
  status: z.enum(["paid", "unpaid"], "Status wajib dipilih"),
});

export type UpdateOrderStatusInput = z.infer<typeof updateOrderStatusSchema>;

export const updateOrderDiscountSchema = z.object({
  discount_amount: z.number().min(0, "Diskon tidak boleh negatif"),
});

export type UpdateOrderDiscountInput = z.infer<typeof updateOrderDiscountSchema>;
