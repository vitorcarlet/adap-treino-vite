import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { registerSW } from 'virtual:pwa-register'
import './index.css'
import App from './App.tsx'
import { OfflineSyncProvider } from './components/providers/OfflineSyncProvider'
import { Toaster } from 'sonner'
import { MuiPickersProvider } from './components/providers/MuiPickersProvider'
import { DarkModeProvider } from './contexts/DarkModeContext.tsx'

registerSW({ immediate: true })

// Configure TanStack Query
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutos
      gcTime: 10 * 60 * 1000, // 10 minutos (antes era cacheTime)
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <DarkModeProvider>
      <QueryClientProvider client={queryClient}>
        <OfflineSyncProvider>
          <MuiPickersProvider>
            <App />
            <Toaster position="top-center" richColors />
          </MuiPickersProvider>
        </OfflineSyncProvider>
      </QueryClientProvider>
    </DarkModeProvider>
  </StrictMode>
)
