import { Eye, Pencil, Trophy, Trash2 } from 'lucide-react'
import { Drawer } from 'vaul'

interface AthleteActionsDrawerProps {
  open: boolean
  onClose: () => void
  athleteName: string
  athleteId: number
  onView: () => void
  onEdit: () => void
  onGoals: () => void
  onDelete: () => void
}

export function AthleteActionsDrawer({
  open,
  onClose,
  athleteName,
  onView,
  onEdit,
  onGoals,
  onDelete,
}: AthleteActionsDrawerProps) {
  return (
    <Drawer.Root open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <Drawer.Portal>
        {/* Backdrop */}
        <Drawer.Overlay className="fixed inset-0 bg-black/40 z-1200" />

        {/* Drawer Content */}
        <Drawer.Content
          className="fixed bottom-0 left-0 right-0 z-1300 bg-white dark:bg-gray-900 rounded-t-2xl outline-none max-h-[85vh] pb-safe"
          aria-describedby="athlete-actions-description"
        >
          {/* Título acessível (oculto visualmente) */}
          <Drawer.Title className="sr-only">
            Ações do atleta {athleteName}
          </Drawer.Title>

          {/* Descrição acessível (oculta visualmente) */}
          <Drawer.Description id="athlete-actions-description" className="sr-only">
            Escolha uma ação para {athleteName}: visualizar perfil, gerenciar metas ou deletar atleta
          </Drawer.Description>

          {/* Handle (barra para arrastar) */}
          <div className="w-full flex justify-center pt-3 pb-2">
            <div className="w-10 h-1 rounded-full bg-gray-300 dark:bg-gray-700" />
          </div>

          {/* Header */}
          <div className="px-6 py-4">
            <h2 className="text-xl font-semibold text-center text-blue-600 dark:text-blue-500">
              {athleteName}
            </h2>
          </div>

          {/* Actions List */}
          <ul className="px-4 pb-6 space-y-1 text-gray-900 dark:text-gray-100">
            {/* Visualizar Atleta */}
            <li>
              <button
                type="button"
                onClick={() => {
                  onView()
                  onClose()
                }}
                className="w-full flex items-center px-4 py-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              >
                <div className="min-w-[40px]">
                  <Eye className="w-6 h-6 text-blue-600 dark:text-blue-500" />
                </div>
                <span className="font-medium text-[15px]">Visualizar Atleta</span>
              </button>
            </li>

            {/* Editar */}
            <li>
              <button
                type="button"
                onClick={() => {
                  onEdit()
                  onClose()
                }}
                className="w-full flex items-center px-4 py-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              >
                <div className="min-w-[40px]">
                  <Pencil className="w-6 h-6 text-blue-600 dark:text-blue-500" />
                </div>
                <span className="font-medium text-[15px]">Editar</span>
              </button>
            </li>

            {/* Metas */}
            <li>
              <button
                type="button"
                onClick={() => {
                  onGoals()
                  onClose()
                }}
                className="w-full flex items-center px-4 py-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              >
                <div className="min-w-[40px]">
                  <Trophy className="w-6 h-6 text-blue-600 dark:text-blue-500" />
                </div>
                <span className="font-medium text-[15px]">Metas</span>
              </button>
            </li>

            <div className="my-2 border-t border-gray-200 dark:border-gray-800" />

            {/* Deletar */}
            <li>
              <button
                type="button"
                onClick={() => {
                  onDelete()
                  onClose()
                }}
                className="w-full flex items-center px-4 py-3 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
              >
                <div className="min-w-[40px]">
                  <Trash2 className="w-6 h-6 text-red-600 dark:text-red-500" />
                </div>
                <span className="font-medium text-[15px] text-red-600 dark:text-red-500">Deletar</span>
              </button>
            </li>
          </ul>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  )
}
