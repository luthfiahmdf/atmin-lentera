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
import { useDeleteOrder } from "@/lib/queries/orders";
import type { Order } from "@/lib/types";

interface OrderDeleteDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  order: Order | null;
}

export function OrderDeleteDialog({
  open,
  onOpenChange,
  order,
}: OrderDeleteDialogProps) {
  const deleteOrder = useDeleteOrder();

  const handleDelete = () => {
    if (!order) return;

    deleteOrder.mutate(order.id, {
      onSuccess: () => {
        onOpenChange(false);
      },
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Hapus Pesanan</DialogTitle>
          <DialogDescription>
            Apakah Anda yakin ingin menghapus pesanan ini?
          </DialogDescription>
        </DialogHeader>

        {order ? (
          <p className="text-sm text-foreground">
            Pesanan:{" "}
            <span className="font-semibold">{order.order_number}</span>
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
            disabled={deleteOrder.isPending}
            onClick={handleDelete}
          >
            {deleteOrder.isPending ? "Menghapus..." : "Hapus"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
