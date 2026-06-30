import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getMesesComPlanosOptions, getMesPadraoPastor } from "@/lib/planos-service";
import { getMembrosDoGrupo } from "@/lib/pastor/queries";
import { MemberProgressRow } from "@/components/pastor/MemberProgressRow";
import { MonthSelector } from "@/components/pastor/MonthSelector";
import { PlanoLeituraPanel } from "@/components/pastor/PlanoLeituraPanel";

type PageProps = {
  params: Promise<{ slug: string; grupoSlug: string }>;
  searchParams: Promise<{ mes?: string }>;
};

export default async function PastorGrupoPage({ params, searchParams }: PageProps) {
  const { slug, grupoSlug } = await params;
  const query = await searchParams;
  const [mes, meses] = await Promise.all([
    getMesPadraoPastor(query.mes),
    getMesesComPlanosOptions(),
  ]);

  const { sede, grupo, plano, membros } = await getMembrosDoGrupo(slug, grupoSlug, mes);

  if (!sede) notFound();
  if (!grupo) notFound();

  const percentualMedio =
    membros.length > 0
      ? Math.round(membros.reduce((s, m) => s + m.percentual, 0) / membros.length)
      : 0;

  return (
    <div className="space-y-8 sm:space-y-10">
      <div className="space-y-4">
        <Link
          href={`/pastor/sede/${slug}`}
          className="inline-flex items-center gap-1 cursor-pointer text-sm text-muted-foreground hover:text-foreground"
        >
          <ChevronLeft className="h-4 w-4" />
          {sede.nome}
        </Link>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0 space-y-2">
            <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
              Grupo · {sede.nome}
            </p>
            <h1 className="break-words font-serif text-3xl font-semibold tracking-tight sm:text-4xl">{grupo.nome}</h1>
            <p className="break-words text-sm text-muted-foreground sm:text-base">
              {plano?.titulo ?? "Sem plano neste mês"} · Média {percentualMedio}% ·{" "}
              {membros.length} membros
            </p>
          </div>
          <Suspense fallback={null}>
            <MonthSelector defaultMes={mes} meses={meses} />
          </Suspense>
        </div>
      </div>

      {plano ? (
        <PlanoLeituraPanel plano={plano} mes={mes} />
      ) : (
        <div className="rounded-xl border border-dashed border-border p-8 text-center text-muted-foreground">
          Nenhum plano de leitura cadastrado para este grupo em {mes}.
        </div>
      )}

      <section className="space-y-4">
        <h2 className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
          Membros
        </h2>
        {membros.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border p-10 text-center text-muted-foreground">
            Nenhum membro cadastrado neste grupo.
          </div>
        ) : (
          <div className="space-y-3">
            {membros.map((membro) => (
              <MemberProgressRow
                key={membro.id}
                membro={membro}
                sedeSlug={slug}
                grupoSlug={grupoSlug}
                mes={mes}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
