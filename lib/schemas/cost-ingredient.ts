import { z } from "zod";

export const costIngredientBatchSchema = z.object({
  ingredients: z
    .array(
      z.object({
        ingredient_id: z.string().uuid("ID bahan harus UUID yang valid"),
        quantity: z.number().positive("Jumlah harus lebih dari 0"),
      })
    )
    .min(1, "Minimal 1 bahan"),
});

export type CostIngredientBatchInput = z.infer<typeof costIngredientBatchSchema>;

export const costIngredientUpdateSchema = z.object({
  quantity: z.number().positive("Jumlah harus lebih dari 0"),
});

export type CostIngredientUpdateInput = z.infer<typeof costIngredientUpdateSchema>;
