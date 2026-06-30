import Link from "next/link";
import { logoutAction } from "@/app/actions/auth";
import { LogoMark } from "@/components/LogoMark";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";

export default function PastorLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-elevated">
        <div className="mx-auto flex min-w-0 max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:gap-4 sm:px-5 sm:py-4 md:px-8">
          <Link href="/pastor" className="flex min-w-0 items-center gap-2 sm:gap-3">
            <LogoMark className="h-9 w-9 sm:h-10 sm:w-10" />
            <div className="min-w-0">
              <p className="font-mono text-xs uppercase tracking-widest text-primary">Pastor</p>
              <p className="hidden truncate text-sm font-medium sm:block">Painel de leitura</p>
            </div>
          </Link>
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <ThemeToggle />
            <form action={logoutAction}>
              <Button type="submit" variant="secondary" size="sm">
                Sair
              </Button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-5 sm:py-10 md:px-8 md:py-14">{children}</main>
    </div>
  );
}
