"use client";

import { Menu } from "lucide-react";

export function TopBar({ onMenuClick }: { onMenuClick: () => void }) {
  return (
    <div className="md:hidden sticky top-0 z-30 flex h-14 w-full items-center justify-between border-b border-border bg-white/80 backdrop-blur-sm px-4">
      <h1 className="text-lg font-semibold text-foreground tracking-tight">
        Lentera POS
      </h1>
      <button
        onClick={onMenuClick}
        className="flex items-center justify-center p-2 rounded-lg hover:bg-gray-100 transition-colors"
        aria-label="Toggle menu"
      >
        <Menu size={20} className="text-muted" />
      </button>
    </div>
  );
}
