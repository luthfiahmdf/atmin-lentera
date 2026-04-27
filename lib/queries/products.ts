import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "@/lib/axios";
import type { Product, ProductListResponse } from "@/lib/types";
import type { ProductInput } from "@/lib/schemas/product";
import { toast } from "sonner";

interface ProductParams {
  page?: number;
  limit?: number;
  category_id?: string;
  search?: string;
  sort_by?: string;
  sort_order?: string;
}

export function useProducts(params?: ProductParams) {
  return useQuery<ProductListResponse>({
    queryKey: ["products", params],
    queryFn: async () => {
      const { data } = await axios.get("/api/products", { params });
      return data;
    },
  });
}

export function useCreateProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: ProductInput) => {
      const { data } = await axios.post("/api/products", input);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      toast.success("Produk berhasil ditambahkan");
    },
    onError: (error: any) => {
      const message =
        error?.response?.data?.message || "Terjadi kesalahan";
      toast.error(message);
    },
  });
}

export function useUpdateProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      ...input
    }: { id: string } & Partial<ProductInput>) => {
      const { data } = await axios.put(`/api/products/${id}`, input);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      toast.success("Produk berhasil diperbarui");
    },
    onError: (error: any) => {
      const message =
        error?.response?.data?.message || "Terjadi kesalahan";
      toast.error(message);
    },
  });
}

export function useDeleteProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await axios.delete(`/api/products/${id}`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      toast.success("Produk berhasil dihapus");
    },
    onError: (error: any) => {
      const message =
        error?.response?.data?.message || "Terjadi kesalahan";
      toast.error(message);
    },
  });
}
