import Link from "next/link";
import type { MembroComProgresso } from "@/lib/database.types";
import { formatLastActivity, getStatusColor } from "@/lib/plan-utils";
import { cn } from "@/lib/utils";
import { ChevronRight } from "lucide-react";

type MemberProgressRowProps = {
  membro: MembroComProgresso;
  sedeSlug: string;
  grupoSlug: string;
  mes: string;
};

const statusStyles = {
  green: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
  yellow: "bg-amber-500/15 text-amber-700 dark:text-amber-400",
  red: "bg-red-500/15 text-red-700 dark:text-red-400",
};

export function MemberProgressRow({
  membro,
  sedeSlug,
  grupoSlug,
  mes,
}: MemberProgressRowProps) {
  const status = getStatusColor(membro.percentual);

  return (
    <Link
      href={`/pastor/sede/${sedeSlug}/grupo/${grupoSlug}/membro/${membro.id}?mes=${mes}`}
      className="group flex items-center gap-4 rounded-xl border border-border bg-elevated p-4 transition-shadow hover:shadow-[var(--shadow)] cursor-pointer"
    >
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="truncate font-medium">{membro.nome}</p>
          {!membro.ativo && (
            <span className="rounded-full bg-red-500/15 px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wide text-red-700 dark:text-red-400">
              Inativo
            </span>
          )}
        </div>
        <p className="truncate font-mono text-xs text-muted-foreground">@{membro.username}</p>
      </div>
      <div className="hidden text-right text-sm sm:block">
        <p className="font-mono font-medium text-primary">{membro.percentual}%</p>
        <p className="text-xs text-muted-foreground">
          {membro.capitulos_completos}/{membro.capitulos_total} cap.
        </p>
      </div>
      <div className="hidden text-right text-sm md:block">
        <p className="text-muted-foreground">
          {membro.semana_atual ? `Semana ${membro.semana_atual}` : "—"}
        </p>
        <p className="text-xs text-muted-foreground">
          {formatLastActivity(membro.updated_at)}
        </p>
      </div>
      <span
        className={cn(
          "rounded-full px-2.5 py-1 font-mono text-xs font-medium",
          statusStyles[status],
        )}
      >
        {membro.percentual}%
      </span>
      <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
    </Link>
  );
}
