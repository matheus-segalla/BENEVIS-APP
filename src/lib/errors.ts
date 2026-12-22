/**
 * Extrai mensagem legível de erros desconhecidos sem recorrer a `any`.
 */
export function getErrorMessage(error: unknown, fallback = "Erro inesperado"): string {
  if (error instanceof Error && error.message) {
    return error.message;
  }
  if (typeof error === "object" && error !== null && "message" in error) {
    const msg = (error as { message?: unknown }).message;
    if (typeof msg === "string" && msg.length > 0) {
      return msg;
    }
  }
  if (typeof error === "string" && error.length > 0) {
    return error;
  }
  return fallback;
}
