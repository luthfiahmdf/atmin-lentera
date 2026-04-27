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
import { useDeleteModifierOption } from "@/lib/queries/modifier-options";
import type { ModifierOption } from "@/lib/types";

interface ModifierOptionDeleteDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  option: ModifierOption | null;
}

export function ModifierOptionDeleteDialog({
  open,
  onOpenChange,
  option,
}: ModifierOptionDeleteDialogProps) {
  const deleteOption = useDeleteModifierOption();

  const handleDelete = () => {
    if (!option) return;

    deleteOption.mutate(option.id, {
      onSuccess: () => {
        onOpenChange(false);
      },
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Hapus Opsi Modifier</DialogTitle>
          <DialogDescription>
            Apakah Anda yakin ingin menghapus opsi ini?
          </DialogDescription>
        </DialogHeader>

        {option ? (
          <p className="text-sm text-foreground">
            Opsi: <span className="font-semibold">{option.name}</span>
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
            disabled={deleteOption.isPending}
            onClick={handleDelete}
          >
            {deleteOption.isPending ? "Menghapus..." : "Hapus"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
