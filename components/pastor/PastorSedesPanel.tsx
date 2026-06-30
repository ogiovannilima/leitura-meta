"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import {
  pastorCreateSedeAction,
  pastorDeleteSedeAction,
  pastorUpdateSedeAction,
  type StructureActionResult,
} from "@/app/actions/pastor/structure";
import type { SedeComResumo } from "@/lib/database.types";
import { SedeCard } from "@/components/pastor/SedeCard";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type PastorSedesPanelProps = {
  sedes: SedeComResumo[];
};

type ModalState =
  | { mode: "create" }
  | { mode: "edit"; sede: SedeComResumo }
  | null;

const initialState: StructureActionResult = {};

const inputClass =
  "w-full rounded-lg border border-border bg-elevated px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function PastorSedesPanel({ sedes }: PastorSedesPanelProps) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [modal, setModal] = useState<ModalState>(null);

  const [createState, createAction, createPending] = useActionState(
    pastorCreateSedeAction,
    initialState,
  );
  const [updateState, updateAction, updatePending] = useActionState(
    pastorUpdateSedeAction,
    initialState,
  );
  const [deleteState, deleteAction, deletePending] = useActionState(
    pastorDeleteSedeAction,
    initialState,
  );

  const isEdit = modal?.mode === "edit";
  const feedback = isEdit
    ? (updateState.error ?? updateState.success ?? deleteState.error)
    : createState.error;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (modal && !dialog.open) dialog.showModal();
    if (!modal && dialog.open) dialog.close();
  }, [modal]);

  useEffect(() => {
    if (updateState.success) {
      router.refresh();
      setModal(null);
    }
  }, [updateState.success, router]);

  return (
    <>
      <div className="space-y-4">
        <div className="space-y-2">
          <h1 className="break-words font-serif text-3xl font-semibold tracking-tight sm:text-4xl">Sedes</h1>
          <p className="text-muted-foreground">
            Selecione uma sede para ver os grupos e o progresso dos membros.
          </p>
        </div>
        <Button type="button" onClick={() => setModal({ mode: "create" })}>
          <Plus className="h-4 w-4" />
          Incluir sede
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {sedes.map((sede) => (
          <div key={sede.id} className="relative">
            <SedeCard sede={sede} />
            <div className="absolute top-4 right-4 flex gap-1">
              <Button
                type="button"
                variant="secondary"
                size="icon"
                className="h-8 w-8"
                aria-label={`Editar ${sede.nome}`}
                onClick={() => setModal({ mode: "edit", sede })}
              >
                <Pencil className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        ))}
      </div>

      <dialog
        ref={dialogRef}
        className={cn(
          "m-auto w-[calc(100%-2rem)] max-w-md rounded-xl border border-border bg-elevated p-0 shadow-[var(--shadow-elevated)]",
          "backdrop:bg-black/50 backdrop:backdrop-blur-[2px]",
        )}
        onClose={() => setModal(null)}
      >
        <div className="flex items-start justify-between gap-3 border-b border-border px-4 py-4 sm:gap-4 sm:px-5">
          <div className="min-w-0 space-y-1">
            <h2 className="font-serif text-xl font-semibold">
              {isEdit ? "Editar sede" : "Incluir sede"}
            </h2>
            <p className="text-sm text-muted-foreground">
              {isEdit ? modal.sede.nome : "Cadastre uma nova sede"}
            </p>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => setModal(null)}
            aria-label="Fechar"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="space-y-4 px-4 py-5 sm:px-5">
          {isEdit ? (
            <>
              <form action={updateAction} className="space-y-4">
                <input type="hidden" name="id" value={modal.sede.id} />
                <div className="space-y-2">
                  <label htmlFor="sede-nome-edit" className="text-sm font-medium">
                    Nome
                  </label>
                  <input
                    id="sede-nome-edit"
                    name="nome"
                    defaultValue={modal.sede.nome}
                    className={inputClass}
                    required
                  />
                </div>
                <Button type="submit" disabled={updatePending}>
                  {updatePending ? "Salvando…" : "Salvar alterações"}
                </Button>
              </form>

              <form
                action={deleteAction}
                onSubmit={(e) => {
                  if (modal.sede.membro_count > 0) {
                    e.preventDefault();
                    return;
                  }
                  if (
                    !window.confirm(
                      `Excluir a sede "${modal.sede.nome}"? Esta ação não pode ser desfeita.`,
                    )
                  ) {
                    e.preventDefault();
                  }
                }}
              >
                <input type="hidden" name="id" value={modal.sede.id} />
                <Button
                  type="submit"
                  variant="secondary"
                  disabled={deletePending || modal.sede.membro_count > 0}
                  className="w-full"
                >
                  <Trash2 className="h-4 w-4" />
                  {deletePending ? "Excluindo…" : "Excluir sede"}
                </Button>
                {modal.sede.membro_count > 0 && (
                  <p className="mt-2 text-xs text-muted-foreground">
                    Remova ou transfira os membros antes de excluir a sede.
                  </p>
                )}
              </form>
            </>
          ) : (
            <form action={createAction} className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="sede-nome-create" className="text-sm font-medium">
                  Nome
                </label>
                <input
                  id="sede-nome-create"
                  name="nome"
                  className={inputClass}
                  placeholder="Ex.: Curitiba"
                  required
                />
              </div>
              <Button type="submit" disabled={createPending} className="w-full">
                {createPending ? "Criando…" : "Criar sede"}
              </Button>
            </form>
          )}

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
