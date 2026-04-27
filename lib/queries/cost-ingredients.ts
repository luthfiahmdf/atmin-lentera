import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "@/lib/axios";
import type { CostIngredientsResponse, CostIngredient } from "@/lib/types";
import { toast } from "sonner";

export function useCostIngredients(productId?: string) {
  return useQuery<CostIngredientsResponse>({
    queryKey: ["cost-ingredients", productId],
    queryFn: async () => {
      const { data } = await axios.get(
        `/api/cost-ingredients/${productId}`
      );
      return data;
    },
    enabled: Boolean(productId),
  });
}

export function useCreateCostIngredients() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      productId,
      ingredients,
    }: {
      productId: string;
      ingredients: { ingredient_id: string; quantity: number }[];
    }) => {
      const { data } = await axios.post(
        `/api/cost-ingredients/${productId}`,
        { ingredients }
      );
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cost-ingredients"] });
      toast.success("Bahan HPP berhasil ditambahkan");
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || "Terjadi kesalahan";
      toast.error(message);
    },
  });
}

export function useUpdateCostIngredient() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      quantity,
    }: {
      id: string;
      quantity: number;
    }) => {
      const { data } = await axios.put(
        `/api/cost-ingredients/${id}`,
        { quantity }
      );
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cost-ingredients"] });
      toast.success("Bahan HPP berhasil diperbarui");
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || "Terjadi kesalahan";
      toast.error(message);
    },
  });
}

export function useDeleteCostIngredient() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await axios.delete(
        `/api/cost-ingredients/${id}`
      );
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cost-ingredients"] });
      toast.success("Bahan HPP berhasil dihapus");
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || "Terjadi kesalahan";
      toast.error(message);
    },
  });
}
