import { Button } from '@/components/ui/button'
import { useOnlineStatus } from '@/hooks/useOnlineStatus'
import { Home, RefreshCw, WifiOff } from 'lucide-react'
import { Link, useRouteError } from 'react-router-dom'

function isChunkLoadFailure(error: unknown): boolean {
  const msg =
    error instanceof Error
      ? error.message
      : typeof error === 'string'
        ? error
        : ''
  return (
    msg.includes('Failed to fetch dynamically imported module') ||
    msg.includes('Importing a module script failed') ||
    msg.includes('error loading dynamically imported module')
  )
}

/**
 * Erros de rota no dashboard (ex.: falha ao carregar chunk lazy em modo offline).
 */
export function DashboardRouteError() {
  const error = useRouteError()
  const online = useOnlineStatus()
  const chunk = isChunkLoadFailure(error)
  const message = error instanceof Error ? error.message : String(error)

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-gray-100 px-6 py-12 text-center dark:bg-gray-900">
      <div className="max-w-md space-y-3">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-950/60">
          <WifiOff className="h-6 w-6 text-amber-800 dark:text-amber-200" aria-hidden />
        </div>
        <h1 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
          {chunk || !online ? 'Página indisponível sem internet' : 'Algo deu errado'}
        </h1>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {chunk || !online
            ? 'Esta tela ainda não foi carregada neste dispositivo ou a conexão caiu. Com internet, abra Configurações outra vez para baixar o necessário; ou use o módulo de Treinos, que funciona offline.'
            : 'Tente novamente ou volte ao início.'}
        </p>
        {!chunk && online && (
          <p className="break-all text-xs text-gray-500 dark:text-gray-500">{message}</p>
        )}
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Link
          to="/dashboard/trainings"
          className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-gray-300 bg-transparent px-4 py-2 text-sm font-medium text-gray-900 hover:bg-gray-100 dark:border-gray-700 dark:text-white dark:hover:bg-gray-800"
        >
          <Home className="h-4 w-4" />
          Ir para treinos
        </Link>
        <Button type="button" variant="default" onClick={() => window.location.reload()}>
          <RefreshCw className="mr-2 h-4 w-4" />
          Tentar de novo
        </Button>
      </div>
    </div>
  )
}
