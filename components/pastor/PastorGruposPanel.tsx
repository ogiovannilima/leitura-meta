"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ChevronLeft, Pencil, Plus, Trash2, X } from "lucide-react";
import {
  pastorCreateGrupoAction,
  pastorDeleteGrupoAction,
  pastorUpdateGrupoAction,
  type StructureActionResult,
} from "@/app/actions/pastor/structure";
import type { GrupoComResumo, Sede } from "@/lib/database.types";
import { GrupoCard } from "@/components/pastor/GrupoCard";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type PastorGruposPanelProps = {
  sede: Sede;
  grupos: GrupoComResumo[];
};

type ModalState =
  | { mode: "create" }
  | { mode: "edit"; grupo: GrupoComResumo }
  | null;

const initialState: StructureActionResult = {};

const inputClass =
  "w-full rounded-lg border border-border bg-elevated px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function PastorGruposPanel({ sede, grupos }: PastorGruposPanelProps) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [modal, setModal] = useState<ModalState>(null);

  const [createState, createAction, createPending] = useActionState(
    pastorCreateGrupoAction,
    initialState,
  );
  const [updateState, updateAction, updatePending] = useActionState(
    pastorUpdateGrupoAction,
    initialState,
  );
  const [deleteState, deleteAction, deletePending] = useActionState(
    pastorDeleteGrupoAction,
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
        <Link
          href="/pastor"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ChevronLeft className="h-4 w-4" />
          Sedes
        </Link>
        <div className="space-y-4">
          <div className="space-y-2">
            <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
              Sede
            </p>
            <h1 className="break-words font-serif text-3xl font-semibold tracking-tight sm:text-4xl">{sede.nome}</h1>
          </div>
          <Button type="button" onClick={() => setModal({ mode: "create" })}>
            <Plus className="h-4 w-4" />
            Incluir grupo
          </Button>
        </div>
      </div>

      {grupos.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-10 text-center text-muted-foreground">
          Nenhum grupo cadastrado nesta sede.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {grupos.map((grupo) => (
            <div key={grupo.id} className="relative">
              <GrupoCard sedeSlug={sede.slug} grupo={grupo} />
              <div className="absolute top-4 right-4 flex gap-1">
                <Button
                  type="button"
                  variant="secondary"
                  size="icon"
                  className="h-8 w-8"
                  aria-label={`Editar ${grupo.nome}`}
                  onClick={() => setModal({ mode: "edit", grupo })}
                >
                  <Pencil className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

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
              {isEdit ? "Editar grupo" : "Incluir grupo"}
            </h2>
            <p className="text-sm text-muted-foreground">
              {isEdit ? modal.grupo.nome : `Sede ${sede.nome}`}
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
                <input type="hidden" name="id" value={modal.grupo.id} />
                <input type="hidden" name="sede_slug" value={sede.slug} />
                <div className="space-y-2">
                  <label htmlFor="grupo-nome-edit" className="text-sm font-medium">
                    Nome
                  </label>
                  <input
                    id="grupo-nome-edit"
                    name="nome"
                    defaultValue={modal.grupo.nome}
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
                  if (modal.grupo.membro_count > 0) {
                    e.preventDefault();
                    return;
                  }
                  if (
                    !window.confirm(
                      `Excluir o grupo "${modal.grupo.nome}"? Esta ação não pode ser desfeita.`,
                    )
                  ) {
                    e.preventDefault();
                  }
                }}
              >
                <input type="hidden" name="id" value={modal.grupo.id} />
                <input type="hidden" name="sede_slug" value={sede.slug} />
                <Button
                  type="submit"
                  variant="secondary"
                  disabled={deletePending || modal.grupo.membro_count > 0}
                  className="w-full"
                >
                  <Trash2 className="h-4 w-4" />
                  {deletePending ? "Excluindo…" : "Excluir grupo"}
                </Button>
                {modal.grupo.membro_count > 0 && (
                  <p className="mt-2 text-xs text-muted-foreground">
                    Remova ou transfira os membros antes de excluir o grupo.
                  </p>
                )}
              </form>
            </>
          ) : (
            <form action={createAction} className="space-y-4">
              <input type="hidden" name="sede_id" value={sede.id} />
              <div className="space-y-2">
                <label htmlFor="grupo-nome-create" className="text-sm font-medium">
                  Nome
                </label>
                <input
                  id="grupo-nome-create"
                  name="nome"
                  className={inputClass}
                  placeholder="Ex.: Batel"
                  required
                />
              </div>
              <Button type="submit" disabled={createPending} className="w-full">
                {createPending ? "Criando…" : "Criar grupo"}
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
