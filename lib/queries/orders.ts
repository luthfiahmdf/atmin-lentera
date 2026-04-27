import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "@/lib/axios";
import type { Order, OrderListResponse } from "@/lib/types";
import { toast } from "sonner";

interface OrderParams {
  page?: number;
  limit?: number;
  status?: string;
  payment_method?: string;
  start_date?: string;
  end_date?: string;
  customer_name?: string;
  user_id?: string;
  sort_by?: string;
  sort_order?: string;
}

export function useOrders(params?: OrderParams) {
  return useQuery<OrderListResponse>({
    queryKey: ["orders", params],
    queryFn: async () => {
      const { data } = await axios.get("/api/orders", { params });
      return data;
    },
  });
}

export function useOrder(id?: string) {
  return useQuery<Order>({
    queryKey: ["orders", id],
    queryFn: async () => {
      const { data } = await axios.get(`/api/orders/${id}`);
      return data;
    },
    enabled: Boolean(id),
  });
}

export function useCreateOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: {
      user_id: string;
      customer_name: string;
      payment_method: "cash" | "qris";
      discount_amount?: number;
      is_friend?: boolean;
      status?: "paid" | "unpaid";
      notes?: string;
      items: { product_id: string; quantity: number; modifiers?: string[] }[];
    }) => {
      const { data } = await axios.post("/api/orders", input);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      toast.success("Pesanan berhasil dibuat");
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || "Terjadi kesalahan";
      toast.error(message);
    },
  });
}

export function useDeleteOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await axios.delete(`/api/orders/${id}`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      toast.success("Pesanan berhasil dihapus");
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || "Terjadi kesalahan";
      toast.error(message);
    },
  });
}

export function useUpdateOrderStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      status,
    }: {
      id: string;
      status: "paid" | "unpaid";
    }) => {
      const { data } = await axios.put(`/api/orders/${id}/status`, { status });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      toast.success("Status pesanan berhasil diperbarui");
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || "Terjadi kesalahan";
      toast.error(message);
    },
  });
}

export function useUpdateOrderDiscount() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      discount_amount,
    }: {
      id: string;
      discount_amount: number;
    }) => {
      const { data } = await axios.put(`/api/orders/${id}/discount`, {
        discount_amount,
      });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      toast.success("Diskon pesanan berhasil diperbarui");
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || "Terjadi kesalahan";
      toast.error(message);
    },
  });
}

export function useAddOrderItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      orderId,
      ...input
    }: {
      orderId: string;
      product_id: string;
      quantity: number;
      modifiers?: string[];
    }) => {
      const { data } = await axios.post(`/api/orders/${orderId}/items`, input);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      toast.success("Item berhasil ditambahkan");
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || "Terjadi kesalahan";
      toast.error(message);
    },
  });
}

export function useUpdateOrderItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      orderId,
      itemId,
      ...input
    }: {
      orderId: string;
      itemId: string;
      quantity: number;
      modifiers?: string[];
    }) => {
      const { data } = await axios.put(
        `/api/orders/${orderId}/items/${itemId}`,
        input
      );
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      toast.success("Item berhasil diperbarui");
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || "Terjadi kesalahan";
      toast.error(message);
    },
  });
}

export function useDeleteOrderItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      orderId,
      itemId,
    }: {
      orderId: string;
      itemId: string;
    }) => {
      const { data } = await axios.delete(
        `/api/orders/${orderId}/items/${itemId}`
      );
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      toast.success("Item berhasil dihapus");
    },
    onError: (error: any) => {
      const message = error?.response?.data?.message || "Terjadi kesalahan";
      toast.error(message);
    },
  });
}
