"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ChevronDown, ChevronRight, Pencil, Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { useModifierGroups } from "@/lib/queries/modifier-groups";
import { useModifierOptions } from "@/lib/queries/modifier-options";
import { useDeleteModifierOption } from "@/lib/queries/modifier-options";
import { formatDate, formatRupiah } from "@/lib/format";
import { ModifierGroupFormDialog } from "@/components/modifiers/modifier-group-form-dialog";
import { ModifierGroupDeleteDialog } from "@/components/modifiers/modifier-group-delete-dialog";
import { ModifierOptionFormDialog } from "@/components/modifiers/modifier-option-form-dialog";
import { ModifierOptionDeleteDialog } from "@/components/modifiers/modifier-option-delete-dialog";
import type { ModifierGroup, ModifierOption } from "@/lib/types";

function formatPrice(price: number): string {
  if (price === 0) return "Gratis";
  return formatRupiah(price);
}

export default function ModifierGroupsPage() {
  const { data: groups, isLoading, isError, refetch } = useModifierGroups();
  const { data: allOptions = [] } = useModifierOptions();

  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set());

  // Group form
  const [groupFormOpen, setGroupFormOpen] = useState(false);
  const [editGroup, setEditGroup] = useState<ModifierGroup | undefined>(undefined);

  // Group delete
  const [groupDeleteOpen, setGroupDeleteOpen] = useState(false);
  const [deleteGroup, setDeleteGroup] = useState<ModifierGroup | null>(null);

  // Option form
  const [optionFormOpen, setOptionFormOpen] = useState(false);
  const [optionGroupId, setOptionGroupId] = useState("");
  const [editOption, setEditOption] = useState<ModifierOption | undefined>(undefined);

  // Option delete
  const [optionDeleteOpen, setOptionDeleteOpen] = useState(false);
  const [deleteOption, setDeleteOption] = useState<ModifierOption | null>(null);

  const toggleExpand = (groupId: string) => {
    setExpandedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(groupId)) {
        next.delete(groupId);
      } else {
        next.add(groupId);
      }
      return next;
    });
  };

  const handleCreateGroup = () => {
    setEditGroup(undefined);
    setGroupFormOpen(true);
  };

  const handleEditGroup = (group: ModifierGroup) => {
    setEditGroup(group);
    setGroupFormOpen(true);
  };

  const handleDeleteGroupClick = (group: ModifierGroup) => {
    setDeleteGroup(group);
    setGroupDeleteOpen(true);
  };

  const handleCreateOption = (groupId: string) => {
    setOptionGroupId(groupId);
    setEditOption(undefined);
    setOptionFormOpen(true);
  };

  const handleEditOption = (option: ModifierOption) => {
    setOptionGroupId(option.modifier_group_id);
    setEditOption(option);
    setOptionFormOpen(true);
  };

  const handleDeleteOptionClick = (option: ModifierOption) => {
    setDeleteOption(option);
    setOptionDeleteOpen(true);
  };

  const getOptionsForGroup = (groupId: string) =>
    allOptions.filter((o) => o.modifier_group_id === groupId);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="space-y-6"
    >
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold text-foreground tracking-tight">
            Modifier Groups
          </h1>
          <p className="text-sm text-muted">
            Kelola group modifier dan opsi-opsinya.
          </p>
        </div>
        <Button onClick={handleCreateGroup}>
          <Plus />
          Tambah Group
        </Button>
      </div>

      <div className="rounded-xl border border-border bg-white shadow-sm">
        {isLoading ? (
          <div className="p-6 space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
        ) : isError ? (
          <div className="flex flex-col items-center justify-center gap-3 p-12 text-center">
            <p className="text-sm text-muted">
              Gagal memuat data. Silakan coba lagi.
            </p>
            <Button variant="neutral" onClick={() => refetch()}>
              Coba Lagi
            </Button>
          </div>
        ) : groups && groups.length > 0 ? (
          <div className="divide-y divide-border">
            {groups.map((group) => {
              const isExpanded = expandedGroups.has(group.id);
              const options = getOptionsForGroup(group.id);

              return (
                <div key={group.id}>
                  {/* Group Row */}
                  <div className="flex items-center gap-3 px-5 py-4 hover:bg-gray-50/50 transition-colors">
                    <button
                      onClick={() => toggleExpand(group.id)}
                      className="p-1 rounded hover:bg-gray-100 transition-colors"
                    >
                      {isExpanded ? (
                        <ChevronDown size={16} className="text-muted" />
                      ) : (
                        <ChevronRight size={16} className="text-muted" />
                      )}
                    </button>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-foreground">
                          {group.name}
                        </span>
                        <Badge variant="secondary">
                          {group.selection_type === "single"
                            ? "Pilih 1"
                            : "Pilih Banyak"}
                        </Badge>
                        <span className="text-xs text-muted">
                          {options.length} opsi
                        </span>
                      </div>
                      <p className="text-xs text-muted mt-0.5">
                        Dibuat {formatDate(group.created_at)}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleCreateOption(group.id)}
                      >
                        <Plus size={14} />
                        Opsi
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleEditGroup(group)}
                      >
                        <Pencil />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-red-500 hover:text-red-600 hover:bg-red-50"
                        onClick={() => handleDeleteGroupClick(group)}
                      >
                        <Trash2 />
                      </Button>
                    </div>
                  </div>

                  {/* Options Table (expanded) */}
                  {isExpanded && (
                    <div className="bg-gray-50/50 border-t border-border">
                      {options.length > 0 ? (
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead className="pl-14">
                                Nama Opsi
                              </TableHead>
                              <TableHead>Harga</TableHead>
                              <TableHead>Default</TableHead>
                              <TableHead>Aksi</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {options.map((option) => (
                              <TableRow key={option.id}>
                                <TableCell className="pl-14 font-medium text-foreground">
                                  {option.name}
                                </TableCell>
                                <TableCell className="text-muted">
                                  {formatPrice(option.price)}
                                </TableCell>
                                <TableCell>
                                  {option.is_default ? (
                                    <Badge variant="default">Default</Badge>
                                  ) : (
                                    <span className="text-xs text-muted">
                                      —
                                    </span>
                                  )}
                                </TableCell>
                                <TableCell>
                                  <div className="flex items-center gap-1.5">
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      onClick={() => handleEditOption(option)}
                                    >
                                      <Pencil />
                                    </Button>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      className="text-red-500 hover:text-red-600 hover:bg-red-50"
                                      onClick={() =>
                                        handleDeleteOptionClick(option)
                                      }
                                    >
                                      <Trash2 />
                                    </Button>
                                  </div>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      ) : (
                        <div className="px-14 py-6 text-center">
                          <p className="text-sm text-muted">
                            Belum ada opsi.
                          </p>
                          <Button
                            variant="neutral"
                            size="sm"
                            className="mt-2"
                            onClick={() => handleCreateOption(group.id)}
                          >
                            <Plus size={14} />
                            Tambah Opsi
                          </Button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center gap-3 p-12 text-center">
            <p className="text-sm text-muted">
              Belum ada modifier group. Klik &apos;Tambah Group&apos; untuk
              memulai.
            </p>
            <Button onClick={handleCreateGroup}>
              <Plus />
              Tambah Group
            </Button>
          </div>
        )}
      </div>

      {/* Dialogs */}
      <ModifierGroupFormDialog
        open={groupFormOpen}
        onOpenChange={setGroupFormOpen}
        group={editGroup}
      />
      <ModifierGroupDeleteDialog
        open={groupDeleteOpen}
        onOpenChange={setGroupDeleteOpen}
        group={deleteGroup}
      />
      <ModifierOptionFormDialog
        open={optionFormOpen}
        onOpenChange={setOptionFormOpen}
        groupId={optionGroupId}
        option={editOption}
      />
      <ModifierOptionDeleteDialog
        open={optionDeleteOpen}
        onOpenChange={setOptionDeleteOpen}
        option={deleteOption}
      />
    </motion.div>
  );
}
