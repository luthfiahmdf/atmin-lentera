"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Eye, Search, Trash2, CreditCard } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ViewToggle, type ViewMode } from "@/components/view-toggle";
import { formatDate, formatRupiah } from "@/lib/format";
import { useOrders } from "@/lib/queries/orders";
import { OrderDeleteDialog } from "@/components/orders/order-delete-dialog";
import { OrderStatusDialog } from "@/components/orders/order-status-dialog";
import { OrderDetailDialog } from "@/components/orders/order-detail-dialog";
import { cn } from "@/lib/utils";
import type { Order } from "@/lib/types";

const DEFAULT_LIMIT = 10;

const SORT_OPTIONS = [
  { label: "Terbaru", value: "created_at-desc", sort_by: "created_at", sort_order: "desc" },
  { label: "Terlama", value: "created_at-asc", sort_by: "created_at", sort_order: "asc" },
  { label: "Total Tertinggi", value: "total_price-desc", sort_by: "total_price", sort_order: "desc" },
  { label: "Total Terendah", value: "total_price-asc", sort_by: "total_price", sort_order: "asc" },
  { label: "Nama Pelanggan (A-Z)", value: "customer_name-asc", sort_by: "customer_name", sort_order: "asc" },
] as const;

type SortValue = (typeof SORT_OPTIONS)[number]["value"];
type PaginationItem = number | "ellipsis-left" | "ellipsis-right";

function buildPagination(currentPage: number, totalPages: number): PaginationItem[] {
  if (totalPages <= 5) return Array.from({ length: totalPages }, (_, i) => i + 1);
  if (currentPage <= 3) return [1, 2, 3, 4, "ellipsis-right", totalPages];
  if (currentPage >= totalPages - 2) return [1, "ellipsis-left", totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
  return [1, "ellipsis-left", currentPage - 1, currentPage, currentPage + 1, "ellipsis-right", totalPages];
}

function OrderTableSkeleton() {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>No. Pesanan</TableHead>
          <TableHead>Pelanggan</TableHead>
          <TableHead>Total</TableHead>
          <TableHead>Pembayaran</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Tanggal</TableHead>
          <TableHead>Aksi</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {Array.from({ length: DEFAULT_LIMIT }).map((_, i) => (
          <TableRow key={i}>
            <TableCell><Skeleton className="h-5 w-36" /></TableCell>
            <TableCell><Skeleton className="h-5 w-28" /></TableCell>
            <TableCell><Skeleton className="h-5 w-24" /></TableCell>
            <TableCell><Skeleton className="h-5 w-16" /></TableCell>
            <TableCell><Skeleton className="h-5 w-20" /></TableCell>
            <TableCell><Skeleton className="h-5 w-24" /></TableCell>
            <TableCell><Skeleton className="h-9 w-24" /></TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

export default function OrdersPage() {
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("");
  const [selectedSort, setSelectedSort] = useState<SortValue>("created_at-desc");
  const [page, setPage] = useState(1);
  const [viewMode, setViewMode] = useState<ViewMode>("table");

  // Dialogs
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailOrder, setDetailOrder] = useState<Order | null>(null);
  const [statusOpen, setStatusOpen] = useState(false);
  const [statusOrder, setStatusOrder] = useState<Order | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteOrder, setDeleteOrder] = useState<Order | null>(null);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timeout);
  }, [searchInput]);

  const sortOption = SORT_OPTIONS.find((o) => o.value === selectedSort) ?? SORT_OPTIONS[0];

  const { data: ordersResponse, isLoading, isError, refetch } = useOrders({
    page,
    limit: DEFAULT_LIMIT,
    customer_name: debouncedSearch || undefined,
    status: statusFilter || undefined,
    payment_method: paymentFilter || undefined,
    sort_by: sortOption.sort_by,
    sort_order: sortOption.sort_order,
  });

  const orders = ordersResponse?.data ?? [];
  const pagination = ordersResponse?.pagination;
  const totalOrders = pagination?.total ?? 0;
  const totalPages = pagination?.totalPages ?? 1;
  const currentPage = pagination?.page ?? page;
  const currentLimit = pagination?.limit ?? DEFAULT_LIMIT;
  const rangeStart = totalOrders === 0 ? 0 : (currentPage - 1) * currentLimit + 1;
  const rangeEnd = totalOrders === 0 ? 0 : rangeStart + orders.length - 1;
  const paginationItems = buildPagination(currentPage, totalPages);

  const handleViewDetail = (order: Order) => {
    setDetailOrder(order);
    setDetailOpen(true);
  };

  const handleStatusClick = (order: Order) => {
    setStatusOrder(order);
    setStatusOpen(true);
  };

  const handleDeleteClick = (order: Order) => {
    setDeleteOrder(order);
    setDeleteOpen(true);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="space-y-6"
    >
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold text-foreground tracking-tight">Pesanan</h1>
          <p className="text-sm text-muted">Kelola pesanan, filter, dan ubah status.</p>
        </div>
        <ViewToggle value={viewMode} onChange={setViewMode} />
      </div>

      <div className="rounded-xl border border-border bg-white p-5 shadow-sm space-y-5">
        {/* Filters */}
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(160px,0.6fr)_minmax(160px,0.6fr)_minmax(200px,0.8fr)]">
          <div className="space-y-1.5">
            <label htmlFor="order-search" className="text-sm font-medium text-foreground">Cari Pelanggan</label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
              <Input
                id="order-search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Nama pelanggan..."
                className="pl-10"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">Status</label>
            <Select value={statusFilter || null} onValueChange={(v) => { setStatusFilter(v ?? ""); setPage(1); }}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Semua">
                  {(value: string | null) => {
                    if (!value) return "Semua";
                    if (value === "paid") return "Sudah Bayar";
                    if (value === "unpaid") return "Belum Bayar";
                    return "Semua";
                  }}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={null}>Semua</SelectItem>
                <SelectItem value="unpaid">Belum Bayar</SelectItem>
                <SelectItem value="paid">Sudah Bayar</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">Pembayaran</label>
            <Select value={paymentFilter || null} onValueChange={(v) => { setPaymentFilter(v ?? ""); setPage(1); }}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Semua">
                  {(value: string | null) => {
                    if (!value) return "Semua";
                    if (value === "cash") return "Cash";
                    if (value === "qris") return "QRIS";
                    return "Semua";
                  }}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={null}>Semua</SelectItem>
                <SelectItem value="cash">Cash</SelectItem>
                <SelectItem value="qris">QRIS</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">Urutkan</label>
            <Select value={selectedSort} onValueChange={(v) => { setSelectedSort(v as SortValue); setPage(1); }}>
              <SelectTrigger className="w-full">
                <SelectValue>
                  {(value: string | null) => {
                    const opt = SORT_OPTIONS.find((o) => o.value === value);
                    return opt?.label ?? "Terbaru";
                  }}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {SORT_OPTIONS.map((o) => (
                  <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Table */}
        {isLoading ? (
          <OrderTableSkeleton />
        ) : isError ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-lg bg-gray-50 p-12 text-center">
            <p className="text-sm text-muted">Gagal memuat data. Silakan coba lagi.</p>
            <Button variant="neutral" onClick={() => refetch()}>Coba Lagi</Button>
          </div>
        ) : orders.length > 0 ? (
          <>
            {viewMode === "table" ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>No. Pesanan</TableHead>
                    <TableHead>Pelanggan</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead>Pembayaran</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Tanggal</TableHead>
                    <TableHead>Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {orders.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell className="font-medium text-foreground font-mono text-xs">
                        {order.order_number}
                      </TableCell>
                      <TableCell className="text-foreground">
                        {order.customer_name}
                        {order.is_friend ? (
                          <Badge variant="secondary" className="ml-1.5 text-[10px]">Teman</Badge>
                        ) : null}
                      </TableCell>
                      <TableCell className="text-muted">{formatRupiah(order.total_price)}</TableCell>
                      <TableCell className="text-muted uppercase text-xs">{order.payment_method}</TableCell>
                      <TableCell>
                        <Badge variant={order.status === "paid" ? "default" : "secondary"}>
                          {order.status === "paid" ? "Sudah Bayar" : "Belum Bayar"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-muted">{formatDate(order.created_at)}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1.5">
                          <Button variant="ghost" size="icon" onClick={() => handleViewDetail(order)} aria-label="Detail">
                            <Eye />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => handleStatusClick(order)} aria-label="Ubah status">
                            <CreditCard />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-red-500 hover:text-red-600 hover:bg-red-50"
                            onClick={() => handleDeleteClick(order)}
                            aria-label="Hapus"
                          >
                            <Trash2 />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {orders.map((order) => (
                  <div key={order.id} className="rounded-lg border border-border bg-white p-4 space-y-3">
                    <div className="space-y-1">
                      <p className="font-mono text-xs text-muted">{order.order_number}</p>
                      <p className="font-medium text-foreground">
                        {order.customer_name}
                        {order.is_friend ? (
                          <Badge variant="secondary" className="ml-1.5 text-[10px]">Teman</Badge>
                        ) : null}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <p className="font-semibold text-foreground">{formatRupiah(order.total_price)}</p>
                      <p className="text-xs uppercase text-muted">{order.payment_method}</p>
                    </div>
                    <div>
                      <Badge variant={order.status === "paid" ? "default" : "secondary"}>
                        {order.status === "paid" ? "Sudah Bayar" : "Belum Bayar"}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted">{formatDate(order.created_at)}</p>
                    <div className="flex items-center gap-1.5 pt-2">
                      <Button variant="ghost" size="icon" onClick={() => handleViewDetail(order)} aria-label="Detail">
                        <Eye size={16} />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleStatusClick(order)} aria-label="Ubah status">
                        <CreditCard size={16} />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-red-500 hover:text-red-600 hover:bg-red-50"
                        onClick={() => handleDeleteClick(order)}
                        aria-label="Hapus"
                      >
                        <Trash2 size={16} />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Pagination */}
            <div className="flex flex-col gap-4 rounded-lg bg-gray-50 p-4 md:flex-row md:items-center md:justify-between">
              <p className="text-sm text-muted">
                Menampilkan {rangeStart}-{rangeEnd} dari {totalOrders} pesanan
              </p>
              <div className="flex flex-wrap items-center gap-1.5">
                <Button variant="neutral" size="sm" disabled={currentPage <= 1} onClick={() => setPage((p) => Math.max(p - 1, 1))}>
                  Previous
                </Button>
                {paginationItems.map((item, i) =>
                  typeof item === "number" ? (
                    <Button
                      key={`${item}-${i}`}
                      variant={item === currentPage ? "default" : "ghost"}
                      size="sm"
                      className={cn("min-w-9", item === currentPage && "font-medium")}
                      onClick={() => setPage(item)}
                    >
                      {item}
                    </Button>
                  ) : (
                    <span key={`${item}-${i}`} className="flex h-9 min-w-9 items-center justify-center text-sm text-muted">...</span>
                  )
                )}
                <Button variant="neutral" size="sm" disabled={currentPage >= totalPages} onClick={() => setPage((p) => Math.min(p + 1, totalPages))}>
                  Next
                </Button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center gap-3 rounded-lg bg-gray-50 p-12 text-center">
            <p className="text-sm text-muted">Belum ada pesanan.</p>
          </div>
        )}
      </div>

      {/* Dialogs */}
      <OrderDetailDialog open={detailOpen} onOpenChange={setDetailOpen} order={detailOrder} />
      <OrderStatusDialog open={statusOpen} onOpenChange={setStatusOpen} order={statusOrder} />
      <OrderDeleteDialog open={deleteOpen} onOpenChange={setDeleteOpen} order={deleteOrder} />
    </motion.div>
  );
}
