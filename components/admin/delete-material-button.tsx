"use client";

import { Trash2 } from "lucide-react";
import { deleteMaterialAction } from "@/app/admin/actions";
import { cn } from "@/lib/utils";

export function DeleteMaterialButton({
  id,
  title,
  label = false,
}: {
  id: string;
  title: string;
  label?: boolean;
}) {
  return (
    <form
      action={deleteMaterialAction}
      onSubmit={(event) => {
        const confirmed = window.confirm(
          `Hapus materi "${title}"? Tindakan ini tidak dapat dibatalkan.`,
        );
        if (!confirmed) event.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button
        type="submit"
        className={cn(
          "inline-flex items-center gap-1.5 rounded-lg border border-transparent text-[11.5px] font-bold text-slate-400 transition hover:border-red-100 hover:bg-red-50 hover:text-red-600",
          label ? "px-2.5 py-1.5" : "h-8 w-8 justify-center",
        )}
        aria-label={`Hapus materi ${title}`}
        title="Hapus materi"
      >
        <Trash2 size={14} />
        {label ? "Hapus" : null}
      </button>
    </form>
  );
}
