"use client";

import { ChevronDown } from "lucide-react";
import { useState } from "react";
import type { PlanoLeitura } from "@/data/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";

type PlanoLeituraPanelProps = {
  plano: PlanoLeitura;
  mes: string;
};

export function PlanoLeituraPanel({ plano, mes }: PlanoLeituraPanelProps) {
  return (
    <section className="space-y-4">
      <div className="space-y-1">
        <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
          Plano de leitura · {mes}
        </p>
        <h2 className="break-words font-serif text-xl font-semibold tracking-tight sm:text-2xl">{plano.titulo}</h2>
      </div>

      <div className="space-y-3">
        {plano.semanas.map((semana, index) => (
          <WeekReadOnly key={semana.numero} semana={semana} defaultOpen={index === 0} />
        ))}
      </div>
    </section>
  );
}

function WeekReadOnly({
  semana,
  defaultOpen,
}: {
  semana: PlanoLeitura["semanas"][number];
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen ?? false);
  const titulo =
    semana.titulo ?? semana.livros.map((l) => l.nome).join(" e ");

  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <Card className="overflow-hidden">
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
                <CardTitle className="break-words text-base sm:text-lg md:text-xl">{titulo}</CardTitle>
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
            <div className="flex flex-wrap gap-2">
              {semana.livros.flatMap((livro) =>
                livro.capitulos.map((cap) => (
                  <span
                    key={`${livro.abbrev}-${cap}`}
                    className="inline-flex items-center gap-2 rounded-lg border border-border bg-elevated px-3 py-2 text-sm"
                  >
                    <span className="font-medium">{livro.nome}</span>
                    <span className="font-mono text-xs text-muted-foreground">{cap}</span>
                  </span>
                )),
              )}
            </div>
          </CardContent>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  );
}
