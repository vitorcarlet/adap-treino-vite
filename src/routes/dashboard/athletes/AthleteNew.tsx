import { AthleteForm } from '@/components/athletes/AthleteForm'
import { useCreateAthlete } from '@/hooks/useAthletes'
import { useNavigate } from 'react-router-dom'

export default function AthleteNew() {
  const navigate = useNavigate()
  const createAthlete = useCreateAthlete()

  async function handleSubmit(formData: FormData) {
    const created = await createAthlete.mutateAsync(formData)
    navigate(`/dashboard/athletes/${created.id}`, { replace: true })
  }

  return (
    <AthleteForm
      mode="create"
      title="Novo atleta"
      submitLabel="Salvar atleta"
      pending={createAthlete.isPending}
      requireSportSelection
      footerOffsetClass="bottom-0"
      onCancel={() => navigate('/dashboard/athletes')}
      onSubmit={handleSubmit}
    />
  )
}
