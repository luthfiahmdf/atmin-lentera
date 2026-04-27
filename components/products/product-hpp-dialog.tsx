"use client";

import { useEffect, useMemo, useState } from "react";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil, Plus, Trash2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useIngredients } from "@/lib/queries/ingredients";
import {
  useCostIngredients,
  useCreateCostIngredients,
  useUpdateCostIngredient,
  useDeleteCostIngredient,
} from "@/lib/queries/cost-ingredients";
import {
  costIngredientBatchSchema,
  type CostIngredientBatchInput,
  costIngredientUpdateSchema,
  type CostIngredientUpdateInput,
} from "@/lib/schemas/cost-ingredient";
import { formatRupiah } from "@/lib/format";
import type { Product, CostIngredient } from "@/lib/types";

interface ProductHppDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product: Product | null;
}

export function ProductHppDialog({
  open,
  onOpenChange,
  product,
}: ProductHppDialogProps) {
  const { data: allIngredients = [] } = useIngredients();
  const { data: costData } = useCostIngredients(
    open && product ? product.id : undefined
  );
  const createCost = useCreateCostIngredients();
  const updateCost = useUpdateCostIngredient();
  const deleteCost = useDeleteCostIngredient();

  const [addMode, setAddMode] = useState(false);
  const [editItem, setEditItem] = useState<CostIngredient | null>(null);

  const existingIngredients = costData?.ingredients ?? [];
  const apiTotalHpp = costData?.total_hpp ?? 0;

  const ingredientNameMap = useMemo(
    () => new Map(allIngredients.map((i) => [i.id, i.name])),
    [allIngredients]
  );
  const ingredientUnitMap = useMemo(
    () => new Map(allIngredients.map((i) => [i.id, i.unit_type ?? "gram"])),
    [allIngredients]
  );
  // Returns the unit price for an ingredient (price_per_gram or price_per_pcs)
  const getUnitPrice = (ingredientId: string): number => {
    const ing = allIngredients.find((i) => i.id === ingredientId);
    if (!ing) return 0;
    if (ing.unit_type === "pcs") return ing.price_per_pcs ?? 0;
    return ing.price_per_gram ?? 0;
  };
  const getUnitLabel = (ingredientId: string): string => {
    const unit = ingredientUnitMap.get(ingredientId);
    return unit === "pcs" ? "pcs" : "gram";
  };

  // Client-side HPP calculation from existing ingredients
  const existingHpp = useMemo(() => {
    return existingIngredients.reduce((sum, item) => {
      const unitPrice = getUnitPrice(item.ingredient_id);
      return sum + item.quantity * unitPrice;
    }, 0);
  }, [existingIngredients, allIngredients]);

  // Batch add form
  const batchForm = useForm<CostIngredientBatchInput>({
    resolver: zodResolver(costIngredientBatchSchema),
    defaultValues: { ingredients: [{ ingredient_id: "", quantity: 0 }] },
  });
  const { fields, append, remove } = useFieldArray({
    control: batchForm.control,
    name: "ingredients",
  });
  const watchedBatchIngredients = batchForm.watch("ingredients");

  // Preview HPP for batch add (existing + new)
  const batchPreviewHpp = useMemo(() => {
    if (!addMode) return 0;
    return watchedBatchIngredients.reduce((sum, item) => {
      const unitPrice = getUnitPrice(item.ingredient_id);
      const qty = Number(item.quantity) || 0;
      return sum + qty * unitPrice;
    }, 0);
  }, [addMode, watchedBatchIngredients, allIngredients]);

  // Edit form
  const editForm = useForm<CostIngredientUpdateInput>({
    resolver: zodResolver(costIngredientUpdateSchema),
    defaultValues: { quantity: 0 },
  });
  const watchedEditQty = editForm.watch("quantity");

  // Preview HPP when editing a single item's quantity
  const editPreviewHpp = useMemo(() => {
    if (!editItem) return 0;
    const editQty = Number(watchedEditQty) || 0;
    return existingIngredients.reduce((sum, item) => {
      const unitPrice = getUnitPrice(item.ingredient_id);
      const qty = item.id === editItem.id ? editQty : item.quantity;
      return sum + qty * unitPrice;
    }, 0);
  }, [editItem, watchedEditQty, existingIngredients, allIngredients]);

  // Always prefer client-side calculation (realtime).
  // Only fall back to API value when ingredient price data hasn't loaded yet.
  const baseHpp = allIngredients.length > 0 ? existingHpp : apiTotalHpp;

  const displayHpp = editItem
    ? editPreviewHpp
    : addMode
      ? baseHpp + batchPreviewHpp
      : baseHpp;

  const isPreview = editItem !== null || addMode;

  useEffect(() => {
    if (addMode) {
      batchForm.reset({ ingredients: [{ ingredient_id: "", quantity: 0 }] });
    }
  }, [addMode]);

  useEffect(() => {
    if (editItem) {
      editForm.reset({ quantity: editItem.quantity });
    }
  }, [editItem]);

  if (!product) return null;

  const handleBatchSubmit = batchForm.handleSubmit((values) => {
    createCost.mutate(
      {
        productId: product.id,
        ingredients: values.ingredients.map((i) => ({
          ingredient_id: i.ingredient_id,
          quantity: Number(i.quantity),
        })),
      },
      { onSuccess: () => setAddMode(false) }
    );
  });

  const handleEditSubmit = editForm.handleSubmit((values) => {
    if (!editItem) return;
    updateCost.mutate(
      { id: editItem.id, quantity: Number(values.quantity) },
      { onSuccess: () => setEditItem(null) }
    );
  });

  const handleDelete = (id: string) => {
    deleteCost.mutate(id);
  };

  return (
    <Dialog open={open} onOpenChange={(v) => { onOpenChange(v); setAddMode(false); setEditItem(null); }}>
      <DialogContent className="sm:max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>HPP — {product.name}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Total HPP — live preview */}
          <div className="flex items-center justify-between rounded-lg bg-gray-50 px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted">Total HPP</span>
              {isPreview && (
                <Badge variant="default" className="text-[10px]">preview</Badge>
              )}
            </div>
            <span className="text-lg font-semibold text-foreground tabular-nums">
              {formatRupiah(displayHpp)}
            </span>
          </div>

          {/* Existing ingredients */}
          {existingIngredients.length > 0 ? (
            <div className="space-y-2">
              <Label>Bahan Baku</Label>
              {existingIngredients.map((item) => {
                const unitPrice = getUnitPrice(item.ingredient_id);
                const unitLabel = getUnitLabel(item.ingredient_id);
                const itemCost = item.quantity * unitPrice;

                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between rounded-lg border border-border px-3 py-2.5"
                  >
                    {editItem?.id === item.id ? (
                      <form onSubmit={handleEditSubmit} className="flex items-center gap-2 flex-1">
                        <span className="text-sm font-medium text-foreground flex-1">
                          {ingredientNameMap.get(item.ingredient_id) ?? item.ingredient_id}
                        </span>
                        <Input
                          type="number"
                          min="0"
                          step="1"
                          className="w-24"
                        {...editForm.register("quantity", {
                          setValueAs: (v) => (v === "" ? 0 : Number(v)),
                        })}
                      />
                      <span className="text-xs text-muted">{unitLabel}</span>
                      <span className="text-xs text-muted tabular-nums w-20 text-right">
                        {formatRupiah((Number(watchedEditQty) || 0) * unitPrice)}
                        </span>
                        <Button type="submit" size="sm" disabled={updateCost.isPending}>
                          Simpan
                        </Button>
                        <Button type="button" size="sm" variant="neutral" onClick={() => setEditItem(null)}>
                          Batal
                        </Button>
                      </form>
                    ) : (
                      <>
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          <span className="text-sm font-medium text-foreground">
                            {ingredientNameMap.get(item.ingredient_id) ?? item.ingredient_id}
                          </span>
                          <Badge variant="secondary">{item.quantity} {unitLabel}</Badge>
                          <span className="text-xs text-muted ml-auto tabular-nums">
                            {formatRupiah(itemCost)}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 ml-2">
                          <Button variant="ghost" size="icon" onClick={() => setEditItem(item)}>
                            <Pencil />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-red-500 hover:text-red-600 hover:bg-red-50"
                            disabled={deleteCost.isPending}
                            onClick={() => handleDelete(item.id)}
                          >
                            <Trash2 />
                          </Button>
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          ) : !addMode ? (
            <p className="text-sm text-muted text-center py-4">
              Belum ada bahan HPP untuk produk ini.
            </p>
          ) : null}

          {/* Add mode */}
          {addMode ? (
            <form onSubmit={handleBatchSubmit} className="space-y-3 border-t border-border pt-4">
              <Label>Tambah Bahan</Label>
              {fields.map((field, index) => {
                const selectedId = watchedBatchIngredients[index]?.ingredient_id;
                const unitPrice = getUnitPrice(selectedId);
                const unitLabel = getUnitLabel(selectedId);
                const qty = Number(watchedBatchIngredients[index]?.quantity) || 0;
                const rowCost = qty * unitPrice;

                return (
                  <div key={field.id} className="flex items-start gap-2">
                    <div className="flex-1">
                      <Controller
                        control={batchForm.control}
                        name={`ingredients.${index}.ingredient_id`}
                        render={({ field: sf }) => (
                          <Select value={sf.value || null} onValueChange={(v) => sf.onChange(v ?? "")}>
                            <SelectTrigger className="w-full">
                              <SelectValue placeholder="Pilih bahan">
                                {(value: string | null) => {
                                  if (!value) return "Pilih bahan";
                                  return ingredientNameMap.get(value) ?? "Pilih bahan";
                                }}
                              </SelectValue>
                            </SelectTrigger>
                            <SelectContent>
                              {allIngredients.map((ing) => (
                                <SelectItem key={ing.id} value={ing.id}>{ing.name}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        )}
                      />
                    </div>
                    <div className="w-24">
                      <Input
                        type="number"
                        min="0"
                        step="1"
                      placeholder={unitLabel}
                      {...batchForm.register(`ingredients.${index}.quantity`, {
                        setValueAs: (v) => (v === "" ? 0 : Number(v)),
                      })}
                      />
                    </div>
                    <span className="text-xs text-muted tabular-nums w-20 text-right pt-2.5">
                      {rowCost > 0 ? formatRupiah(rowCost) : "—"}
                    </span>
                    <Button
                      type="button"
                      variant="destructive"
                      size="icon"
                      disabled={fields.length <= 1}
                      onClick={() => remove(index)}
                    >
                      <Trash2 />
                    </Button>
                  </div>
                );
              })}
              <Button
                type="button"
                variant="neutral"
                size="sm"
                onClick={() => append({ ingredient_id: "", quantity: 0 })}
              >
                <Plus size={14} /> Tambah Baris
              </Button>
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="neutral" onClick={() => setAddMode(false)}>Batal</Button>
                <Button type="submit" disabled={createCost.isPending}>
                  {createCost.isPending ? "Menyimpan..." : "Simpan"}
                </Button>
              </div>
            </form>
          ) : (
            <Button variant="neutral" onClick={() => setAddMode(true)}>
              <Plus size={16} /> Tambah Bahan
            </Button>
          )}
        </div>

        <div className="flex justify-end pt-2">
          <Button variant="neutral" onClick={() => onOpenChange(false)}>Tutup</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
