import { z } from 'zod'

export const GOAL_UNIT_OPTIONS = ['kg', 'km', 'm', 'min', 'rep', 'un'] as const

export const goalFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, 'Informe um titulo com pelo menos 3 caracteres.'),
  startValue: z.number().nonnegative('Informe a marca inicial.'),
  targetValue: z.number().positive('Informe a meta a ser alcancada.'),
  unit: z.enum(GOAL_UNIT_OPTIONS, {
    error: 'Selecione uma unidade.',
  }),
  targetDate: z.string().trim().min(1, 'Informe a data alvo.'),
  notes: z
    .string()
    .trim()
    .max(1000, 'Use ate 1000 caracteres.')
    .optional()
    .or(z.literal('')),
})

export type GoalFormValues = z.infer<typeof goalFormSchema>

export const goalProgressSchema = z.object({
  currentValue: z.number().nonnegative('Informe o valor atualizado.'),
  notes: z
    .string()
    .trim()
    .max(1000, 'Use ate 1000 caracteres.')
    .optional()
    .or(z.literal('')),
})

export type GoalProgressFormValues = z.infer<typeof goalProgressSchema>

export const goalProgressHistoryEditSchema = z.object({
  dateRecorded: z.string().trim().min(1, 'Informe a data.'),
  notes: z
    .string()
    .trim()
    .max(1000, 'Use ate 1000 caracteres.')
    .optional()
    .or(z.literal('')),
})

export type GoalProgressHistoryEditFormValues = z.infer<typeof goalProgressHistoryEditSchema>

export const personalRecordFormSchema = z.object({
  title: z.string().trim().min(1, 'Titulo e obrigatorio.'),
  value: z.number().positive('Valor deve ser maior que zero.'),
  unit: z.enum(GOAL_UNIT_OPTIONS, {
    error: 'Selecione uma unidade.',
  }),
  dateAchieved: z.string().trim().min(1, 'Data e obrigatoria.'),
  notes: z
    .string()
    .trim()
    .max(1000, 'Use ate 1000 caracteres.')
    .optional()
    .or(z.literal('')),
})

export type PersonalRecordFormValues = z.infer<typeof personalRecordFormSchema>
