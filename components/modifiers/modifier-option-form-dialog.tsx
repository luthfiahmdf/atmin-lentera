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
import {
  useCreateModifierOption,
  useUpdateModifierOption,
} from "@/lib/queries/modifier-options";
import {
  modifierOptionSchema,
  type ModifierOptionInput,
} from "@/lib/schemas/modifier-option";
import type { ModifierOption } from "@/lib/types";

interface ModifierOptionFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  groupId: string;
  option?: ModifierOption;
}

export function ModifierOptionFormDialog({
  open,
  onOpenChange,
  groupId,
  option,
}: ModifierOptionFormDialogProps) {
  const isEdit = Boolean(option);
  const createOption = useCreateModifierOption();
  const updateOption = useUpdateModifierOption();

  const defaultValues: ModifierOptionInput = {
    modifier_group_id: groupId,
    name: "",
    price: 0,
    is_default: false,
  };

  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ModifierOptionInput>({
    resolver: zodResolver(modifierOptionSchema),
    defaultValues,
  });

  const isPending = createOption.isPending || updateOption.isPending;

  useEffect(() => {
    if (open && option) {
      reset({
        modifier_group_id: option.modifier_group_id,
        name: option.name,
        price: option.price,
        is_default: option.is_default,
      });
      return;
    }
    reset({ ...defaultValues, modifier_group_id: groupId });
  }, [open, option, groupId, reset]);

  const onSubmit = handleSubmit((values) => {
    const payload: ModifierOptionInput = {
      modifier_group_id: groupId,
      name: values.name,
      price: Number(values.price),
      is_default: values.is_default,
    };

    if (isEdit && option) {
      updateOption.mutate(
        { id: option.id, ...payload },
        {
          onSuccess: () => {
            onOpenChange(false);
          },
        }
      );
      return;
    }

    createOption.mutate(payload, {
      onSuccess: () => {
        onOpenChange(false);
      },
    });
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? "Edit Opsi" : "Tambah Opsi"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="option-name">Nama Opsi</Label>
            <Input
              id="option-name"
              placeholder="Contoh: Less Sugar, Extra Shot"
              aria-invalid={errors.name ? "true" : "false"}
              {...register("name")}
            />
            {errors.name ? (
              <p className="text-sm text-destructive">{errors.name.message}</p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="option-price">Harga Tambahan (Rp)</Label>
            <Input
              id="option-price"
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
            <Label htmlFor="option-is-default">Default?</Label>
            <Controller
              control={control}
              name="is_default"
              render={({ field }) => (
                <Select
                  value={field.value ? "true" : "false"}
                  onValueChange={(value) => field.onChange(value === "true")}
                >
                  <SelectTrigger id="option-is-default" className="w-full">
                    <SelectValue>
                      {(value: string | null) =>
                        value === "true" ? "Ya (pre-selected)" : "Tidak"
                      }
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="false">Tidak</SelectItem>
                    <SelectItem value="true">Ya (pre-selected)</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
          </div>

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
