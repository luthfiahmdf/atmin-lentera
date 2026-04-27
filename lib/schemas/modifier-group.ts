import { z } from "zod";

export const modifierGroupSchema = z.object({
  name: z.string().min(1, "Nama group wajib diisi"),
  selection_type: z.enum(["single", "multiple"], "Tipe seleksi wajib dipilih"),
});

export type ModifierGroupInput = z.infer<typeof modifierGroupSchema>;
