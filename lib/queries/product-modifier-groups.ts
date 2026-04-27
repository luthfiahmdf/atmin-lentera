import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "@/lib/axios";
import type { ProductModifierGroup } from "@/lib/types";
import type { ProductModifierGroupInput } from "@/lib/schemas/product-modifier-group";
import { toast } from "sonner";

export function useProductModifierGroups(productId?: string) {
  return useQuery<ProductModifierGroup[]>({
    queryKey: ["product-modifier-groups", productId],
    queryFn: async () => {
      const { data } = await axios.get("/api/product-modifier-groups", {
        params: productId ? { product_id: productId } : undefined,
      });
      return data;
    },
  });
}

export function useAssignModifierGroup() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: ProductModifierGroupInput) => {
      const { data } = await axios.post("/api/product-modifier-groups", input);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["product-modifier-groups"] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
      toast.success("Modifier group berhasil di-assign ke produk");
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || "Terjadi kesalahan";
      toast.error(message);
    },
  });
}

export function useUnassignModifierGroup() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await axios.delete(
        `/api/product-modifier-groups/${id}`
      );
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["product-modifier-groups"] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
      toast.success("Modifier group berhasil di-unassign dari produk");
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || "Terjadi kesalahan";
      toast.error(message);
    },
  });
}
