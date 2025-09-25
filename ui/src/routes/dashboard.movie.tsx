import { DashboardShell } from '@/components/container/dashboard'
import { CreateMovieForm } from '@/components/createMovieForm'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/dashboard/movie')({
  component: RouteComponent,
  loader: async ({ context: { authClient }, navigate }) => {
    const session = await authClient.getSession()
    if (!session.data?.user?.id || session.data.user.role !== 'admin') {
      navigate({
        to: '/login'
      })
    }
  }
})

function RouteComponent() {
  return (
    <DashboardShell>
      <CreateMovieForm />
    </DashboardShell> 
  )
}
