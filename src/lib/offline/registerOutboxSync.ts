/** Tag registada no service worker (`public/sw-outbox.js`) para disparar sincronização em segundo plano. */
export const SYNC_OUTBOX_TAG = 'sync-outbox'

export async function registerOutboxSync(): Promise<void> {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return
  try {
    const reg = await navigator.serviceWorker.ready
    const sync = (reg as ServiceWorkerRegistration & { sync?: { register: (tag: string) => Promise<void> } })
      .sync
    if (sync?.register) {
      await sync.register(SYNC_OUTBOX_TAG)
    }
  } catch {
    /* navegador sem Background Sync ou registo falhou */
  }
}
