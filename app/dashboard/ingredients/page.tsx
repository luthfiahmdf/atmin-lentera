"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Pencil, Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { ViewToggle, type ViewMode } from "@/components/view-toggle";
import { useIngredients } from "@/lib/queries/ingredients";
import { formatDate, formatRupiah } from "@/lib/format";
import { IngredientFormDialog } from "@/components/ingredients/ingredient-form-dialog";
import { IngredientDeleteDialog } from "@/components/ingredients/ingredient-delete-dialog";
import type { Ingredient } from "@/lib/types";

export default function IngredientsPage() {
  const { data: ingredients, isLoading, isError, refetch } = useIngredients();

  const [viewMode, setViewMode] = useState<ViewMode>("table");
  const [formOpen, setFormOpen] = useState(false);
  const [editIngredient, setEditIngredient] = useState<Ingredient | undefined>(
    undefined,
  );
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteIngredient, setDeleteIngredient] = useState<Ingredient | null>(
    null,
  );

  const handleCreate = () => {
    setEditIngredient(undefined);
    setFormOpen(true);
  };

  const handleEdit = (ingredient: Ingredient) => {
    setEditIngredient(ingredient);
    setFormOpen(true);
  };

  const handleDeleteClick = (ingredient: Ingredient) => {
    setDeleteIngredient(ingredient);
    setDeleteOpen(true);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="space-y-6"
    >
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold text-foreground tracking-tight">Bahan Baku</h1>
          <p className="text-sm text-muted">Kelola bahan baku dan harga.</p>
        </div>
        <div className="flex items-center gap-2">
          <ViewToggle value={viewMode} onChange={setViewMode} />
          <Button onClick={handleCreate}>
            <Plus />
            Tambah Bahan Baku
          </Button>
        </div>
      </div>

      <div className="rounded-xl border border-border bg-white shadow-sm">
        {isLoading ? (
          viewMode === "table" ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nama</TableHead>
                  <TableHead>Tipe</TableHead>
                  <TableHead>Harga</TableHead>
                  <TableHead>Dibuat</TableHead>
                  <TableHead>Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell>
                      <Skeleton className="h-5 w-32" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-5 w-24" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-5 w-24" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-5 w-24" />
                    </TableCell>
                    <TableCell>
                      <Skeleton className="h-5 w-20" />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="grid gap-4 p-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="rounded-lg border border-border p-4">
                  <Skeleton className="h-5 w-32 mb-3" />
                  <Skeleton className="h-4 w-24 mb-2" />
                  <Skeleton className="h-4 w-24 mb-3" />
                  <Skeleton className="h-4 w-20" />
                </div>
              ))}
            </div>
          )
        ) : isError ? (
          <div className="flex flex-col items-center justify-center gap-3 p-12 text-center">
            <p className="text-sm text-muted">
              Gagal memuat data. Silakan coba lagi.
            </p>
            <Button variant="neutral" onClick={() => refetch()}>
              Coba Lagi
            </Button>
          </div>
        ) : ingredients && ingredients.length > 0 ? (
          viewMode === "table" ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nama</TableHead>
                  <TableHead>Tipe</TableHead>
                  <TableHead>Harga</TableHead>
                  <TableHead>Dibuat</TableHead>
                  <TableHead>Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {ingredients.map((ingredient) => (
                  <TableRow key={ingredient.id}>
                    <TableCell className="font-medium text-foreground">
                      {ingredient.name}
                    </TableCell>
                    <TableCell className="text-muted text-xs">
                      {ingredient.unit_type === "pcs" ? "Per Pcs" : "Per Gram"}
                    </TableCell>
                    <TableCell className="text-muted">
                      {ingredient.unit_type === "pcs"
                        ? `${formatRupiah(ingredient.price_per_pcs ?? 0)}/pcs`
                        : `${formatRupiah(ingredient.price_per_kg ?? 0)}/kg · ${formatRupiah(ingredient.price_per_gram ?? 0)}/g`}
                    </TableCell>
                    <TableCell className="text-muted">
                      {formatDate(ingredient.created_at)}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleEdit(ingredient)}
                        >
                          <Pencil />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-red-500 hover:text-red-600 hover:bg-red-50"
                          onClick={() => handleDeleteClick(ingredient)}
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
            <div className="grid gap-4 p-6 sm:grid-cols-2 lg:grid-cols-3">
              {ingredients.map((ingredient) => (
                <div key={ingredient.id} className="rounded-lg border border-border overflow-hidden flex flex-col">
                  <div className="p-4 flex-1">
                    <h3 className="font-medium text-foreground mb-3">
                      {ingredient.name}
                    </h3>
                    <div className="space-y-2 text-sm">
                      <p className="text-xs text-muted">{ingredient.unit_type === "pcs" ? "Per Pcs" : "Per Gram"}</p>
                      {ingredient.unit_type === "pcs" ? (
                        <div className="text-muted">
                          <span className="text-xs text-muted-foreground">Per Pcs:</span>
                          <p className="font-medium text-foreground">
                            {formatRupiah(ingredient.price_per_pcs ?? 0)}
                          </p>
                        </div>
                      ) : (
                        <>
                          <div className="text-muted">
                            <span className="text-xs text-muted-foreground">Per Kg:</span>
                            <p className="font-medium text-foreground">
                              {formatRupiah(ingredient.price_per_kg ?? 0)}
                            </p>
                          </div>
                          <div className="text-muted">
                            <span className="text-xs text-muted-foreground">Per Gram:</span>
                            <p className="font-medium text-foreground">
                              {formatRupiah(ingredient.price_per_gram ?? 0)}
                            </p>
                          </div>
                        </>
                      )}
                      <p className="text-xs text-muted pt-2">
                        {formatDate(ingredient.created_at)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 p-4 border-t border-border bg-gray-50">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleEdit(ingredient)}
                    >
                      <Pencil />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-red-500 hover:text-red-600 hover:bg-red-50"
                      onClick={() => handleDeleteClick(ingredient)}
                    >
                      <Trash2 />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : (
          <div className="flex flex-col items-center justify-center gap-3 p-12 text-center">
            <p className="text-sm text-muted">
              Belum ada bahan baku. Klik &apos;Tambah Bahan Baku&apos; untuk
              memulai.
            </p>
            <Button onClick={handleCreate}>
              <Plus />
              Tambah Bahan Baku
            </Button>
          </div>
        )}
      </div>

      <IngredientFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        ingredient={editIngredient}
      />

      <IngredientDeleteDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        ingredient={deleteIngredient}
      />
    </motion.div>
  );
}
