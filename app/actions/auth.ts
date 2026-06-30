"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import {
  getUsernameValidationError,
  isPastorUsername,
  isValidUsername,
  loginEmailForUsername,
  usernameToEmail,
} from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export type AuthResult = {
  error?: string;
};

export async function loginAction(
  _prev: AuthResult,
  formData: FormData,
): Promise<AuthResult> {
  const username = (formData.get("username") as string)?.trim().toLowerCase();
  const password = formData.get("password") as string;

  if (!username || !password) {
    return { error: "Preencha usuário e senha." };
  }

  if (username.includes("@")) {
    return { error: "Use apenas o usuário, sem email (@)." };
  }

  const loginUsernameError = getUsernameValidationError(username);
  if (loginUsernameError && !isPastorUsername(username)) {
    return { error: loginUsernameError };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: loginEmailForUsername(username),
    password,
  });

  if (error) {
    return { error: "Usuário ou senha incorretos." };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, ativo")
    .eq("id", data.user.id)
    .single();

  if (profile?.role === "membro" && profile.ativo === false) {
    await supabase.auth.signOut();
    return { error: "Conta inativada. Fale com o pastor." };
  }

  revalidatePath("/", "layout");

  if (profile?.role === "pastor") {
    redirect("/pastor");
  }

  redirect("/leitura");
}

export async function signupAction(
  _prev: AuthResult,
  formData: FormData,
): Promise<AuthResult> {
  const nome = (formData.get("nome") as string)?.trim();
  const username = (formData.get("username") as string)?.trim().toLowerCase();
  const password = formData.get("password") as string;
  const sedeId = formData.get("sede_id") as string;
  const grupoId = formData.get("grupo_id") as string;

  if (!nome || !username || !password || !sedeId || !grupoId) {
    return { error: "Preencha todos os campos." };
  }

  if (!isValidUsername(username)) {
    return {
      error: getUsernameValidationError(username) ?? "Usuário inválido.",
    };
  }

  if (isPastorUsername(username)) {
    return { error: "Este usuário não está disponível." };
  }

  const available = await checkUsernameAvailable(username);
  if (!available.available) {
    return { error: available.error ?? "Este usuário já está em uso." };
  }

  if (password.length < 6) {
    return { error: "A senha deve ter pelo menos 6 caracteres." };
  }

  const supabase = await createClient();

  const { data: grupo, error: grupoError } = await supabase
    .from("grupos")
    .select("id, sede_id")
    .eq("id", grupoId)
    .eq("sede_id", sedeId)
    .single();

  if (grupoError || !grupo) {
    return { error: "Grupo inválido para a sede selecionada." };
  }

  const { data: authData, error: authError } = await supabase.auth.signUp({
    email: usernameToEmail(username),
    password,
  });

  if (authError) {
    if (authError.message.includes("already registered")) {
      return { error: "Este usuário já está cadastrado." };
    }
    return { error: authError.message };
  }

  if (!authData.user) {
    return { error: "Erro ao criar conta. Tente novamente." };
  }

  const { error: profileError } = await supabase.from("profiles").insert({
    id: authData.user.id,
    username,
    nome,
    role: "membro",
    grupo_id: grupoId,
    sede_id: sedeId,
  });

  if (profileError) {
    return { error: "Erro ao salvar perfil. Tente outro usuário." };
  }

  revalidatePath("/", "layout");
  redirect("/leitura");
}

export async function logoutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/login");
}

export async function getSedesForSignup() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("sedes")
    .select("id, nome, slug")
    .order("nome");
  return data ?? [];
}

export async function getGruposForSignup(sedeId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("grupos")
    .select("id, nome, slug")
    .eq("sede_id", sedeId)
    .order("nome");
  return data ?? [];
}

export type UsernameCheckResult = {
  available: boolean;
  error?: string;
};

export async function checkUsernameAvailable(
  username: string,
): Promise<UsernameCheckResult> {
  const normalized = username.trim().toLowerCase();

  if (!normalized) {
    return { available: false, error: "Informe um usuário." };
  }

  if (!isValidUsername(normalized)) {
    return {
      available: false,
      error: getUsernameValidationError(normalized) ?? "Usuário inválido.",
    };
  }

  if (isPastorUsername(normalized)) {
    return { available: false, error: "Este usuário não está disponível." };
  }

  const taken = await isUsernameTaken(normalized);

  if (taken === null) {
    return {
      available: false,
      error:
        "Não foi possível verificar o usuário. Rode supabase/migrations/002_username_check.sql no Supabase.",
    };
  }

  if (taken) {
    return { available: false, error: "Este usuário já está em uso." };
  }

  return { available: true };
}

async function isUsernameTaken(username: string): Promise<boolean | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("is_username_available", {
    p_username: username,
  });

  if (!error) {
    return data === false;
  }

  try {
    const admin = createAdminClient();
    const { data: profile, error: queryError } = await admin
      .from("profiles")
      .select("id")
      .eq("username", username)
      .maybeSingle();

    if (queryError) return null;
    return profile !== null;
  } catch {
    return null;
  }
}
