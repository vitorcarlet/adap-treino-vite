import type { TrainingModelFieldType } from '@/types/api'

export const TRAINING_MODEL_FIELD_TYPE_OPTIONS: Array<{
  value: TrainingModelFieldType
  label: string
}> = [
  { value: 'text', label: 'Texto' },
  { value: 'number', label: 'Numero' },
  { value: 'boolean', label: 'Sim/nao' },
  { value: 'expandable-boolean', label: 'Sim/nao expansivel' },
  { value: 'choice', label: 'Escolha unica' },
  { value: 'multiple-choice', label: 'Multipla escolha' },
  { value: 'group', label: 'Grupo' },
]

export const TRAINING_MODEL_UNIT_OPTIONS = [
  { value: 'kg', label: 'Quilogramas (kg)' },
  { value: 'km', label: 'Quilometros (km)' },
  { value: 'm', label: 'Metros (m)' },
  { value: 'cm', label: 'Centimetros (cm)' },
  { value: 'min', label: 'Minutos (min)' },
  { value: 's', label: 'Segundos (s)' },
  { value: 'rep', label: 'Repeticoes (rep)' },
  { value: 'bpm', label: 'Batimentos por minuto (bpm)' },
  { value: 'w', label: 'Watts (w)' },
] as const

export function getTrainingModelFieldTypeLabel(fieldType: TrainingModelFieldType) {
  return (
    TRAINING_MODEL_FIELD_TYPE_OPTIONS.find((option) => option.value === fieldType)?.label ?? fieldType
  )
}

export function isGroupLikeField(fieldType: TrainingModelFieldType) {
  return fieldType === 'group' || fieldType === 'expandable-boolean'
}

export function slugifyTrainingModelFieldKey(label: string) {
  return label
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
}
