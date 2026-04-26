import { z } from 'zod';

export const ingredientSchema = z.object({
  name: z.string().min(1, 'Nama bahan baku wajib diisi'),
  price_per_gram: z.number().min(0, 'Harga per gram tidak boleh negatif'),
  price_per_kg: z.number().min(0, 'Harga per kg tidak boleh negatif'),
});

export type IngredientInput = z.infer<typeof ingredientSchema>;
