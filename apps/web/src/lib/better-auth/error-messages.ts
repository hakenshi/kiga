import type { AuthErrorCode } from "./error.types";

const MESSAGES: Partial<Record<AuthErrorCode, string>> = {
  INVALID_EMAIL_OR_PASSWORD: "Email ou senha inválidos",
  INVALID_EMAIL: "Informe um email válido",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "Esse email já está cadastrado",
  PASSWORD_TOO_SHORT: "A senha deve ter no mínimo 8 caracteres",
  PASSWORD_TOO_LONG: "A senha deve ter no máximo 128 caracteres",
};

export function getAuthErrorMessage(code?: string) {
  console.log(code);
  return (
    MESSAGES[code as AuthErrorCode] ??
    "Não foi possível acessar a plataforma, tente novamente"
  );
}
