import { useAuth } from '@/hooks/useAuth'
import { useDarkMode } from '@/hooks/useDarkMode'
import { useOnlineStatus } from '@/hooks/useOnlineStatus'
import {
  User,
  Moon,
  Sun,
  Activity,
  Settings,
  Users,
  BarChart,
  LogOut,
  ChevronRight,
} from 'lucide-react'
import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

export default function SettingsPage() {
  const navigate = useNavigate()
  const { logout, isLoading, isAdmin } = useAuth()
  const { darkMode, toggleDarkMode } = useDarkMode()
  const online = useOnlineStatus()

  /** Com internet, pré-carrega os chunks das sub-rotas para funcionar offline depois. */
  useEffect(() => {
    if (!online) return
    void Promise.allSettled([
      import('@/routes/dashboard/settings/ManageSportsPage'),
      import('@/routes/dashboard/settings/ManageAthleteGroupsPage'),
      import('@/routes/dashboard/settings/TrainingModelsEditor'),
      import('@/routes/dashboard/settings/AdminReportsPage'),
    ])
  }, [online])

  const handleLogout = async () => {
    await logout()
  }

  const menuItems = [
    {
      id: 'profile',
      icon: <User className="h-6 w-6" />,
      title: 'Meu Perfil',
      description: 'Editar informações pessoais',
      disabled: true,
    },
    {
      id: 'theme',
      icon: darkMode ? <Moon className="h-6 w-6" /> : <Sun className="h-6 w-6" />,
      title: 'Tema',
      description: darkMode ? 'Modo Escuro' : 'Modo Claro',
      onClick: toggleDarkMode,
    },
    {
      id: 'sports',
      icon: <Activity className="h-6 w-6" />,
      title: 'Gerenciar Esportes',
      description: 'Criar e editar esportes',
      onClick: () => navigate('/dashboard/settings/sports'),
    },
    {
      id: 'models',
      icon: <Settings className="h-6 w-6" />,
      title: 'Modelos de Treino',
      description: 'Configurar modelos',
      onClick: () => navigate('/dashboard/settings/models'),
    },
    {
      id: 'groups',
      icon: <Users className="h-6 w-6" />,
      title: 'Grupos de Atletas',
      description: 'Organizar em grupos',
      onClick: () => navigate('/dashboard/settings/athlete-groups'),
    },
    ...(isAdmin
      ? [
          {
            id: 'reports',
            icon: <BarChart className="h-6 w-6" />,
            title: 'Relatórios (admin)',
            description: 'Treinos, metas e recordes — JSON, CSV, PDF',
            onClick: () => navigate('/dashboard/settings/reports'),
          },
        ]
      : []),
  ]

  return (
    <div className="min-h-screen bg-background pb-20">
      <div className="sticky top-0 z-10 flex min-h-18 items-center border-b border-border/80 bg-primary px-4 text-primary-foreground shadow-sm dark:bg-gray-800 dark:text-gray-100">
        <h1 className="m-0 text-3xl font-bold leading-tight text-primary-foreground dark:text-gray-100">
          Configurações
        </h1>
      </div>

      <div className="p-4 mx-auto max-w-2xl mt-2">
        <div className="space-y-3">
          {menuItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => item.onClick?.()}
              disabled={item.disabled}
              className={`w-full flex items-center p-4 bg-gray-300 dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 transition-all duration-200 ${
                item.disabled
                  ? 'opacity-60 cursor-not-allowed'
                  : 'hover:bg-gray-50 dark:hover:bg-gray-700/50 hover:shadow-md active:scale-[0.98]'
              }`}
            >
              <div className={`shrink-0 ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                {item.icon}
              </div>
              <div className="ml-4 flex-1 text-left">
                <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">
                  {item.title}
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                  {item.description}
                </p>
              </div>
              <div className="ml-4 text-gray-400">
                <ChevronRight className="h-5 w-5" />
              </div>
            </button>
          ))}

          <button
            onClick={handleLogout}
            disabled={isLoading}
            className="w-full flex items-center p-4 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 transition-all duration-200 hover:bg-red-50 dark:hover:bg-red-900/10 hover:border-red-100 dark:hover:border-red-900/30 hover:shadow-md active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed mt-6"
          >
            <div className="shrink-0 text-red-500">
              <LogOut className="h-6 w-6" />
            </div>
            <div className="ml-4 flex-1 text-left">
              <h3 className="text-base font-semibold text-red-500">
                {isLoading ? 'Saindo...' : 'Sair'}
              </h3>
            </div>
          </button>
        </div>
      </div>
    </div>
  )
}
