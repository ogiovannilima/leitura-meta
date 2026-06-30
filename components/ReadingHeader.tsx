"use client";

import type { PlanoLeitura } from "@/data/types";
import { ProgressBar } from "@/components/ProgressBar";
import { ThemeToggle } from "@/components/ThemeToggle";

type ReadingHeaderProps = {
  plano: PlanoLeitura;
  percent: number;
  completedChapters: number;
  totalChapters: number;
};

export function ReadingHeader({
  plano,
  percent,
  completedChapters,
  totalChapters,
}: ReadingHeaderProps) {
  return (
    <header className="space-y-8">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span
            className="inline-block h-16 w-16 shrink-0 bg-primary"
            style={{
              WebkitMaskImage: "url(/logo-meta.svg)",
              maskImage: "url(/logo-meta.svg)",
              WebkitMaskSize: "contain",
              maskSize: "contain",
              WebkitMaskRepeat: "no-repeat",
              maskRepeat: "no-repeat",
              WebkitMaskPosition: "center",
              maskPosition: "center",
            }}
            role="img"
            aria-label="Meta"
          />
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-primary">
            Leitura bíblica
          </span>
        </div>
        <ThemeToggle />
      </div>

      <div>
        <h1 className="font-serif text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
          {plano.titulo}
        </h1>
      </div>

      <ProgressBar
        percent={percent}
        completedChapters={completedChapters}
        totalChapters={totalChapters}
      />
    </header>
  );
}
