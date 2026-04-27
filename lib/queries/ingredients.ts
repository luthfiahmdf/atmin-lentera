import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "@/lib/axios";
import type { Ingredient } from "@/lib/types";
import { toast } from "sonner";

export function useIngredients() {
  return useQuery<Ingredient[]>({
    queryKey: ["ingredients"],
    queryFn: async () => {
      const { data } = await axios.get("/api/ingredients");
      return data;
    },
  });
}

export function useCreateIngredient() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (
      input: Omit<Ingredient, "id" | "created_at" | "updated_at">
    ) => {
      const { data } = await axios.post("/api/ingredients", input);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["ingredients"] });
      toast.success("Bahan baku berhasil ditambahkan");
    },
    onError: (error: any) => {
      const message =
        error?.response?.data?.message || "Terjadi kesalahan";
      toast.error(message);
    },
  });
}

export function useUpdateIngredient() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      ...input
    }: { id: string } & Partial<Ingredient>) => {
      const { data } = await axios.put(`/api/ingredients/${id}`, input);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["ingredients"] });
      toast.success("Bahan baku berhasil diperbarui");
    },
    onError: (error: any) => {
      const message =
        error?.response?.data?.message || "Terjadi kesalahan";
      toast.error(message);
    },
  });
}

export function useDeleteIngredient() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await axios.delete(`/api/ingredients/${id}`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["ingredients"] });
      toast.success("Bahan baku berhasil dihapus");
    },
    onError: (error: any) => {
      const message =
        error?.response?.data?.message || "Terjadi kesalahan";
      toast.error(message);
    },
  });
}
