import { z } from 'zod';

export const costPriceSchema = z.object({
  product_id: z.string().uuid('ID produk harus UUID yang valid'),
});

export type CostPriceInput = z.infer<typeof costPriceSchema>;
