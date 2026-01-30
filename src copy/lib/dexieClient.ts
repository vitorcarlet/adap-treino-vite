import Dexie, { type Table } from 'dexie'

export type PersistedQueryCache = {
  key: string
  value: unknown
  updatedAt: number
}

export type OfflineMutation = {
  id?: number
  url: string
  method: string
  body?: any
  headers?: Record<string, string>
  createdAt: number
}

export type OfflineTrainingsCache = {
  key: string
  trainings: unknown
  updatedAt: number
}

class AppDexie extends Dexie {
  queryCache!: Table<PersistedQueryCache, string>
  mutations!: Table<OfflineMutation, number>
  offlineTrainings!: Table<OfflineTrainingsCache, string>

  constructor() {
    super('adap-treino-db')
    this.version(1).stores({
      queryCache: '&key,updatedAt',
      mutations: '++id,createdAt',
    })

    this.version(2).stores({
      offlineTrainings: '&key,updatedAt',
    })
  }
}

export const db = new AppDexie()
