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
    <header className="space-y-8">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <LogoMark />
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-primary">
            Leitura bíblica
          </span>
        </div>
        <div className="flex items-center gap-2">
          {userName && (
            <span className="hidden text-sm text-muted-foreground sm:inline">{userName}</span>
          )}
          <ThemeToggle />
          <form action={logoutAction}>
            <Button type="submit" variant="secondary" size="sm">
              Sair
            </Button>
          </form>
        </div>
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
