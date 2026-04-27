import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "@/lib/axios";
import type { ModifierOption } from "@/lib/types";
import type { ModifierOptionInput } from "@/lib/schemas/modifier-option";
import { toast } from "sonner";

export function useModifierOptions(modifierGroupId?: string) {
  return useQuery<ModifierOption[]>({
    queryKey: ["modifier-options", modifierGroupId],
    queryFn: async () => {
      const { data } = await axios.get("/api/modifier-options", {
        params: modifierGroupId
          ? { modifier_group_id: modifierGroupId }
          : undefined,
      });
      return data;
    },
  });
}

export function useCreateModifierOption() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: ModifierOptionInput) => {
      const { data } = await axios.post("/api/modifier-options", input);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["modifier-options"] });
      queryClient.invalidateQueries({ queryKey: ["modifier-groups"] });
      toast.success("Opsi modifier berhasil ditambahkan");
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || "Terjadi kesalahan";
      toast.error(message);
    },
  });
}

export function useUpdateModifierOption() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      ...input
    }: { id: string } & ModifierOptionInput) => {
      const { data } = await axios.put(`/api/modifier-options/${id}`, input);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["modifier-options"] });
      queryClient.invalidateQueries({ queryKey: ["modifier-groups"] });
      toast.success("Opsi modifier berhasil diperbarui");
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || "Terjadi kesalahan";
      toast.error(message);
    },
  });
}

export function useDeleteModifierOption() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await axios.delete(`/api/modifier-options/${id}`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["modifier-options"] });
      queryClient.invalidateQueries({ queryKey: ["modifier-groups"] });
      toast.success("Opsi modifier berhasil dihapus");
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || "Terjadi kesalahan";
      toast.error(message);
    },
  });
}
