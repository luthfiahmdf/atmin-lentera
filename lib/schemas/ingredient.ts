import { z } from "zod";

export const ingredientSchema = z.object({
  name: z.string().min(1, "Nama bahan baku wajib diisi"),
  unit_type: z.enum(["gram", "pcs"], "Tipe unit wajib dipilih"),
  price_per_gram: z.number().min(0, "Harga tidak boleh negatif"),
  price_per_kg: z.number().min(0, "Harga tidak boleh negatif"),
  price_per_pcs: z.number().min(0, "Harga tidak boleh negatif"),
});

export type IngredientInput = z.infer<typeof ingredientSchema>;
