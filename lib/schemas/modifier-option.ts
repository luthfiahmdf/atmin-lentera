import { z } from "zod";

export const modifierOptionSchema = z.object({
  modifier_group_id: z.string().uuid("ID group harus UUID yang valid"),
  name: z.string().min(1, "Nama opsi wajib diisi"),
  price: z.number().min(0, "Harga tidak boleh negatif"),
  is_default: z.boolean(),
});

export type ModifierOptionInput = z.infer<typeof modifierOptionSchema>;
