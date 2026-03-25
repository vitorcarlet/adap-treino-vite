import { z } from 'zod'

const GENDER_OPTIONS = ['male', 'female', 'other', ''] as const

function parseDateOnly(value: string) {
  const parsed = new Date(`${value}T00:00:00`)
  if (Number.isNaN(parsed.getTime())) return null
  return parsed
}

function isFutureDate(value: string) {
  const parsed = parseDateOnly(value)
  if (!parsed) return false

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  return parsed.getTime() > today.getTime()
}

const baseAthleteFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Nome e obrigatorio.')
    .min(2, 'Nome deve ter pelo menos 2 caracteres.'),

  birthDate: z
    .string()
    .trim()
    .refine((value) => value.length === 0 || parseDateOnly(value) !== null, {
      message: 'Data de nascimento invalida.',
    })
    .refine((value) => value.length === 0 || !isFutureDate(value), {
      message: 'Data de nascimento nao pode ser futura.',
    }),

  age: z
    .string()
    .trim()
    .refine((value) => value.length === 0 || /^\d{1,3}$/.test(value), {
      message: 'Idade invalida.',
    })
    .refine((value) => {
      if (!value) return true
      const ageNumber = Number(value)
      return ageNumber >= 5 && ageNumber <= 120
    }, {
      message: 'A idade deve estar entre 5 e 120 anos.',
    }),

  gender: z.enum(GENDER_OPTIONS),

  height: z
    .string()
    .trim()
    .refine((value) => {
      if (!value) return true
      const heightNumber = Number(value)
      return !Number.isNaN(heightNumber)
    }, {
      message: 'Altura invalida.',
    })
    .refine((value) => {
      if (!value) return true
      const heightNumber = Number(value)
      return heightNumber > 0 && heightNumber <= 300
    }, {
      message: 'Altura deve estar entre 1 e 300 cm.',
    }),

  weight: z
    .string()
    .trim()
    .refine((value) => {
      if (!value) return true
      const weightNumber = Number(value)
      return !Number.isNaN(weightNumber)
    }, {
      message: 'Peso invalido.',
    })
    .refine((value) => {
      if (!value) return true
      const weightNumber = Number(value)
      return weightNumber > 0 && weightNumber <= 500
    }, {
      message: 'Peso deve estar entre 1 e 500 kg.',
    }),

  notes: z
    .string()
    .max(1000, 'Observacoes devem ter no maximo 1000 caracteres.'),

  photo: z
    .string()
    .trim()
    .refine((value) => {
      if (!value) return true
      if (value.startsWith('http://') || value.startsWith('https://')) return true
      if (value.startsWith('/')) return true
      if (value.startsWith('data:image/')) return true
      return false
    }, {
      message: 'Informe uma URL valida para a foto.',
    }),

  sportIds: z.array(z.number()),
})

export function createAthleteFormSchema(requireSportSelection: boolean) {
  return baseAthleteFormSchema.superRefine((values, ctx) => {
    if (!requireSportSelection) return

    if (values.sportIds.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['sportIds'],
        message: 'Selecione pelo menos um esporte.',
      })
    }
  })
}

export type AthleteFormSchema = z.infer<typeof baseAthleteFormSchema>
