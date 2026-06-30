import { LogoMark } from "@/components/LogoMark";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-5 py-12">
      <div className="mb-10 flex flex-col items-center gap-3">
        <LogoMark />
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-primary">
          Leitura bíblica
        </p>
      </div>
      <div className="w-full max-w-md">{children}</div>
    </div>
  );
}
