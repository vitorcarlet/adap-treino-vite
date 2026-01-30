import { RouterProvider } from 'react-router-dom'
import { router } from './router'
import { Suspense } from 'react'

function App() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600 dark:text-gray-400">Carregando...</p>
          </div>
        </div>
      }
    >
      <RouterProvider router={router} />
    </Suspense>
  )
}

export default App
