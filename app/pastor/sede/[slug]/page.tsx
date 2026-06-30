import { getMesPadraoPastor } from "@/lib/planos-service";
import { getGruposDaSede, getSedeBySlug } from "@/lib/pastor/queries";
import { PastorGruposPanel } from "@/components/pastor/PastorGruposPanel";
import { notFound } from "next/navigation";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export default async function PastorSedePage({ params }: PageProps) {
  const { slug } = await params;
  const mes = await getMesPadraoPastor();

  const sede = await getSedeBySlug(slug);
  if (!sede) notFound();

  const grupos = await getGruposDaSede(slug, mes);

  return (
    <div className="space-y-8 sm:space-y-10">
      <PastorGruposPanel sede={sede} grupos={grupos} />
    </div>
  );
}
