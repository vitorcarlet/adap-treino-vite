/** Erro lançado pelos hooks quando não há cache local e está offline. */
export const OFFLINE_NO_CACHE_CODE = 'OFFLINE_NO_CACHE'

export function isOfflineNoCacheError(error: unknown): boolean {
  return error instanceof Error && error.message === OFFLINE_NO_CACHE_CODE
}

/** Mensagem para o utilizador (PT). */
export function offlineNoCacheUserMessage(): string {
  return 'Ainda não há dados guardados neste dispositivo para usar sem internet. Abra esta página com ligação uma vez; depois o conteúdo fica disponível offline.'
}
