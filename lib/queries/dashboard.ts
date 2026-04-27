import { useQuery } from "@tanstack/react-query";
import axios from "@/lib/axios";
import type {
  DashboardToday,
  DashboardSummary,
  TopProductsResponse,
} from "@/lib/types";

export function useDashboardToday(date?: string) {
  return useQuery<DashboardToday>({
    queryKey: ["dashboard-today", date],
    queryFn: async () => {
      const { data } = await axios.get("/api/dashboard/today", {
        params: date ? { date } : undefined,
      });
      return data;
    },
  });
}

export function useDashboardSummary(params: {
  start_date: string;
  end_date: string;
  period?: "day" | "week" | "month";
}) {
  return useQuery<DashboardSummary>({
    queryKey: ["dashboard-summary", params],
    queryFn: async () => {
      const { data } = await axios.get("/api/dashboard/summary", { params });
      return data;
    },
    enabled: Boolean(params.start_date && params.end_date),
  });
}

export function useTopProducts(params?: {
  limit?: number;
  start_date?: string;
  end_date?: string;
}) {
  return useQuery<TopProductsResponse>({
    queryKey: ["dashboard-top-products", params],
    queryFn: async () => {
      const { data } = await axios.get("/api/dashboard/top-products", {
        params,
      });
      return data;
    },
  });
}
