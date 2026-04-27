"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  ShoppingCart,
  DollarSign,
  CreditCard,
  TrendingUp,
  Trophy,
  Eye,
  EyeOff,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatRupiah } from "@/lib/format";
import {
  useDashboardToday,
  useDashboardSummary,
  useTopProducts,
} from "@/lib/queries/dashboard";

const HIDDEN_MASK = "••••••";

function StatCard({
  label,
  value,
  icon: Icon,
  sub,
  hidden,
}: {
  label: string;
  value: string;
  icon: React.ElementType;
  sub?: string;
  hidden?: boolean;
}) {
  return (
    <div className="rounded-xl border border-border bg-white p-5 space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-sm text-muted">{label}</span>
        <Icon size={18} className="text-muted" />
      </div>
      <p className="text-2xl font-semibold text-foreground">
        {hidden ? HIDDEN_MASK : value}
      </p>
      {sub ? (
        <p className="text-xs text-muted">{hidden ? "••••" : sub}</p>
      ) : null}
    </div>
  );
}

function fmt(d: Date): string {
  return d.toISOString().split("T")[0];
}

function getPresetRange(preset: string): { start: string; end: string } {
  const now = new Date();
  if (preset === "7d") {
    const start = new Date(now);
    start.setDate(start.getDate() - 6);
    return { start: fmt(start), end: fmt(now) };
  }
  if (preset === "30d") {
    const start = new Date(now);
    start.setDate(start.getDate() - 29);
    return { start: fmt(start), end: fmt(now) };
  }
  // this month
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  return { start: fmt(start), end: fmt(now) };
}

export default function DashboardOverviewPage() {
  const [numbersHidden, setNumbersHidden] = useState(true);

  const mask = (text: string) => (numbersHidden ? HIDDEN_MASK : text);

  const now = new Date();
  const [startDate, setStartDate] = useState(() => {
    const d = new Date(now);
    d.setDate(d.getDate() - 29);
    return fmt(d);
  });
  const [endDate, setEndDate] = useState(() => fmt(now));
  const [period, setPeriod] = useState<"day" | "week" | "month">("day");

  const { data: today, isLoading: todayLoading } = useDashboardToday();

  const { data: summary, isLoading: summaryLoading } = useDashboardSummary({
    start_date: startDate,
    end_date: endDate,
    period,
  });

  const { data: topProducts, isLoading: topLoading } = useTopProducts({
    limit: 5,
    start_date: startDate,
    end_date: endDate,
  });

  const applyPreset = (preset: string) => {
    const range = getPresetRange(preset);
    setStartDate(range.start);
    setEndDate(range.end);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="space-y-6"
    >
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold text-foreground tracking-tight">
            Dashboard
          </h1>
          <p className="text-sm text-muted">Ringkasan penjualan hari ini.</p>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setNumbersHidden((prev) => !prev)}
          aria-label={numbersHidden ? "Tampilkan angka" : "Sembunyikan angka"}
        >
          {numbersHidden ? <EyeOff /> : <Eye />}
        </Button>
      </div>

      {/* Today Stats */}
      {todayLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
      ) : today ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Total Pesanan"
            value={String(today.total_orders)}
            icon={ShoppingCart}
            sub={`${today.paid_orders} lunas · ${today.unpaid_orders} belum bayar`}
          />
          <StatCard
            label="Pendapatan"
            value={formatRupiah(today.total_revenue)}
            icon={DollarSign}
            sub={`Rata-rata ${formatRupiah(today.average_order_value)}/pesanan`}
            hidden={numbersHidden}
          />
          <StatCard
            label="Pembayaran"
            value={`${today.cash_payments + today.qris_payments}`}
            icon={CreditCard}
            sub={`Cash: ${today.cash_payments} · QRIS: ${today.qris_payments}`}
          />
          <StatCard
            label="Profit"
            value={formatRupiah(today.total_profit)}
            icon={TrendingUp}
            sub={today.total_discount > 0 ? `Diskon: ${formatRupiah(today.total_discount)}` : undefined}
            hidden={numbersHidden}
          />
        </div>
      ) : null}

      {/* Summary Section */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-foreground">Ringkasan</h2>

        {/* Date range controls */}
        <div className="rounded-xl border border-border bg-white p-4 space-y-3">
          {/* Preset buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm text-muted mr-1">Cepat:</span>
            <Button variant="neutral" size="sm" onClick={() => applyPreset("7d")}>7 Hari</Button>
            <Button variant="neutral" size="sm" onClick={() => applyPreset("30d")}>30 Hari</Button>
            <Button variant="neutral" size="sm" onClick={() => applyPreset("month")}>Bulan Ini</Button>
          </div>

          {/* Custom date range + period */}
          <div className="flex flex-wrap items-end gap-3">
            <div className="space-y-1">
              <Label className="text-xs text-muted">Dari</Label>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-40"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-muted">Sampai</Label>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-40"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-muted">Breakdown</Label>
              <Select value={period} onValueChange={(v) => setPeriod((v as "day" | "week" | "month") ?? "day")}>
                <SelectTrigger className="w-32">
                  <SelectValue>
                    {(value: string | null) => {
                      if (value === "day") return "Harian";
                      if (value === "week") return "Mingguan";
                      if (value === "month") return "Bulanan";
                      return "Harian";
                    }}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="day">Harian</SelectItem>
                  <SelectItem value="week">Mingguan</SelectItem>
                  <SelectItem value="month">Bulanan</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Active range display */}
          <p className="text-xs text-muted">
            Menampilkan data: <span className="font-medium text-foreground">{startDate}</span> s/d <span className="font-medium text-foreground">{endDate}</span>
          </p>
        </div>

        {/* Summary cards */}
        {summaryLoading ? (
          <div className="grid gap-4 sm:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-24 rounded-xl" />
            ))}
          </div>
        ) : summary ? (
          <>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-border bg-white p-4">
                <p className="text-sm text-muted">Total Pesanan</p>
                <p className="text-xl font-semibold text-foreground mt-1">
                  {summary.total_orders}
                </p>
                <p className="text-xs text-muted mt-1">
                  {summary.paid_orders} lunas · {summary.unpaid_orders} belum
                </p>
              </div>
              <div className="rounded-xl border border-border bg-white p-4">
                <p className="text-sm text-muted">Pendapatan</p>
                <p className="text-xl font-semibold text-foreground mt-1">
                  {mask(formatRupiah(summary.total_revenue))}
                </p>
                {summary.total_discount > 0 && (
                  <p className="text-xs text-muted mt-1">
                    Diskon: {mask(formatRupiah(summary.total_discount))}
                  </p>
                )}
              </div>
              <div className="rounded-xl border border-border bg-white p-4">
                <p className="text-sm text-muted">Profit</p>
                <p className="text-xl font-semibold text-foreground mt-1">
                  {mask(formatRupiah(summary.total_profit))}
                </p>
              </div>
            </div>

            {/* Breakdown table */}
            {summary.breakdown.length > 0 && (
              <div className="rounded-xl border border-border bg-white shadow-sm">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Periode</TableHead>
                      <TableHead>Pesanan</TableHead>
                      <TableHead>Pendapatan</TableHead>
                      <TableHead>Profit</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {summary.breakdown.map((row) => (
                      <TableRow key={row.period}>
                        <TableCell className="font-medium text-foreground">
                          {row.period}
                        </TableCell>
                        <TableCell className="text-muted">
                          {row.orders}
                        </TableCell>
                        <TableCell className="text-muted">
                          {mask(formatRupiah(row.revenue))}
                        </TableCell>
                        <TableCell className="text-muted">
                          {mask(formatRupiah(row.profit))}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </>
        ) : null}
      </div>

      {/* Top Products */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Trophy size={18} className="text-accent" />
          <h2 className="text-lg font-semibold text-foreground">
            Produk Terlaris
          </h2>
        </div>

        {topLoading ? (
          <div className="space-y-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-14 rounded-xl" />
            ))}
          </div>
        ) : topProducts?.products && topProducts.products.length > 0 ? (
          <div className="rounded-xl border border-border bg-white shadow-sm">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>#</TableHead>
                  <TableHead>Produk</TableHead>
                  <TableHead>Terjual</TableHead>
                  <TableHead>Pendapatan</TableHead>
                  <TableHead>Profit</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {topProducts.products.map((product, index) => (
                  <TableRow key={product.product_id}>
                    <TableCell>
                      <Badge variant={index < 3 ? "default" : "secondary"}>
                        {index + 1}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-medium text-foreground">
                      {product.product_name}
                    </TableCell>
                    <TableCell className="text-muted">
                      {product.total_sold}
                    </TableCell>
                    <TableCell className="text-muted">
                      {mask(formatRupiah(product.total_revenue))}
                    </TableCell>
                    <TableCell className="text-muted">
                      {mask(formatRupiah(product.total_profit))}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ) : (
          <div className="rounded-xl border border-border bg-white p-8 text-center">
            <p className="text-sm text-muted">Belum ada data penjualan.</p>
          </div>
        )}
      </div>
    </motion.div>
  );
}
