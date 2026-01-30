export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 px-4">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Adap Treino</h1>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
            Entre com suas credenciais
          </p>
        </div>
        {/* TODO: Implement login form with better-auth */}
        <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow">
          <p className="text-center text-gray-500">Login form (TODO)</p>
        </div>
      </div>
    </div>
  )
}
