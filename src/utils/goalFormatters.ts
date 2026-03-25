import type { GoalStatus } from '@/types/api'

export function timeToSeconds(value: string): number {
  const parts = value.split(':')
  if (parts.length !== 2) return 0

  const minutes = Number.parseInt(parts[0], 10) || 0
  const seconds = Number.parseInt(parts[1], 10) || 0

  return minutes * 60 + seconds
}

export function secondsToTime(totalSeconds: number): string {
  const safeSeconds = Number.isFinite(totalSeconds) ? Math.max(0, totalSeconds) : 0
  const minutes = Math.floor(safeSeconds / 60)
  const seconds = safeSeconds % 60

  return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
}

export function formatValueByUnit(value: number, unit: string): string {
  if (unit === 'min') return secondsToTime(value)
  return Number.isInteger(value) ? value.toString() : value.toFixed(2).replace(/\.?0+$/, '')
}

export function formatDisplayValue(value: number, unit: string): string {
  return `${formatValueByUnit(value, unit)} ${unit}`.trim()
}

export function getPlaceholderByUnit(unit: string): string {
  switch (unit) {
    case 'kg':
      return 'Ex: 80.0'
    case 'km':
      return 'Ex: 5.25'
    case 'm':
      return 'Ex: 100'
    case 'min':
      return '12:30'
    case 'rep':
      return 'Ex: 15'
    default:
      return 'Ex: 80'
  }
}

export function formatDate(value: string | null | undefined): string {
  if (!value) return 'Sem data'
  return new Date(value).toLocaleDateString('pt-BR')
}

export function formatShortDate(value: string): string {
  return new Date(value).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })
}

export function getGoalStatusLabel(status: GoalStatus): string {
  switch (status) {
    case 'completed':
      return 'Alcancada'
    case 'expired':
      return 'Expirada'
    default:
      return 'Em andamento'
  }
}

/** Valor para `input type="datetime-local"` a partir de uma data ISO */
export function isoToDatetimeLocalValue(iso: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export function datetimeLocalToIso(local: string): string {
  return new Date(local).toISOString()
}
