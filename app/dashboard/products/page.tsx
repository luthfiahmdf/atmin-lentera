"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Calculator, Pencil, Plus, Search, Settings, Trash2 } from "lucide-react";

import { ProductDeleteDialog } from "@/components/products/product-delete-dialog";
import { ProductFormDialog } from "@/components/products/product-form-dialog";
import { ProductModifiersDialog } from "@/components/products/product-modifiers-dialog";
import { ProductHppDialog } from "@/components/products/product-hpp-dialog";
import { ViewToggle, type ViewMode } from "@/components/view-toggle";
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
import { formatDate, formatRupiah } from "@/lib/format";
import { useCategories } from "@/lib/queries/categories";
import { useProducts } from "@/lib/queries/products";
import { cn } from "@/lib/utils";
import type { Product } from "@/lib/types";

const DEFAULT_LIMIT = 10;

const SORT_OPTIONS = [
  {
    label: "Nama (A-Z)",
    value: "name-asc",
    sort_by: "name",
    sort_order: "asc",
  },
  {
    label: "Nama (Z-A)",
    value: "name-desc",
    sort_by: "name",
    sort_order: "desc",
  },
  {
    label: "Harga Terendah",
    value: "price-asc",
    sort_by: "price",
    sort_order: "asc",
  },
  {
    label: "Harga Tertinggi",
    value: "price-desc",
    sort_by: "price",
    sort_order: "desc",
  },
  {
    label: "Terbaru",
    value: "created_at-desc",
    sort_by: "created_at",
    sort_order: "desc",
  },
  {
    label: "Terlama",
    value: "created_at-asc",
    sort_by: "created_at",
    sort_order: "asc",
  },
] as const;

type SortValue = (typeof SORT_OPTIONS)[number]["value"];
type PaginationItem = number | "ellipsis-left" | "ellipsis-right";

function buildPagination(currentPage: number, totalPages: number): PaginationItem[] {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  if (currentPage <= 3) {
    return [1, 2, 3, 4, "ellipsis-right", totalPages];
  }

  if (currentPage >= totalPages - 2) {
    return [1, "ellipsis-left", totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
  }

  return [
    1,
    "ellipsis-left",
    currentPage - 1,
    currentPage,
    currentPage + 1,
    "ellipsis-right",
    totalPages,
  ];
}

function ProductTableSkeleton() {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Nama</TableHead>
          <TableHead>Kategori</TableHead>
          <TableHead>Harga</TableHead>
          <TableHead>Harga Diskon</TableHead>
          <TableHead>Modifier</TableHead>
          <TableHead>Dibuat</TableHead>
          <TableHead>Aksi</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {Array.from({ length: DEFAULT_LIMIT }).map((_, index) => (
          <TableRow key={index}>
            <TableCell>
              <Skeleton className="h-5 w-40" />
            </TableCell>
            <TableCell>
              <Skeleton className="h-5 w-32" />
            </TableCell>
            <TableCell>
              <Skeleton className="h-5 w-28" />
            </TableCell>
            <TableCell>
              <Skeleton className="h-5 w-28" />
            </TableCell>
            <TableCell>
              <Skeleton className="h-5 w-16" />
            </TableCell>
            <TableCell>
              <Skeleton className="h-5 w-24" />
            </TableCell>
            <TableCell>
              <div className="flex items-center gap-2">
                <Skeleton className="h-9 w-9" />
                <Skeleton className="h-9 w-9" />
                <Skeleton className="h-9 w-9" />
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

export default function ProductsPage() {
  const [formOpen, setFormOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | undefined>(
    undefined,
  );
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);
  const [modifiersOpen, setModifiersOpen] = useState(false);
  const [modifiersProduct, setModifiersProduct] = useState<Product | null>(null);
  const [hppOpen, setHppOpen] = useState(false);
  const [hppProduct, setHppProduct] = useState<Product | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>("table");
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedCategoryId, setSelectedCategoryId] = useState("");
  const [selectedSort, setSelectedSort] = useState<SortValue>("created_at-desc");
  const [page, setPage] = useState(1);

  const { data: categories = [] } = useCategories();

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 300);

    return () => window.clearTimeout(timeout);
  }, [searchInput]);

  const selectedSortOption = useMemo(
    () =>
      SORT_OPTIONS.find((option) => option.value === selectedSort) ??
      SORT_OPTIONS[SORT_OPTIONS.length - 1],
    [selectedSort],
  );

  const {
    data: productsResponse,
    isLoading,
    isError,
    refetch,
  } = useProducts({
    page,
    limit: DEFAULT_LIMIT,
    category_id: selectedCategoryId || undefined,
    search: debouncedSearch || undefined,
    sort_by: selectedSortOption.sort_by,
    sort_order: selectedSortOption.sort_order,
  });

  const products = productsResponse?.data ?? [];
  const pagination = productsResponse?.pagination;
  const totalProducts = pagination?.total ?? 0;
  const totalPages = pagination?.totalPages ?? 1;
  const currentPage = pagination?.page ?? page;
  const currentLimit = pagination?.limit ?? DEFAULT_LIMIT;
  const rangeStart = totalProducts === 0 ? 0 : (currentPage - 1) * currentLimit + 1;
  const rangeEnd = totalProducts === 0 ? 0 : rangeStart + products.length - 1;
  const paginationItems = buildPagination(currentPage, totalPages);

  const handleCreate = () => {
    setSelectedProduct(undefined);
    setFormOpen(true);
  };

  const handleEdit = (product: Product) => {
    setSelectedProduct(product);
    setFormOpen(true);
  };

  const handleDeleteClick = (product: Product) => {
    setProductToDelete(product);
    setDeleteOpen(true);
  };

  const handleModifiersClick = (product: Product) => {
    setModifiersProduct(product);
    setModifiersOpen(true);
  };

  const handleHppClick = (product: Product) => {
    setHppProduct(product);
    setHppOpen(true);
  };

  const handleCategoryChange = (value: string | null) => {
    setSelectedCategoryId(value ?? "");
    setPage(1);
  };

  const handleSortChange = (value: string | null) => {
    const nextSort = (value as SortValue | null) ?? "created_at-desc";
    setSelectedSort(nextSort);
    setPage(1);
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
          <h1 className="text-2xl font-semibold text-foreground tracking-tight">Produk</h1>
          <p className="text-sm text-muted">
            Kelola produk, pencarian, filter kategori, dan pengurutan.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <ViewToggle value={viewMode} onChange={setViewMode} />
          <Button onClick={handleCreate}>
            <Plus />
            Tambah Produk
          </Button>
        </div>
      </div>

      <div className="rounded-xl border border-border bg-white p-5 shadow-sm space-y-5">
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(220px,0.8fr)_minmax(220px,0.8fr)]">
          <div className="space-y-1.5">
            <label htmlFor="product-search" className="text-sm font-medium text-foreground">
              Cari Produk
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
              <Input
                id="product-search"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Cari produk..."
                className="pl-10"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">Kategori</label>
            <Select value={selectedCategoryId || null} onValueChange={handleCategoryChange}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Semua Kategori">
                  {(value: string | null) => {
                    if (!value) return "Semua Kategori";
                    const cat = categories.find((c) => c.id === value);
                    return cat?.name ?? "Semua Kategori";
                  }}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={null}>Semua Kategori</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">Urutkan</label>
            <Select value={selectedSort} onValueChange={handleSortChange}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Pilih urutan">
                  {(value: string | null) => {
                    const opt = SORT_OPTIONS.find((o) => o.value === value);
                    return opt?.label ?? "Pilih urutan";
                  }}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {SORT_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {isLoading ? (
          <ProductTableSkeleton />
        ) : isError ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-lg bg-gray-50 p-12 text-center">
            <p className="text-sm text-muted">
              Gagal memuat data. Silakan coba lagi.
            </p>
            <Button variant="neutral" onClick={() => refetch()}>
              Coba Lagi
            </Button>
          </div>
        ) : products.length > 0 ? (
          <>
            {viewMode === "table" ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nama</TableHead>
                    <TableHead>Kategori</TableHead>
                    <TableHead>Harga</TableHead>
                    <TableHead>Harga Diskon</TableHead>
                    <TableHead>Modifier</TableHead>
                    <TableHead>Dibuat</TableHead>
                    <TableHead>Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {products.map((product) => {
                    const modCount = product.modifier_groups?.length ?? 0;
                    return (
                      <TableRow key={product.id}>
                        <TableCell className="font-medium text-foreground">
                          {product.name}
                        </TableCell>
                        <TableCell className="text-muted">
                          {product.category_name || "-"}
                        </TableCell>
                        <TableCell className="text-muted">
                          {formatRupiah(product.price)}
                        </TableCell>
                        <TableCell className="text-muted">
                          {product.friend_price
                            ? formatRupiah(product.friend_price)
                            : "-"}
                        </TableCell>
                        <TableCell>
                          <button
                            onClick={() => handleModifiersClick(product)}
                            className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-accent transition-colors"
                          >
                            {modCount > 0 ? (
                              <Badge variant="default">{modCount} group</Badge>
                            ) : (
                              <span className="text-xs">—</span>
                            )}
                          </button>
                        </TableCell>
                        <TableCell className="text-muted">
                          {formatDate(product.created_at)}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1.5">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleHppClick(product)}
                            aria-label={`HPP ${product.name}`}
                          >
                            <Calculator />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleModifiersClick(product)}
                            aria-label={`Modifier ${product.name}`}
                          >
                            <Settings />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleEdit(product)}
                            aria-label={`Edit ${product.name}`}
                          >
                            <Pencil />
                          </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="text-red-500 hover:text-red-600 hover:bg-red-50"
                              onClick={() => handleDeleteClick(product)}
                              aria-label={`Hapus ${product.name}`}
                            >
                              <Trash2 />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {products.map((product) => {
                  const modCount = product.modifier_groups?.length ?? 0;
                  return (
                    <div
                      key={product.id}
                      className="rounded-xl border border-border bg-white p-4 space-y-3 hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="font-medium text-foreground truncate">
                            {product.name}
                          </h3>
                          <p className="text-xs text-muted mt-0.5">
                            {product.category_name || "Tanpa kategori"}
                          </p>
                        </div>
                        {modCount > 0 && (
                          <button onClick={() => handleModifiersClick(product)}>
                            <Badge variant="default">{modCount} mod</Badge>
                          </button>
                        )}
                      </div>

                      <div className="flex items-baseline gap-3">
                        <span className="text-lg font-semibold text-foreground">
                          {formatRupiah(product.price)}
                        </span>
                        {product.friend_price ? (
                          <span className="text-sm text-muted">
                            Diskon: {formatRupiah(product.friend_price)}
                          </span>
                        ) : null}
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-border">
                        <span className="text-xs text-muted">
                          {formatDate(product.created_at)}
                        </span>
                        <div className="flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleHppClick(product)}
                          >
                            <Calculator />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleModifiersClick(product)}
                          >
                            <Settings />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleEdit(product)}
                          >
                            <Pencil />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-red-500 hover:text-red-600 hover:bg-red-50"
                            onClick={() => handleDeleteClick(product)}
                          >
                            <Trash2 />
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="flex flex-col gap-4 rounded-lg bg-gray-50 p-4 md:flex-row md:items-center md:justify-between">
              <p className="text-sm text-muted">
                Menampilkan {rangeStart}-{rangeEnd} dari {totalProducts} produk
              </p>

              <div className="flex flex-wrap items-center gap-1.5">
                <Button
                  variant="neutral"
                  size="sm"
                  disabled={currentPage <= 1}
                  onClick={() => setPage((previousPage) => Math.max(previousPage - 1, 1))}
                >
                  Previous
                </Button>

                {paginationItems.map((item, index) =>
                  typeof item === "number" ? (
                    <Button
                      key={`${item}-${index}`}
                      variant={item === currentPage ? "default" : "ghost"}
                      size="sm"
                      className={cn("min-w-9", item === currentPage && "font-medium")}
                      onClick={() => setPage(item)}
                    >
                      {item}
                    </Button>
                  ) : (
                    <span
                      key={`${item}-${index}`}
                      className="flex h-9 min-w-9 items-center justify-center text-sm text-muted"
                    >
                      ...
                    </span>
                  ),
                )}

                <Button
                  variant="neutral"
                  size="sm"
                  disabled={currentPage >= totalPages}
                  onClick={() =>
                    setPage((previousPage) => Math.min(previousPage + 1, totalPages))
                  }
                >
                  Next
                </Button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center gap-3 rounded-lg bg-gray-50 p-12 text-center">
            <p className="text-sm text-muted">
              Belum ada produk. Klik &apos;Tambah Produk&apos; untuk memulai.
            </p>
            <Button onClick={handleCreate}>
              <Plus />
              Tambah Produk
            </Button>
          </div>
        )}
      </div>

      <ProductFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        product={selectedProduct}
      />

      <ProductDeleteDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        product={productToDelete}
      />

      <ProductModifiersDialog
        open={modifiersOpen}
        onOpenChange={setModifiersOpen}
        product={modifiersProduct}
      />

      <ProductHppDialog
        open={hppOpen}
        onOpenChange={setHppOpen}
        product={hppProduct}
      />
    </motion.div>
  );
}
