import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { notFound } from "next/navigation";
import { getMesPadraoPastor } from "@/lib/planos-service";
import { getDetalheMembro, getMembrosDoGrupo } from "@/lib/pastor/queries";
import { MemberDetailPanel } from "@/components/pastor/MemberDetailPanel";
import { MemberManageModal } from "@/components/pastor/MemberManageModal";

type PageProps = {
  params: Promise<{ slug: string; grupoSlug: string; userId: string }>;
  searchParams: Promise<{ mes?: string }>;
};

export default async function PastorMembroPage({ params, searchParams }: PageProps) {
  const { slug, grupoSlug, userId } = await params;
  const query = await searchParams;
  const mes = await getMesPadraoPastor(query.mes);

  const { sede, grupo } = await getMembrosDoGrupo(slug, grupoSlug, mes);
  if (!sede || !grupo) notFound();

  const { profile, plano, progress } = await getDetalheMembro(userId, mes);
  if (!profile) notFound();

  return (
    <div className="space-y-8 sm:space-y-10">
      <Link
        href={`/pastor/sede/${slug}/grupo/${grupoSlug}?mes=${mes}`}
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ChevronLeft className="h-4 w-4" />
        {grupo.nome}
      </Link>

      <MemberDetailPanel membro={profile} plano={plano} progress={progress} />

      <MemberManageModal membro={profile} mes={mes} />
    </div>
  );
}
