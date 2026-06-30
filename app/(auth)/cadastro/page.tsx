"use client";

import { useActionState, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  checkUsernameAvailable,
  getGruposForSignup,
  getSedesForSignup,
  signupAction,
  type AuthResult,
} from "@/app/actions/auth";
import { getUsernameValidationError, sanitizeUsernameInput } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type Sede = { id: string; nome: string; slug: string };
type Grupo = { id: string; nome: string; slug: string };

type UsernameStatus = "idle" | "checking" | "available" | "unavailable" | "invalid";

const initialState: AuthResult = {};

const inputClass =
  "w-full rounded-lg border border-border bg-elevated px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring";

export default function CadastroPage() {
  const [state, formAction, pending] = useActionState(signupAction, initialState);
  const [sedes, setSedes] = useState<Sede[]>([]);
  const [grupos, setGrupos] = useState<Grupo[]>([]);
  const [sedeId, setSedeId] = useState("");
  const [username, setUsername] = useState("");
  const [usernameStatus, setUsernameStatus] = useState<UsernameStatus>("idle");
  const [usernameMessage, setUsernameMessage] = useState<string | null>(null);
  const checkTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    void getSedesForSignup().then(setSedes);
  }, []);

  const runUsernameCheck = useCallback(async (value: string) => {
    const normalized = sanitizeUsernameInput(value);

    if (!normalized) {
      setUsernameStatus("idle");
      setUsernameMessage(null);
      return;
    }

    const formatError = getUsernameValidationError(normalized);
    if (formatError) {
      setUsernameStatus("invalid");
      setUsernameMessage(formatError);
      return;
    }

    setUsernameStatus("checking");
    setUsernameMessage(null);

    const result = await checkUsernameAvailable(normalized);

    if (result.available) {
      setUsernameStatus("available");
      setUsernameMessage("Usuário disponível");
    } else {
      setUsernameStatus("unavailable");
      setUsernameMessage(result.error ?? "Usuário indisponível");
    }
  }, []);

  function scheduleUsernameCheck(value: string) {
    if (checkTimerRef.current) clearTimeout(checkTimerRef.current);
    checkTimerRef.current = setTimeout(() => {
      void runUsernameCheck(value);
    }, 400);
  }

  function handleUsernameChange(raw: string) {
    const next = sanitizeUsernameInput(raw);
    setUsername(next);
    scheduleUsernameCheck(next);
  }

  async function handleSedeChange(nextSedeId: string) {
    setSedeId(nextSedeId);
    if (!nextSedeId) {
      setGrupos([]);
      return;
    }
    const nextGrupos = await getGruposForSignup(nextSedeId);
    setGrupos(nextGrupos);
  }

  useEffect(() => {
    return () => {
      if (checkTimerRef.current) clearTimeout(checkTimerRef.current);
    };
  }, []);

  const usernameInvalid =
    usernameStatus === "unavailable" || usernameStatus === "invalid";

  return (
    <Card className="border-border shadow-[var(--shadow-elevated)]">
      <CardHeader>
        <CardTitle className="font-serif text-xl sm:text-2xl">Criar conta</CardTitle>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="nome" className="text-sm font-medium">
              Nome
            </label>
            <input id="nome" name="nome" type="text" required className={inputClass} />
          </div>
          <div className="space-y-2">
            <label htmlFor="username" className="text-sm font-medium">
              Usuário
            </label>
            <input
              id="username"
              name="username"
              type="text"
              required
              value={username}
              onChange={(e) => handleUsernameChange(e.target.value)}
              onBlur={() => void runUsernameCheck(username)}
              className={cn(inputClass, usernameInvalid && "border-destructive")}
              autoComplete="username"
              spellCheck={false}
              inputMode="text"
            />
            {usernameStatus === "checking" && (
              <p className="text-xs text-muted-foreground">Verificando usuário…</p>
            )}
            {usernameMessage && usernameStatus !== "checking" && (
              <p
                className={cn(
                  "text-xs",
                  usernameStatus === "available" ? "text-primary" : "text-destructive",
                )}
                role="status"
              >
                {usernameMessage}
              </p>
            )}
          </div>
          <div className="space-y-2">
            <label htmlFor="password" className="text-sm font-medium">
              Senha
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              minLength={6}
              className={inputClass}
              autoComplete="new-password"
            />
          </div>
          <div className="space-y-2">
            <label htmlFor="sede_id" className="text-sm font-medium">
              Sede
            </label>
            <select
              id="sede_id"
              name="sede_id"
              required
              value={sedeId}
              onChange={(e) => void handleSedeChange(e.target.value)}
              className={inputClass}
            >
              <option value="">Selecione a sede</option>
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
              required
              disabled={!sedeId || grupos.length === 0}
              className={inputClass}
            >
              <option value="">
                {!sedeId
                  ? "Selecione a sede primeiro"
                  : grupos.length === 0
                    ? "Nenhum grupo nesta sede"
                    : "Selecione o grupo"}
              </option>
              {grupos.map((grupo) => (
                <option key={grupo.id} value={grupo.id}>
                  {grupo.nome}
                </option>
              ))}
            </select>
          </div>
          {state.error && (
            <p className="text-sm text-destructive" role="alert">
              {state.error}
            </p>
          )}
          <Button
            type="submit"
            className="w-full"
            disabled={pending || usernameInvalid || usernameStatus === "checking"}
          >
            {pending ? "Cadastrando…" : "Cadastrar"}
          </Button>
        </form>
        <p className="mt-4 text-center text-sm text-muted-foreground">
          Já tem conta?{" "}
          <Link href="/login" className="text-primary hover:underline">
            Entrar
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
