import { z } from 'zod'

const usernameRegex = /^[A-Za-z0-9._-]{3,}$/

export const loginSchema = z.object({
  email: z
    .string()
    .min(1, 'Email ou usuário é obrigatório')
    .refine((val) => {
      const isEmail = z.string().email().safeParse(val).success
      const isUsername = usernameRegex.test(val)
      return isEmail || isUsername
    }, 'Insira um email ou usuário válido'),
  password: z
    .string()
    .min(1, 'Senha é obrigatória')
    .min(6, 'Senha deve ter no mínimo 6 caracteres'),
})

export type LoginFormData = z.infer<typeof loginSchema>
