"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Settings2, X } from "lucide-react";
import { getGruposForSignup, getSedesForSignup } from "@/app/actions/auth";
import {
  pastorSetMembroAtivoAction,
  pastorUpdateMembroAssignmentAction,
  type PastorMemberActionResult,
} from "@/app/actions/pastor/members";
import type { Profile } from "@/lib/database.types";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Sede = { id: string; nome: string; slug: string };
type Grupo = { id: string; nome: string; slug: string };

type MemberManageModalProps = {
  membro: Pick<Profile, "id" | "nome" | "sede_id" | "grupo_id" | "ativo">;
  mes: string;
};

const initialState: PastorMemberActionResult = {};

const selectClass =
  "w-full rounded-lg border border-border bg-elevated px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function MemberManageModal({ membro, mes }: MemberManageModalProps) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [sedes, setSedes] = useState<Sede[]>([]);
  const [grupos, setGrupos] = useState<Grupo[]>([]);
  const [sedeId, setSedeId] = useState(membro.sede_id ?? "");
  const [grupoId, setGrupoId] = useState(membro.grupo_id ?? "");

  const [assignmentState, assignmentAction, assignmentPending] = useActionState(
    pastorUpdateMembroAssignmentAction,
    initialState,
  );
  const [statusState, statusAction, statusPending] = useActionState(
    pastorSetMembroAtivoAction,
    initialState,
  );

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    void getSedesForSignup().then(setSedes);
  }, [open]);

  useEffect(() => {
    setSedeId(membro.sede_id ?? "");
    setGrupoId(membro.grupo_id ?? "");
  }, [membro.sede_id, membro.grupo_id, membro.ativo]);

  useEffect(() => {
    if (!sedeId) {
      setGrupos([]);
      return;
    }
    void getGruposForSignup(sedeId).then((items) => {
      setGrupos(items);
      setGrupoId((current) =>
        items.some((g) => g.id === current) ? current : (items[0]?.id ?? ""),
      );
    });
  }, [sedeId]);

  useEffect(() => {
    if (statusState.success) {
      router.refresh();
    }
  }, [statusState.success, router]);

  const feedback = assignmentState.error
    ?? assignmentState.success
    ?? statusState.error
    ?? statusState.success;

  return (
    <>
      <div className="flex justify-center pt-4">
        <Button type="button" variant="secondary" onClick={() => setOpen(true)}>
          <Settings2 className="h-4 w-4" />
          Ajustar usuário
        </Button>
      </div>

      <dialog
        ref={dialogRef}
        className={cn(
          "m-auto w-[calc(100%-2rem)] max-w-lg rounded-xl border border-border bg-elevated p-0 shadow-[var(--shadow-elevated)]",
          "backdrop:bg-black/50 backdrop:backdrop-blur-[2px]",
          "open:animate-in open:fade-in-0",
        )}
        onClose={() => setOpen(false)}
      >
        <div className="flex items-start justify-between gap-3 border-b border-border px-4 py-4 sm:gap-4 sm:px-5">
          <div className="min-w-0 space-y-1">
            <h2 className="font-serif text-xl font-semibold">Ajustar usuário</h2>
            <p className="break-words text-sm text-muted-foreground">
              {membro.nome} · altere sede, grupo ou status da conta
            </p>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => setOpen(false)}
            aria-label="Fechar"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="space-y-6 px-4 py-5 sm:px-5">
          <div className="flex items-center gap-2">
            <span
              className={cn(
                "rounded-full px-2.5 py-1 font-mono text-xs font-medium",
                membro.ativo
                  ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                  : "bg-red-500/15 text-red-700 dark:text-red-400",
              )}
            >
              {membro.ativo ? "Ativo" : "Inativo"}
            </span>
          </div>

          <form action={assignmentAction} className="space-y-4">
            <input type="hidden" name="user_id" value={membro.id} />
            <input type="hidden" name="mes" value={mes} />

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <label htmlFor="sede_id" className="text-sm font-medium">
                  Sede
                </label>
                <select
                  id="sede_id"
                  name="sede_id"
                  value={sedeId}
                  onChange={(e) => {
                    setSedeId(e.target.value);
                    setGrupoId("");
                  }}
                  className={selectClass}
                  required
                >
                  <option value="" disabled>
                    Selecione
                  </option>
                  {sedes.map((sede) => (
                    <option key={sede.id} value={sede.id}>
                      {sede.nome}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label htmlFor="grupo_id" className="text-sm font-medium">
                  Grupo
                </label>
                <select
                  id="grupo_id"
                  name="grupo_id"
                  value={grupoId}
                  onChange={(e) => setGrupoId(e.target.value)}
                  className={selectClass}
                  required
                  disabled={!sedeId || grupos.length === 0}
                >
                  <option value="" disabled>
                    {grupos.length === 0 ? "Sem grupos" : "Selecione"}
                  </option>
                  {grupos.map((grupo) => (
                    <option key={grupo.id} value={grupo.id}>
                      {grupo.nome}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <Button type="submit" disabled={assignmentPending || !sedeId || !grupoId}>
              {assignmentPending ? "Salvando…" : "Salvar sede e grupo"}
            </Button>
          </form>

          <form action={statusAction}>
            <input type="hidden" name="user_id" value={membro.id} />
            <input type="hidden" name="ativo" value={membro.ativo ? "false" : "true"} />
            <Button
              type="submit"
              variant={membro.ativo ? "secondary" : "default"}
              disabled={statusPending}
              className="w-full sm:w-auto"
            >
              {statusPending
                ? "Processando…"
                : membro.ativo
                  ? "Inativar conta"
                  : "Reativar conta"}
            </Button>
          </form>

          {feedback && (
            <p
              className={cn(
                "text-sm",
                feedback.includes("Não") || feedback.includes("inválid")
                  ? "text-destructive"
                  : "text-primary",
              )}
              role="status"
            >
              {feedback}
            </p>
          )}
        </div>
      </dialog>
    </>
  );
}
