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
import { useDeleteModifierGroup } from "@/lib/queries/modifier-groups";
import type { ModifierGroup } from "@/lib/types";

interface ModifierGroupDeleteDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  group: ModifierGroup | null;
}

export function ModifierGroupDeleteDialog({
  open,
  onOpenChange,
  group,
}: ModifierGroupDeleteDialogProps) {
  const deleteGroup = useDeleteModifierGroup();

  const handleDelete = () => {
    if (!group) return;

    deleteGroup.mutate(group.id, {
      onSuccess: () => {
        onOpenChange(false);
      },
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Hapus Modifier Group</DialogTitle>
          <DialogDescription>
            Semua opsi dan assignment ke produk akan ikut terhapus.
          </DialogDescription>
        </DialogHeader>

        {group ? (
          <p className="text-sm text-foreground">
            Group: <span className="font-semibold">{group.name}</span>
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
            disabled={deleteGroup.isPending}
            onClick={handleDelete}
          >
            {deleteGroup.isPending ? "Menghapus..." : "Hapus"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
