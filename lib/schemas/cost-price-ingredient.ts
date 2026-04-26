import { z } from 'zod';

export const costPriceIngredientSchema = z.object({
  cost_price_id: z.string().uuid('ID harga pokok wajib UUID yang valid'),
  ingredients: z.array(
    z.object({
      ingredient_id: z.string().uuid('ID bahan baku wajib UUID yang valid'),
      quantity_in_grams: z.number().min(0, 'Kuantitas tidak boleh negatif'),
    })
  ),
});

export const costPriceIngredientUpdateSchema = z.object({
  quantity_in_grams: z.number().min(0, 'Kuantitas tidak boleh negatif'),
});

export type CostPriceIngredientInput = z.infer<typeof costPriceIngredientSchema>;
export type CostPriceIngredientUpdateInput = z.infer<typeof costPriceIngredientUpdateSchema>;
