"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useDeleteIngredient } from "@/lib/queries/ingredients";
import type { Ingredient } from "@/lib/types";

interface IngredientDeleteDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  ingredient: Ingredient | null;
}

export function IngredientDeleteDialog({
  open,
  onOpenChange,
  ingredient,
}: IngredientDeleteDialogProps) {
  const deleteIngredient = useDeleteIngredient();

  const handleDelete = () => {
    if (!ingredient) return;

    deleteIngredient.mutate(ingredient.id, {
      onSuccess: () => {
        onOpenChange(false);
      },
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Hapus Bahan Baku</DialogTitle>
          <DialogDescription>
            Apakah Anda yakin ingin menghapus bahan baku ini?
          </DialogDescription>
        </DialogHeader>

        {ingredient ? (
          <p className="text-sm text-foreground">
            Bahan baku:{" "}
            <span className="font-semibold">{ingredient.name}</span>
          </p>
        ) : null}

        <DialogFooter>
          <Button
            type="button"
            variant="neutral"
            onClick={() => onOpenChange(false)}
          >
            Batal
          </Button>
          <Button
            type="button"
            variant="destructive"
            disabled={deleteIngredient.isPending}
            onClick={handleDelete}
          >
            {deleteIngredient.isPending ? "Menghapus..." : "Hapus"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
