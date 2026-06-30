"use client";

import { Check, Circle, CircleDot } from "lucide-react";
import type { CapituloRef, ProgressMap } from "@/data/types";
import { getChapterStatus } from "@/lib/progress";
import { cn } from "@/lib/utils";

type ChapterListProps = {
  capitulos: CapituloRef[];
  progress: ProgressMap;
  activeChapter: CapituloRef | null;
  onSelect: (capitulo: CapituloRef) => void;
};

function StatusIcon({ status }: { status: "none" | "partial" | "complete" }) {
  if (status === "complete") {
    return <Check className="h-3.5 w-3.5 text-primary" strokeWidth={2.5} />;
  }
  if (status === "partial") {
    return <CircleDot className="h-3.5 w-3.5 text-primary" strokeWidth={2} />;
  }
  return <Circle className="h-3.5 w-3.5 text-muted" strokeWidth={1.5} />;
}

export function ChapterList({
  capitulos,
  progress,
  activeChapter,
  onSelect,
}: ChapterListProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {capitulos.map((cap) => {
        const status = getChapterStatus(progress, cap.abbrev, cap.capitulo);
        const isActive =
          activeChapter?.abbrev === cap.abbrev &&
          activeChapter?.capitulo === cap.capitulo;

        return (
          <button
            key={`${cap.abbrev}-${cap.capitulo}`}
            type="button"
            onClick={() => onSelect(cap)}
            className={cn(
              "inline-flex max-w-full cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm transition-all duration-200",
              "hover:border-primary/40 hover:shadow-[var(--shadow)]",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              isActive
                ? "border-primary bg-primary/8 text-foreground shadow-[var(--shadow)]"
                : "border-border bg-elevated text-foreground",
              status === "complete" && !isActive && "border-primary/25",
            )}
          >
            <StatusIcon status={status} />
            <span className="truncate font-medium">{cap.nome}</span>
            <span className="font-mono text-xs text-muted-foreground">{cap.capitulo}</span>
          </button>
        );
      })}
    </div>
  );
}
