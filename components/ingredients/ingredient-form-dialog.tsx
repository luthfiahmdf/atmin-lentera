"use client";

import { useEffect, useRef } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ingredientSchema,
  type IngredientInput,
} from "@/lib/schemas/ingredient";
import {
  useCreateIngredient,
  useUpdateIngredient,
} from "@/lib/queries/ingredients";
import type { Ingredient } from "@/lib/types";

interface IngredientFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  ingredient?: Ingredient;
}

export function IngredientFormDialog({
  open,
  onOpenChange,
  ingredient,
}: IngredientFormDialogProps) {
  const isEdit = Boolean(ingredient);
  // Track which field the user is actively editing so we only
  // auto-calculate the *other* field.
  const editingField = useRef<"gram" | "kg" | null>(null);

  const {
    control,
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<IngredientInput>({
    resolver: zodResolver(ingredientSchema),
    defaultValues: {
      name: "",
      unit_type: "gram",
      price_per_gram: 0,
      price_per_kg: 0,
      price_per_pcs: 0,
    },
  });

  const createIngredient = useCreateIngredient();
  const updateIngredient = useUpdateIngredient();
  const isPending = createIngredient.isPending || updateIngredient.isPending;
  const unitType = watch("unit_type");

  // Reset price fields when switching unit type so validation doesn't block submit
  useEffect(() => {
    if (unitType === "gram") {
      const g = watch("price_per_gram");
      const k = watch("price_per_kg");
      if (typeof g !== "number" || Number.isNaN(g)) setValue("price_per_gram", 0);
      if (typeof k !== "number" || Number.isNaN(k)) setValue("price_per_kg", 0);
    } else {
      const p = watch("price_per_pcs");
      if (typeof p !== "number" || Number.isNaN(p)) setValue("price_per_pcs", 0);
    }
  }, [unitType, setValue]);

  useEffect(() => {
    if (open && ingredient) {
      reset({
        name: ingredient.name,
        unit_type: ingredient.unit_type ?? "gram",
        price_per_gram: ingredient.price_per_gram ?? 0,
        price_per_kg: ingredient.price_per_kg ?? 0,
        price_per_pcs: ingredient.price_per_pcs ?? 0,
      });
    } else if (open) {
      reset({ name: "", unit_type: "gram", price_per_gram: 0, price_per_kg: 0, price_per_pcs: 0 });
    }
  }, [open, ingredient, reset]);

  // Watch price_per_kg → auto-calculate price_per_gram
  const pricePerKg = watch("price_per_kg");
  useEffect(() => {
    if (editingField.current !== "kg" || unitType !== "gram") return;
    const kg = Number(pricePerKg);
    if (!Number.isNaN(kg) && kg >= 0) {
      setValue("price_per_gram", Math.round((kg / 1000) * 1e6) / 1e6);
    }
  }, [pricePerKg, setValue, unitType]);

  // Watch price_per_gram → auto-calculate price_per_kg
  const pricePerGram = watch("price_per_gram");
  useEffect(() => {
    if (editingField.current !== "gram" || unitType !== "gram") return;
    const gram = Number(pricePerGram);
    if (!Number.isNaN(gram) && gram >= 0) {
      setValue("price_per_kg", Math.round(gram * 1000 * 1e6) / 1e6);
    }
  }, [pricePerGram, setValue, unitType]);

  const onSubmit = handleSubmit((values) => {
    const payload: Record<string, unknown> = {
      name: values.name,
      unit_type: values.unit_type,
    };

    if (values.unit_type === "gram") {
      payload.price_per_gram = values.price_per_gram ?? 0;
      payload.price_per_kg = values.price_per_kg ?? 0;
      payload.price_per_pcs = 0;
    } else {
      payload.price_per_pcs = values.price_per_pcs ?? 0;
      payload.price_per_gram = 0;
      payload.price_per_kg = 0;
    }

    if (isEdit && ingredient) {
      updateIngredient.mutate(
        { id: ingredient.id, ...payload } as any,
        { onSuccess: () => onOpenChange(false) }
      );
    } else {
      createIngredient.mutate(payload as any, {
        onSuccess: () => onOpenChange(false),
      });
    }
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? "Edit Bahan Baku" : "Tambah Bahan Baku"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="ingredient-name">Nama</Label>
            <Input
              id="ingredient-name"
              placeholder="Masukkan nama bahan baku"
              aria-invalid={errors.name ? "true" : "false"}
              {...register("name")}
            />
            {errors.name ? (
              <p className="text-sm text-destructive">{errors.name.message}</p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label>Tipe Unit</Label>
            <Controller
              control={control}
              name="unit_type"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger className="w-full">
                    <SelectValue>
                      {(value: string | null) =>
                        value === "pcs" ? "Per Pcs (satuan)" : "Per Gram/Kg"
                      }
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="gram">Per Gram/Kg</SelectItem>
                    <SelectItem value="pcs">Per Pcs (satuan)</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          {unitType === "gram" ? (
            <>
              <div className="space-y-2">
                <Label htmlFor="ingredient-price-per-kg">Harga per Kg (Rp)</Label>
                <Input
                  id="ingredient-price-per-kg"
                  type="number"
                  step="any"
                  placeholder="0"
                  {...register("price_per_kg", { valueAsNumber: true })}
                  onFocus={() => { editingField.current = "kg"; }}
                  onChange={(e) => {
                    editingField.current = "kg";
                    register("price_per_kg", { valueAsNumber: true }).onChange(e);
                  }}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="ingredient-price-per-gram">
                  Harga per Gram (Rp)
                  <span className="ml-1.5 text-xs text-muted font-normal">
                    otomatis dari harga/kg
                  </span>
                </Label>
                <Input
                  id="ingredient-price-per-gram"
                  type="number"
                  step="any"
                  placeholder="0"
                  {...register("price_per_gram", { valueAsNumber: true })}
                  onFocus={() => { editingField.current = "gram"; }}
                  onChange={(e) => {
                    editingField.current = "gram";
                    register("price_per_gram", { valueAsNumber: true }).onChange(e);
                  }}
                />
              </div>
            </>
          ) : (
            <div className="space-y-2">
              <Label htmlFor="ingredient-price-per-pcs">Harga per Pcs (Rp)</Label>
              <Input
                id="ingredient-price-per-pcs"
                type="number"
                step="any"
                placeholder="0"
                {...register("price_per_pcs", { valueAsNumber: true })}
              />
            </div>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="neutral"
              onClick={() => onOpenChange(false)}
            >
              Batal
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Menyimpan..." : "Simpan"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
