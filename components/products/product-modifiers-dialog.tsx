"use client";

import { Check, Loader2, Trash2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { useModifierGroups } from "@/lib/queries/modifier-groups";
import {
  useProductModifierGroups,
  useAssignModifierGroup,
  useUnassignModifierGroup,
} from "@/lib/queries/product-modifier-groups";
import type { Product } from "@/lib/types";

interface ProductModifiersDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product: Product | null;
}

export function ProductModifiersDialog({
  open,
  onOpenChange,
  product,
}: ProductModifiersDialogProps) {
  const { data: allGroups = [] } = useModifierGroups();
  const { data: assignments = [] } = useProductModifierGroups(product?.id);
  const assignGroup = useAssignModifierGroup();
  const unassignGroup = useUnassignModifierGroup();

  if (!product) return null;

  const assignedMap = new Map(
    assignments.map((a) => [a.modifier_group_id, a.id])
  );

  const isPending = assignGroup.isPending || unassignGroup.isPending;

  const handleToggle = (groupId: string) => {
    const assignmentId = assignedMap.get(groupId);
    if (assignmentId) {
      unassignGroup.mutate(assignmentId);
    } else {
      assignGroup.mutate({
        product_id: product.id,
        modifier_group_id: groupId,
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Modifier Groups — {product.name}</DialogTitle>
        </DialogHeader>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label>Pilih modifier groups</Label>
            <span className="text-xs text-muted">
              {assignedMap.size} dari {allGroups.length} dipilih
            </span>
          </div>

          {allGroups.length > 0 ? (
            <div className="space-y-1.5">
              {allGroups.map((group) => {
                const isAssigned = assignedMap.has(group.id);

                return (
                  <button
                    key={group.id}
                    type="button"
                    disabled={isPending}
                    onClick={() => handleToggle(group.id)}
                    className={`w-full flex items-center gap-3 rounded-lg border px-3 py-3 text-left transition-colors ${
                      isAssigned
                        ? "border-accent bg-accent/5"
                        : "border-border bg-white hover:bg-gray-50"
                    } ${isPending ? "opacity-60" : ""}`}
                  >
                    {/* Checkbox */}
                    <div
                      className={`flex items-center justify-center rounded size-5 border-2 shrink-0 transition-colors ${
                        isAssigned
                          ? "bg-accent border-accent"
                          : "border-border bg-white"
                      }`}
                    >
                      {isAssigned && <Check size={12} className="text-white" />}
                    </div>

                    {/* Label */}
                    <div className="flex-1 min-w-0">
                      <span className="text-sm font-medium text-foreground">
                        {group.name}
                      </span>
                    </div>

                    {/* Badge */}
                    <Badge variant="secondary" className="shrink-0">
                      {group.selection_type === "single"
                        ? "Pilih 1"
                        : "Pilih Banyak"}
                    </Badge>
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="text-sm text-muted py-4 text-center">
              Belum ada modifier group. Buat dulu di halaman Modifier Groups.
            </p>
          )}

          {isPending && (
            <div className="flex items-center justify-center gap-2 text-sm text-muted py-1">
              <Loader2 size={14} className="animate-spin" />
              <span>Menyimpan...</span>
            </div>
          )}
        </div>

        <div className="flex justify-end pt-2">
          <Button variant="neutral" onClick={() => onOpenChange(false)}>
            Tutup
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
