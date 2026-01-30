import { useParams } from 'react-router-dom'

export default function TrainingDetail() {
  const { id } = useParams()
  
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="bg-white dark:bg-gray-950 border-b border-gray-200 dark:border-gray-800 px-4 py-4">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Treino #{id}</h1>
      </div>
      <div className="p-4">
        <p className="text-gray-600 dark:text-gray-400">TODO: Implementar detalhes do treino</p>
      </div>
    </div>
  )
}
