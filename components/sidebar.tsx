"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { signOut } from "next-auth/react";
import {
  BarChart3,
  Package,
  FolderOpen,
  Beaker,
  Settings,
  ShoppingCart,
  LogOut,
  X,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

const menuItems = [
  { href: "/dashboard/overview", label: "Dashboard", icon: BarChart3 },
  { href: "/dashboard/products", label: "Produk", icon: Package },
  { href: "/dashboard/categories", label: "Kategori", icon: FolderOpen },
  { href: "/dashboard/ingredients", label: "Bahan Baku", icon: Beaker },
  { href: "/dashboard/modifiers", label: "Modifier Groups", icon: Settings },
  { href: "/dashboard/orders", label: "Pesanan", icon: ShoppingCart },
];

export function Sidebar({
  isOpen,
  onClose,
  collapsed,
  onToggleCollapse,
}: {
  isOpen: boolean;
  onClose: () => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
}) {
  const pathname = usePathname();

  const sidebarContent = (isMobile: boolean) => (
    <div
      className={cn(
        "flex h-full flex-col bg-white border-r border-border transition-[width] duration-200 ease-in-out",
        isMobile || !collapsed ? "w-64" : "w-[68px]"
      )}
    >
      {/* Header */}
      <div
        className={cn(
          "border-b border-border flex items-center",
          isMobile || !collapsed
            ? "px-6 py-5 justify-between md:justify-start gap-3"
            : "px-0 py-5 justify-center"
        )}
      >
        {(isMobile || !collapsed) && (
          <h1 className="text-lg font-semibold text-foreground tracking-tight whitespace-nowrap">
            Lentera POS
          </h1>
        )}
        {isMobile ? (
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <X size={18} className="text-muted" />
          </button>
        ) : (
          <button
            onClick={onToggleCollapse}
            className={cn(
              "p-1.5 rounded-lg hover:bg-gray-100 transition-colors",
              collapsed && "mx-auto"
            )}
          >
            {collapsed ? (
              <ChevronsRight size={18} className="text-muted" />
            ) : (
              <ChevronsLeft size={18} className="text-muted" />
            )}
          </button>
        )}
      </div>

      {/* Nav */}
      <div className="flex-1 overflow-y-auto py-3">
        <nav
          className={cn(
            "space-y-0.5",
            isMobile || !collapsed ? "px-3" : "px-2"
          )}
        >
          {menuItems.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            const isCollapsedDesktop = !isMobile && collapsed;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => {
                  if (isMobile) onClose();
                }}
                title={isCollapsedDesktop ? item.label : undefined}
                className={cn(
                  "flex items-center rounded-lg text-sm transition-colors",
                  isCollapsedDesktop
                    ? "justify-center p-2.5"
                    : "gap-3 px-3 py-2.5",
                  isActive
                    ? "bg-accent/10 text-accent font-medium"
                    : "text-muted hover:bg-gray-50 hover:text-foreground"
                )}
              >
                <Icon size={18} className="shrink-0" />
                {!isCollapsedDesktop && (
                  <span className="truncate">{item.label}</span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Logout */}
      <div
        className={cn(
          "border-t border-border",
          isMobile || !collapsed ? "p-3" : "p-2"
        )}
      >
        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          title={collapsed && !isMobile ? "Logout" : undefined}
          className={cn(
            "w-full flex items-center rounded-lg text-sm text-muted hover:bg-red-50 hover:text-red-600 transition-colors",
            isMobile || !collapsed
              ? "justify-center gap-2 px-4 py-2.5"
              : "justify-center p-2.5"
          )}
        >
          <LogOut size={18} className="shrink-0" />
          {(isMobile || !collapsed) && <span>Logout</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 md:hidden"
          />
        )}
      </AnimatePresence>

      {/* Mobile Sidebar */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", bounce: 0, duration: 0.3 }}
            className="fixed top-0 left-0 bottom-0 z-50 md:hidden"
          >
            {sidebarContent(true)}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Desktop Sidebar */}
      <div className="hidden md:block h-screen sticky top-0 shrink-0">
        {sidebarContent(false)}
      </div>
    </>
  );
}
