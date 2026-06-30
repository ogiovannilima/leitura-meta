import Link from "next/link";
import { ReadingApp } from "@/components/ReadingApp";
import { Button } from "@/components/ui/button";
import { getPlanoDoMembro } from "@/lib/planos-service";
import { createClient } from "@/lib/supabase/server";

export default async function LeituraPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("nome, username")
    .eq("id", user.id)
    .single();

  const plano = await getPlanoDoMembro(user.id);

  if (!plano) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background px-4 py-8 sm:px-5">
        <div className="max-w-md space-y-4 text-center">
          <h1 className="font-serif text-xl font-semibold sm:text-2xl">Plano não disponível</h1>
          <p className="text-muted-foreground">
            Ainda não há leitura configurada para o seu grupo neste mês. Entre em
            contato com o pastor.
          </p>
          <Button asChild variant="secondary">
            <Link href="/login">Voltar</Link>
          </Button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background">
      <ReadingApp
        plano={plano}
        userId={user.id}
        userName={profile?.nome ?? profile?.username ?? "Membro"}
      />
    </main>
  );
}
