import Link from "next/link";
import type { GrupoComResumo } from "@/lib/database.types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ChevronRight, Users } from "lucide-react";

type GrupoCardProps = {
  sedeSlug: string;
  grupo: GrupoComResumo;
};

export function GrupoCard({ sedeSlug, grupo }: GrupoCardProps) {
  return (
    <Link
      href={`/pastor/sede/${sedeSlug}/grupo/${grupo.slug}`}
      className="block cursor-pointer"
    >
      <Card className="group h-full transition-shadow duration-200 hover:shadow-[var(--shadow-elevated)]">
        <CardHeader className="flex flex-row items-start justify-between gap-3 pr-12 sm:gap-4 sm:pr-14">
          <div className="min-w-0 space-y-2">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Users className="h-4 w-4 shrink-0" />
              <span className="font-mono text-xs uppercase tracking-widest">Grupo</span>
            </div>
            <CardTitle className="break-words font-serif text-xl sm:text-2xl">{grupo.nome}</CardTitle>
          </div>
          <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="break-words text-sm text-muted-foreground">
            {grupo.plano_titulo ?? "Sem plano neste mês"}
          </p>
          <div className="flex gap-6 text-sm text-muted-foreground">
            <span>
              <strong className="text-foreground">{grupo.membro_count}</strong> membros
            </span>
            <span>
              Média:{" "}
              <strong className="text-foreground">{grupo.percentual_medio}%</strong>
            </span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
