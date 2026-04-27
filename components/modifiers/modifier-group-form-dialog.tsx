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
  useCreateModifierGroup,
  useUpdateModifierGroup,
} from "@/lib/queries/modifier-groups";
import {
  modifierGroupSchema,
  type ModifierGroupInput,
} from "@/lib/schemas/modifier-group";
import type { ModifierGroup } from "@/lib/types";

interface ModifierGroupFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  group?: ModifierGroup;
}

const DEFAULT_VALUES: ModifierGroupInput = {
  name: "",
  selection_type: "single",
};

export function ModifierGroupFormDialog({
  open,
  onOpenChange,
  group,
}: ModifierGroupFormDialogProps) {
  const isEdit = Boolean(group);
  const createGroup = useCreateModifierGroup();
  const updateGroup = useUpdateModifierGroup();

  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ModifierGroupInput>({
    resolver: zodResolver(modifierGroupSchema),
    defaultValues: DEFAULT_VALUES,
  });

  const isPending = createGroup.isPending || updateGroup.isPending;

  useEffect(() => {
    if (open && group) {
      reset({
        name: group.name,
        selection_type: group.selection_type,
      });
      return;
    }
    reset(DEFAULT_VALUES);
  }, [open, group, reset]);

  const onSubmit = handleSubmit((values) => {
    if (isEdit && group) {
      updateGroup.mutate(
        { id: group.id, ...values },
        {
          onSuccess: () => {
            onOpenChange(false);
            reset(DEFAULT_VALUES);
          },
        }
      );
      return;
    }

    createGroup.mutate(values, {
      onSuccess: () => {
        onOpenChange(false);
        reset(DEFAULT_VALUES);
      },
    });
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? "Edit Modifier Group" : "Tambah Modifier Group"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="group-name">Nama Group</Label>
            <Input
              id="group-name"
              placeholder="Contoh: Sugar Level, Topping"
              aria-invalid={errors.name ? "true" : "false"}
              {...register("name")}
            />
            {errors.name ? (
              <p className="text-sm text-destructive">{errors.name.message}</p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="group-selection-type">Tipe Seleksi</Label>
            <Controller
              control={control}
              name="selection_type"
              render={({ field }) => (
                <Select
                  value={field.value}
                  onValueChange={(value) => field.onChange(value)}
                >
                  <SelectTrigger id="group-selection-type" className="w-full">
                    <SelectValue placeholder="Pilih tipe">
                      {(value: string | null) => {
                        if (value === "single") return "Single (pilih 1)";
                        if (value === "multiple") return "Multiple (pilih banyak)";
                        return "Pilih tipe";
                      }}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="single">Single (pilih 1)</SelectItem>
                    <SelectItem value="multiple">
                      Multiple (pilih banyak)
                    </SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
            {errors.selection_type ? (
              <p className="text-sm text-destructive">
                {errors.selection_type.message}
              </p>
            ) : null}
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
