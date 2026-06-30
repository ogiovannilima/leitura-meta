const META_EMAIL_DOMAIN = "meta.local";

/** Letras e números; ponto (.) e underscore (_) opcionais — estilo Instagram. */
const USERNAME_PATTERN = /^[a-z0-9._]+$/;

export function usernameToEmail(username: string): string {
  return `${username.trim().toLowerCase()}@${META_EMAIL_DOMAIN}`;
}

export function getPastorUsername(): string | null {
  const value = process.env.PASTOR_EMAIL?.trim().toLowerCase();
  return value || null;
}

/** Login sempre por username; pastor usa PASTOR_EMAIL do env como username. */
export function loginEmailForUsername(username: string): string {
  const normalized = username.trim().toLowerCase();
  const pastorUsername = getPastorUsername();

  if (pastorUsername && normalized === pastorUsername) {
    return usernameToEmail(pastorUsername);
  }

  return usernameToEmail(normalized);
}

export function isPastorUsername(username: string): boolean {
  const pastorUsername = getPastorUsername();
  return Boolean(pastorUsername && username.trim().toLowerCase() === pastorUsername);
}

export function emailToUsername(email: string): string {
  return email.replace(`@${META_EMAIL_DOMAIN}`, "");
}

export function getUsernameValidationError(username: string): string | null {
  const value = username.trim().toLowerCase();

  if (!value) {
    return "Informe um usuário.";
  }

  if (value.includes("@")) {
    return "Não use email. Use apenas letras, números e, se quiser, . ou _.";
  }

  if (value.length > 30) {
    return "Máximo de 30 caracteres (como no Instagram).";
  }

  if (!USERNAME_PATTERN.test(value)) {
    return "Use apenas letras, números e, se quiser, ponto (.) ou underscore (_).";
  }

  if (value.includes(".")) {
    if (value.startsWith(".") || value.endsWith(".")) {
      return "Se usar ponto, não pode ser no início ou no fim.";
    }
    if (value.includes("..")) {
      return "Não use pontos seguidos.";
    }
  }

  return null;
}

export function isValidUsername(username: string): boolean {
  return getUsernameValidationError(username) === null;
}

/** Filtra caracteres inválidos enquanto o usuário digita. */
export function sanitizeUsernameInput(value: string): string {
  return value
    .toLowerCase()
    .replace(/@/g, "")
    .replace(/[^a-z0-9._]/g, "")
    .slice(0, 30);
}
