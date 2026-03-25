export function formatGender(gender: string | null | undefined) {
  if (gender === 'male') return 'Masculino'
  if (gender === 'female') return 'Feminino'
  if (gender === 'other') return 'Outro'
  return 'Nao informado'
}

export function formatDate(dateValue: string | null | undefined) {
  if (!dateValue) return '-'
  const date = new Date(dateValue)
  if (Number.isNaN(date.getTime())) return '-'
  return date.toLocaleDateString('pt-BR')
}

export function dateToAge(dateValue: string | null | undefined) {
  if (!dateValue) return '-'
  const birthDate = new Date(dateValue)
  if (Number.isNaN(birthDate.getTime())) return '-'
  
  const today = new Date()
  let age = today.getFullYear() - birthDate.getFullYear()
  const m = today.getMonth() - birthDate.getMonth()
  
  if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
    age--
  }
  
  return age
}
