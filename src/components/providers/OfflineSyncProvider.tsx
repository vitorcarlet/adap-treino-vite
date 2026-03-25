import { useOnlineStatus } from '@/hooks/useOnlineStatus'
import { syncAllOfflineQueues } from '@/lib/offline/syncAllOfflineQueues'
import { useQueryClient } from '@tanstack/react-query'
import { type ReactNode, useEffect } from 'react'
import { toast } from 'sonner'

/**
 * Ao voltar a conexão (ou evento Background Sync), envia filas offline e atualiza caches.
 */
export function OfflineSyncProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const online = useOnlineStatus()

  useEffect(() => {
    if (!online) return
    let cancelled = false
    syncAllOfflineQueues().then((r) => {
      if (cancelled) return
      const totalTrainings = r.syncedCreates + r.syncedUpdates
      const totalAthletes = r.athletesSynced
      if (totalTrainings === 0 && totalAthletes === 0) return

      const parts: string[] = []
      if (r.syncedCreates > 0) {
        parts.push(
          r.syncedCreates === 1
            ? '1 treino novo enviado'
            : `${r.syncedCreates} treinos novos enviados`
        )
      }
      if (r.syncedUpdates > 0) {
        parts.push(
          r.syncedUpdates === 1
            ? '1 atualização de treino enviada'
            : `${r.syncedUpdates} atualizações de treino enviadas`
        )
      }
      if (totalAthletes > 0) {
        parts.push(
          totalAthletes === 1
            ? '1 alteração de atletas/metas enviada'
            : `${totalAthletes} alterações de atletas/metas enviadas`
        )
      }
      toast.success(parts.join(' · '))
      void queryClient.invalidateQueries({ queryKey: ['trainings'] })
      void queryClient.invalidateQueries({ queryKey: ['athletes'] })
      void queryClient.invalidateQueries({ queryKey: ['athlete-goals'] })
    })
    return () => {
      cancelled = true
    }
  }, [online, queryClient])

  useEffect(() => {
    if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return

    function onMessage(e: MessageEvent) {
      if (e.data?.type !== 'SYNC_OUTBOX') return
      void syncAllOfflineQueues().then((r) => {
        const total = r.syncedCreates + r.syncedUpdates + r.athletesSynced
        if (total === 0) return
        toast.success('Dados offline sincronizados.')
        void queryClient.invalidateQueries({ queryKey: ['trainings'] })
        void queryClient.invalidateQueries({ queryKey: ['athletes'] })
        void queryClient.invalidateQueries({ queryKey: ['athlete-goals'] })
      })
    }

    navigator.serviceWorker.addEventListener('message', onMessage)
    return () => navigator.serviceWorker.removeEventListener('message', onMessage)
  }, [queryClient])

  return <>{children}</>
}
