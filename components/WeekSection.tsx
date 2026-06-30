"use client";

import { ChevronDown } from "lucide-react";
import { useState } from "react";
import type { CapituloRef, ProgressMap, SemanaPlano } from "@/data/types";
import { ChapterList } from "@/components/ChapterList";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";

type WeekSectionProps = {
  semana: SemanaPlano;
  progress: ProgressMap;
  activeChapter: CapituloRef | null;
  onSelectChapter: (capitulo: CapituloRef) => void;
  defaultOpen?: boolean;
};

export function WeekSection({
  semana,
  progress,
  activeChapter,
  onSelectChapter,
  defaultOpen = false,
}: WeekSectionProps) {
  const [open, setOpen] = useState(defaultOpen);

  const capitulos: CapituloRef[] = semana.livros.flatMap((livro) =>
    livro.capitulos.map((capitulo) => ({
      abbrev: livro.abbrev,
      nome: livro.nome,
      capitulo,
    })),
  );

  const titulo =
    semana.titulo ??
    semana.livros.map((l) => l.nome).join(" e ");

  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <Card className="overflow-hidden transition-shadow duration-200 hover:shadow-[var(--shadow-elevated)]">
        <CollapsibleTrigger asChild>
          <button
            type="button"
            className="w-full cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
          >
            <CardHeader className="flex flex-row items-center justify-between gap-3 pb-4 sm:gap-4">
              <div className="min-w-0 space-y-1">
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
                  Semana {semana.numero}
                </p>
                <CardTitle className="break-words text-lg sm:text-xl md:text-2xl">{titulo}</CardTitle>
              </div>
              <ChevronDown
                className={cn(
                  "h-5 w-5 shrink-0 text-muted-foreground transition-transform duration-200",
                  open && "rotate-180",
                )}
              />
            </CardHeader>
          </button>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <CardContent className="pt-0">
            <ChapterList
              capitulos={capitulos}
              progress={progress}
              activeChapter={activeChapter}
              onSelect={onSelectChapter}
            />
          </CardContent>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  );
}
