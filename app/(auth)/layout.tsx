import { LogoMark } from "@/components/LogoMark";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-8 sm:px-5 sm:py-12">
      <div className="mb-8 flex flex-col items-center gap-3 sm:mb-10">
        <LogoMark className="h-12 w-12 sm:h-16 sm:w-16" />
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-primary">
          Leitura bíblica
        </p>
      </div>
      <div className="w-full min-w-0 max-w-md">{children}</div>
    </div>
  );
}
