"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate, formatRupiah } from "@/lib/format";
import type { Order } from "@/lib/types";

interface OrderDetailDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  order: Order | null;
}

function parseModifiers(modifiers: string): string[] {
  try {
    const parsed = JSON.parse(modifiers);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function OrderDetailDialog({
  open,
  onOpenChange,
  order,
}: OrderDetailDialogProps) {
  if (!order) return null;

  const items = order.items ?? [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Detail Pesanan</DialogTitle>
        </DialogHeader>

        <div className="space-y-5">
          {/* Order Info */}
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <span className="text-muted">No. Pesanan</span>
              <p className="font-medium text-foreground">
                {order.order_number}
              </p>
            </div>
            <div>
              <span className="text-muted">Pelanggan</span>
              <p className="font-medium text-foreground">
                {order.customer_name}
              </p>
            </div>
            <div>
              <span className="text-muted">Status</span>
              <div className="mt-0.5">
                <Badge
                  variant={order.status === "paid" ? "default" : "secondary"}
                >
                  {order.status === "paid" ? "Sudah Bayar" : "Belum Bayar"}
                </Badge>
              </div>
            </div>
            <div>
              <span className="text-muted">Pembayaran</span>
              <p className="font-medium text-foreground uppercase">
                {order.payment_method}
              </p>
            </div>
            <div>
              <span className="text-muted">Tanggal</span>
              <p className="font-medium text-foreground">
                {formatDate(order.created_at)}
              </p>
            </div>
            {order.is_friend ? (
              <div>
                <span className="text-muted">Tipe</span>
                <p className="font-medium text-foreground">Harga Diskon</p>
              </div>
            ) : null}
            {order.notes ? (
              <div className="col-span-2">
                <span className="text-muted">Catatan</span>
                <p className="font-medium text-foreground">{order.notes}</p>
              </div>
            ) : null}
          </div>

          {/* Items */}
          {items.length > 0 ? (
            <div>
              <h3 className="text-sm font-medium text-foreground mb-2">
                Item Pesanan
              </h3>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Produk</TableHead>
                    <TableHead>Modifier</TableHead>
                    <TableHead>Qty</TableHead>
                    <TableHead>Harga</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((item) => {
                    const mods = parseModifiers(item.modifiers);
                    return (
                      <TableRow key={item.id}>
                        <TableCell className="font-medium text-foreground">
                          {item.product_name}
                        </TableCell>
                        <TableCell className="text-muted">
                          {mods.length > 0 ? mods.join(", ") : "—"}
                        </TableCell>
                        <TableCell className="text-muted">
                          {item.quantity}
                        </TableCell>
                        <TableCell className="text-muted">
                          {formatRupiah(item.price)}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          ) : null}

          {/* Totals */}
          <div className="border-t border-border pt-3 space-y-1 text-sm">
            <div className="flex justify-between">
              <span className="text-muted">Subtotal</span>
              <span className="text-foreground">
                {formatRupiah(order.subtotal)}
              </span>
            </div>
            {order.discount_amount > 0 ? (
              <div className="flex justify-between">
                <span className="text-muted">Diskon</span>
                <span className="text-red-500">
                  -{formatRupiah(order.discount_amount)}
                </span>
              </div>
            ) : null}
            <div className="flex justify-between font-semibold text-base pt-1">
              <span className="text-foreground">Total</span>
              <span className="text-foreground">
                {formatRupiah(order.total_price)}
              </span>
            </div>
          </div>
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
