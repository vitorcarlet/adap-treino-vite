import { isOfflinePwaDataModulePath } from '@/lib/offline/trainingsModulePath'
import { useOnlineStatus } from '@/hooks/useOnlineStatus'
import { WifiOff } from 'lucide-react'
import { useLocation } from 'react-router-dom'

/**
 * Aviso fixo quando offline fora do módulo de treinos.
 */
export function OfflineModuleBanner() {
  const { pathname } = useLocation()
  const online = useOnlineStatus()

  if (online || isOfflinePwaDataModulePath(pathname)) {
    return null
  }

  return (
    <div
      role="status"
      className="border-b border-amber-600/40 bg-amber-100 px-4 py-3 text-sm text-amber-950 dark:border-amber-500/30 dark:bg-amber-950/80 dark:text-amber-100"
    >
      <div className="mx-auto flex max-w-lg items-start gap-2 sm:max-w-none">
        <WifiOff className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
        <p>
          <span className="font-semibold">Sem conexão com a internet.</span>{' '}
          Nesta área os dados podem estar desatualizados ou indisponíveis. Treinos e atletas (com
          cache local) continuam disponíveis nos respetivos separadores.
        </p>
      </div>
    </div>
  )
}
