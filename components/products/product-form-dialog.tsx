"use client";

import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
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
import { Textarea } from "@/components/ui/textarea";
import { useCategories } from "@/lib/queries/categories";
import { useCreateProduct, useUpdateProduct } from "@/lib/queries/products";
import { productSchema, type ProductInput } from "@/lib/schemas/product";
import type { Product } from "@/lib/types";

interface ProductFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product?: Product;
}

const DEFAULT_VALUES: ProductInput = {
  category_id: "",
  name: "",
  description: "",
  price: 0,
  friend_price: undefined,
};

export function ProductFormDialog({
  open,
  onOpenChange,
  product,
}: ProductFormDialogProps) {
  const isEdit = Boolean(product);
  const { data: categories = [] } = useCategories();
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();

  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProductInput>({
    resolver: zodResolver(productSchema),
    defaultValues: DEFAULT_VALUES,
  });

  const isPending = createProduct.isPending || updateProduct.isPending;

  useEffect(() => {
    if (open && product) {
      reset({
        category_id: product.category_id,
        name: product.name,
        description: product.description ?? "",
        price: product.price,
        friend_price: product.friend_price || undefined,
      });
      return;
    }

    reset(DEFAULT_VALUES);
  }, [open, product, reset]);

  const onSubmit = handleSubmit((values) => {
    const payload: ProductInput = {
      category_id: values.category_id,
      name: values.name,
      description: values.description?.trim() ? values.description.trim() : undefined,
      price: Number(values.price),
      friend_price:
        values.friend_price === undefined ? undefined : Number(values.friend_price),
    };

    if (isEdit && product) {
      updateProduct.mutate(
        { id: product.id, ...payload },
        {
          onSuccess: () => {
            onOpenChange(false);
            reset(DEFAULT_VALUES);
          },
        },
      );

      return;
    }

    createProduct.mutate(payload, {
      onSuccess: () => {
        onOpenChange(false);
        reset(DEFAULT_VALUES);
      },
    });
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit Produk" : "Tambah Produk"}</DialogTitle>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="product-category">Kategori</Label>
            <Controller
              control={control}
              name="category_id"
              render={({ field }) => (
                <Select
                  value={field.value || null}
                  onValueChange={(value) => field.onChange(value ?? "")}
                >
                  <SelectTrigger
                    id="product-category"
                    className="w-full"
                    aria-invalid={errors.category_id ? "true" : "false"}
                  >
                    <SelectValue placeholder="Pilih kategori">
                      {(value: string | null) => {
                        if (!value) return "Pilih kategori";
                        const cat = categories.find((c) => c.id === value);
                        return cat?.name ?? "Pilih kategori";
                      }}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem key={category.id} value={category.id}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.category_id ? (
              <p className="text-sm text-destructive">{errors.category_id.message}</p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="product-name">Nama</Label>
            <Input
              id="product-name"
              placeholder="Masukkan nama produk"
              aria-invalid={errors.name ? "true" : "false"}
              {...register("name")}
            />
            {errors.name ? (
              <p className="text-sm text-destructive">{errors.name.message}</p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="product-description">Deskripsi</Label>
            <Textarea
              id="product-description"
              placeholder="Masukkan deskripsi produk (opsional)"
              {...register("description")}
            />
            {errors.description ? (
              <p className="text-sm text-destructive">{errors.description.message}</p>
            ) : null}
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="product-price">Harga (Rp)</Label>
              <Input
                id="product-price"
                type="number"
                min="0"
                step="1"
                placeholder="0"
                aria-invalid={errors.price ? "true" : "false"}
                {...register("price", {
                  setValueAs: (value) => (value === "" ? 0 : Number(value)),
                })}
              />
              {errors.price ? (
                <p className="text-sm text-destructive">{errors.price.message}</p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="product-friend-price">Harga Diskon (Rp)</Label>
              <Input
                id="product-friend-price"
                type="number"
                min="0"
                step="1"
                placeholder="0"
                aria-invalid={errors.friend_price ? "true" : "false"}
                {...register("friend_price", {
                  setValueAs: (value) =>
                    value === "" || value === null ? undefined : Number(value),
                })}
              />
              {errors.friend_price ? (
                <p className="text-sm text-destructive">{errors.friend_price.message}</p>
              ) : null}
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="neutral"
              onClick={() => {
                onOpenChange(false);
                reset(DEFAULT_VALUES);
              }}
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
