import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "@/lib/axios";
import type { ModifierGroup } from "@/lib/types";
import type { ModifierGroupInput } from "@/lib/schemas/modifier-group";
import { toast } from "sonner";

export function useModifierGroups() {
  return useQuery<ModifierGroup[]>({
    queryKey: ["modifier-groups"],
    queryFn: async () => {
      const { data } = await axios.get("/api/modifier-groups");
      return data;
    },
  });
}

export function useModifierGroup(id?: string) {
  return useQuery<ModifierGroup>({
    queryKey: ["modifier-groups", id],
    queryFn: async () => {
      const { data } = await axios.get(`/api/modifier-groups/${id}`);
      return data;
    },
    enabled: Boolean(id),
  });
}

export function useCreateModifierGroup() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: ModifierGroupInput) => {
      const { data } = await axios.post("/api/modifier-groups", input);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["modifier-groups"] });
      toast.success("Modifier group berhasil ditambahkan");
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || "Terjadi kesalahan";
      toast.error(message);
    },
  });
}

export function useUpdateModifierGroup() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      ...input
    }: { id: string } & ModifierGroupInput) => {
      const { data } = await axios.put(`/api/modifier-groups/${id}`, input);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["modifier-groups"] });
      toast.success("Modifier group berhasil diperbarui");
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || "Terjadi kesalahan";
      toast.error(message);
    },
  });
}

export function useDeleteModifierGroup() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await axios.delete(`/api/modifier-groups/${id}`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["modifier-groups"] });
      queryClient.invalidateQueries({ queryKey: ["modifier-options"] });
      queryClient.invalidateQueries({ queryKey: ["product-modifier-groups"] });
      toast.success("Modifier group berhasil dihapus");
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || "Terjadi kesalahan";
      toast.error(message);
    },
  });
}
