'use client'

import { useEffect } from 'react'
import { Workbox } from 'workbox-window'

export default function PWAProvider() {
  useEffect(() => {
    if (!('serviceWorker' in navigator)) return

    const wb = new Workbox('/serwist-sw.js')

    const onWaiting = () => {
      wb.addEventListener('controlling', () => {
        window.location.reload()
      })
      wb.messageSW({ type: 'SKIP_WAITING' }).catch(() => {})
    }

    wb.addEventListener('waiting', onWaiting)
    wb.addEventListener('activated', (event) => {
      if (event.isUpdate) return
      // Warm navigation cache on first install.
      void wb.messageSW({ type: 'CACHE_URLS', payload: [window.location.pathname] })
    })

    wb.register().catch((err) => {
      console.error('SW registration failed', err)
    })

    return () => {
      wb.removeEventListener('waiting', onWaiting)
    }
  }, [])

  return null
}
