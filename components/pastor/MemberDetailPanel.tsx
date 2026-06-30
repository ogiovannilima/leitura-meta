import type { PlanoLeitura, ProgressMap } from "@/data/types";
import type { MembroComProgresso } from "@/lib/database.types";
import {
  countCompletedChapters,
  formatLastActivity,
  getCompletionPercent,
  getPartialChapters,
  getWeekCompletionPercent,
} from "@/lib/plan-utils";
import { ProgressBar } from "@/components/ProgressBar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type MemberDetailPanelProps = {
  membro: MembroComProgresso;
  plano: PlanoLeitura | null;
  progress: ProgressMap;
};

export function MemberDetailPanel({ membro, plano, progress }: MemberDetailPanelProps) {
  if (!plano) {
    return (
      <p className="text-muted-foreground">Nenhum plano configurado para este mês.</p>
    );
  }

  const percent = getCompletionPercent(plano, progress);
  const { completed, total } = countCompletedChapters(plano, progress);
  const partials = getPartialChapters(plano, progress);

  return (
    <div className="space-y-8">
      <div className="min-w-0 space-y-2">
        <h1 className="break-words font-serif text-2xl font-semibold sm:text-3xl">{membro.nome}</h1>
        <p className="break-all font-mono text-sm text-muted-foreground">
          @{membro.username} · {formatLastActivity(membro.updated_at)}
        </p>
      </div>

      <ProgressBar
        percent={percent}
        completedChapters={completed}
        totalChapters={total}
      />

      <section className="space-y-4">
        <h2 className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
          Progresso por semana
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {plano.semanas.map((semana) => {
            const weekPercent = getWeekCompletionPercent(semana, progress);
            const titulo =
              semana.titulo ?? semana.livros.map((l) => l.nome).join(" e ");

            return (
              <Card key={semana.numero}>
                <CardHeader className="pb-2">
                  <p className="font-mono text-xs text-muted-foreground">
                    Semana {semana.numero}
                  </p>
                  <CardTitle className="break-words text-base sm:text-lg">{titulo}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="font-mono text-2xl font-medium text-primary">{weekPercent}%</p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      {partials.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
            Onde parou
          </h2>
          <ul className="space-y-2">
            {partials.map((cap) => (
              <li
                key={`${cap.abbrev}-${cap.capitulo}`}
                className="break-words rounded-lg border border-border bg-elevated px-4 py-3 text-sm"
              >
                {cap.nome} {cap.capitulo} — {cap.readVerses}/{cap.totalVerses} versículos
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
