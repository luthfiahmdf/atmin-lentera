import { z } from "zod";

export const productModifierGroupSchema = z.object({
  product_id: z.string().uuid("ID produk harus UUID yang valid"),
  modifier_group_id: z.string().uuid("ID modifier group harus UUID yang valid"),
});

export type ProductModifierGroupInput = z.infer<typeof productModifierGroupSchema>;
