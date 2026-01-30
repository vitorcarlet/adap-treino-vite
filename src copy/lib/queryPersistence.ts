import type { PersistedClient, Persister } from '@tanstack/react-query-persist-client'
import { db } from './dexieClient'

const CACHE_KEY = 'query-cache'

export function createDexiePersister(): Persister {
  return {
    persistClient: async (client: PersistedClient) => {
      await db.queryCache.put({ key: CACHE_KEY, value: client, updatedAt: Date.now() })
    },
    restoreClient: async () => {
      const entry = await db.queryCache.get(CACHE_KEY)
      return (entry?.value as PersistedClient | undefined) ?? null
    },
    removeClient: async () => {
      await db.queryCache.delete(CACHE_KEY)
    },
  }
}
