/* eslint-disable no-undef */
/**
 * Background Sync: quando o browser acordar a SW, avisa as janelas abertas para
 * processar a fila (a lógica real corre no cliente com cookies de sessão).
 */
self.addEventListener('sync', (event) => {
  if (event.tag !== 'sync-outbox') return
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      clients.forEach((client) => {
        try {
          client.postMessage({ type: 'SYNC_OUTBOX' })
        } catch {
          /* ignore */
        }
      })
    })
  )
})
