import { z } from 'zod';

export const productSchema = z.object({
  category_id: z.string().uuid('ID kategori harus UUID yang valid'),
  name: z.string().min(1, 'Nama produk wajib diisi'),
  description: z.string().optional(),
  price: z.number().min(0, 'Harga tidak boleh negatif'),
  friend_price: z.number().min(0, 'Harga teman tidak boleh negatif').optional(),
});

export type ProductInput = z.infer<typeof productSchema>;
