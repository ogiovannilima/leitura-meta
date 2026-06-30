import Link from "next/link";
import type { SedeComResumo } from "@/lib/database.types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ChevronRight, MapPin } from "lucide-react";

type SedeCardProps = {
  sede: SedeComResumo;
};

export function SedeCard({ sede }: SedeCardProps) {
  return (
    <Link href={`/pastor/sede/${sede.slug}`} className="block cursor-pointer">
      <Card className="group h-full transition-shadow duration-200 hover:shadow-[var(--shadow-elevated)]">
        <CardHeader className="flex flex-row items-start justify-between gap-3 pr-12 sm:gap-4 sm:pr-14">
          <div className="min-w-0 space-y-2">
            <div className="flex items-center gap-2 text-muted-foreground">
              <MapPin className="h-4 w-4 shrink-0" />
              <span className="font-mono text-xs uppercase tracking-widest">Sede</span>
            </div>
            <CardTitle className="break-words font-serif text-xl sm:text-2xl">{sede.nome}</CardTitle>
          </div>
          <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
        </CardHeader>
        <CardContent>
          <div className="flex gap-6 text-sm text-muted-foreground">
            <span>
              <strong className="text-foreground">{sede.grupo_count}</strong> grupos
            </span>
            <span>
              <strong className="text-foreground">{sede.membro_count}</strong> membros
            </span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
