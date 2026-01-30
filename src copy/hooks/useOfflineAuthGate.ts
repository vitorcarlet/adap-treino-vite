'use client'

import { clearOfflineAuth, loadOfflineAuth, type OfflineAuth } from '@/lib/offlineAuth'
import { useEffect, useMemo, useState } from 'react'

export function useOfflineAuthGate() {
  const [offlineAuth, setOfflineAuth] = useState<OfflineAuth | null>(null)
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator === 'undefined' ? true : navigator.onLine
  )

  useEffect(() => {
    setOfflineAuth(loadOfflineAuth())
  }, [])

  useEffect(() => {
    const handleOnline = () => setIsOnline(true)
    const handleOffline = () => setIsOnline(false)

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  useEffect(() => {
    if (!isOnline) return
    // Refresh cache state when we regain connectivity (in case it expired or was revoked server-side).
    setOfflineAuth(loadOfflineAuth())
  }, [isOnline])

  const canUseOffline = useMemo(() => !isOnline && Boolean(offlineAuth), [isOnline, offlineAuth])

  return {
    canUseOffline,
    offlineAuth,
    isOnline,
    clearOfflineAuth,
  }
}
