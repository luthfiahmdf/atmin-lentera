import { z } from 'zod';

export const modifierSchema = z.object({
  product_id: z.string().uuid('ID produk harus UUID yang valid'),
  name: z.string().min(1, 'Nama modifier wajib diisi'),
  price: z.number().min(0, 'Harga tidak boleh negatif'),
});

export type ModifierInput = z.infer<typeof modifierSchema>;
