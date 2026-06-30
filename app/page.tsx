import { ReadingApp } from "@/components/ReadingApp";
import { getPlanoAtual } from "@/data/planos";

export default function Home() {
  const plano = getPlanoAtual();

  return (
    <main className="min-h-screen bg-background">
      <ReadingApp plano={plano} />
    </main>
  );
}
