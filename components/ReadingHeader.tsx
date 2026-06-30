"use client";

import { logoutAction } from "@/app/actions/auth";
import type { PlanoLeitura } from "@/data/types";
import { LogoMark } from "@/components/LogoMark";
import { ProgressBar } from "@/components/ProgressBar";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";

type ReadingHeaderProps = {
  plano: PlanoLeitura;
  percent: number;
  completedChapters: number;
  totalChapters: number;
  userName?: string;
};

export function ReadingHeader({
  plano,
  percent,
  completedChapters,
  totalChapters,
  userName,
}: ReadingHeaderProps) {
  return (
    <header className="space-y-6 sm:space-y-8">
      <div className="flex min-w-0 items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <LogoMark />
          <span className="hidden font-mono text-xs uppercase tracking-[0.2em] text-primary sm:inline">
            Leitura bíblica
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {userName && (
            <span className="hidden text-sm text-muted-foreground md:inline">{userName}</span>
          )}
          <ThemeToggle />
          <form action={logoutAction}>
            <Button type="submit" variant="secondary" size="sm">
              Sair
            </Button>
          </form>
        </div>
      </div>

      <div className="min-w-0">
        <h1 className="break-words font-serif text-3xl font-semibold tracking-tight text-foreground sm:text-4xl md:text-5xl">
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
