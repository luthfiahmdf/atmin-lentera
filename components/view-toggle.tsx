"use client";

import { LayoutGrid, List } from "lucide-react";
import { cn } from "@/lib/utils";

export type ViewMode = "table" | "card";

interface ViewToggleProps {
  value: ViewMode;
  onChange: (mode: ViewMode) => void;
}

export function ViewToggle({ value, onChange }: ViewToggleProps) {
  return (
    <div className="inline-flex items-center rounded-lg border border-border bg-white p-0.5">
      <button
        onClick={() => onChange("table")}
        className={cn(
          "inline-flex items-center justify-center rounded-md p-1.5 transition-colors",
          value === "table"
            ? "bg-accent text-white shadow-sm"
            : "text-muted hover:text-foreground"
        )}
        aria-label="Tampilan tabel"
        title="Tabel"
      >
        <List size={16} />
      </button>
      <button
        onClick={() => onChange("card")}
        className={cn(
          "inline-flex items-center justify-center rounded-md p-1.5 transition-colors",
          value === "card"
            ? "bg-accent text-white shadow-sm"
            : "text-muted hover:text-foreground"
        )}
        aria-label="Tampilan kartu"
        title="Kartu"
      >
        <LayoutGrid size={16} />
      </button>
    </div>
  );
}
