import { Dumbbell, Users, Settings } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { cn } from '@/lib/utils'

const navItems = [
  { path: '/dashboard/trainings', icon: Dumbbell, label: 'Treinos' },
  { path: '/dashboard/athletes', icon: Users, label: 'Atletas' },
  { path: '/dashboard/settings', icon: Settings, label: 'Config' },
]

export function BottomNav() {
  const location = useLocation()

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-gray-200 dark:bg-gray-950 border-t border-gray-200 dark:border-gray-800 pb-safe z-40">
      <div className="grid grid-cols-3 h-16">
        {navItems.map(({ path, icon: Icon, label }) => {
          const isActive = location.pathname === path || 
            (path === '/dashboard/trainings' && location.pathname === '/dashboard') ||
            (path !== '/dashboard' && location.pathname.startsWith(path))

          return (
            <Link
              key={path}
              to={path}
              className={cn(
                'flex flex-col items-center justify-center gap-1 transition-colors',
                isActive
                  ? 'text-blue-600 dark:text-blue-400'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100'
              )}
            >
              <Icon size={24} strokeWidth={isActive ? 2.5 : 2} />
              <span className={cn(
                'text-xs',
                isActive && 'font-semibold'
              )}>
                {label}
              </span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
