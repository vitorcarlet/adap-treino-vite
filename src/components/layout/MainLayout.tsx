import { Outlet, useLocation } from 'react-router-dom'
import { BottomNav } from './BottomNav'
import { OfflineModuleBanner } from './OfflineModuleBanner'

export function MainLayout() {
  const { pathname } = useLocation()
  
  // Ocultar a bottom nav em sub-rotas de treinos (detalhes, criação, edição, etc),
  // mas manter na rota principal '/dashboard/trainings'
  const isTrainingBaseRoute = pathname === '/dashboard/trainings' || pathname === '/dashboard/trainings/'
  const isAthleteBaseRoute = pathname === '/dashboard/athletes' || pathname === '/dashboard/athletes/'
  
  const hideBottomNav = 
    (pathname.startsWith('/dashboard/trainings/') && !isTrainingBaseRoute) ||
    (pathname.startsWith('/dashboard/athletes/') && !isAthleteBaseRoute)

  return (
    <div className="min-h-screen bg-gray-300 dark:bg-gray-900">
      <OfflineModuleBanner />

      {/* Content area with padding for fixed header and bottom nav */}
      <main className={`${!hideBottomNav ? 'pb-20' : ''} min-h-screen`}>
        <Outlet />
      </main>

      {/* Bottom Navigation */}
      {!hideBottomNav && <BottomNav />}
    </div>
  )
}